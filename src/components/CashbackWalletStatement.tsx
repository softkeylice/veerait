import React, { useMemo, useState } from 'react';
import { Coins, ArrowRight, Wallet, FileSpreadsheet, Loader2 } from 'lucide-react';
import { B2BReseller, DealerSettings, Order, WalletTransaction } from '../types';
import {
  DEFAULT_DEALER_SETTINGS,
  computeCashbackBalance,
  isCashbackDebitTx,
  isCashbackRefundTx,
  isCashbackTransaction
} from '../utils/dealerSettings';
import { getOrderDisplayNumber } from '../utils/orderStatus';

interface CashbackWalletStatementProps {
  user: { email: string; name: string; phone?: string; id?: string; role?: string } | null;
  activeReseller: B2BReseller | null;
  walletTransactions: WalletTransaction[];
  orders?: Order[];
  dealerSettings?: DealerSettings;
  onOpenPrepaidStatement?: () => void;
  onOpenLogin?: () => void;
}

interface CashbackRow {
  id: string;
  sno: number;
  amount: number;
  isDebit: boolean;
  isRefund: boolean;
  typeLabel: string;
  status: WalletTransaction['status'];
  runningBalance: number;
  remark: string;
  orderRef: string;
  timeText: string;
}

const formatRs = (val: number): string => {
  const num = Number(val || 0);
  return `Rs. ${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};

const formatTimestamp = (iso: string): string => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
};

// Deterministic ordering for same-order events (debit -> earned -> refund)
const txRank = (tx: WalletTransaction): number => {
  if (isCashbackDebitTx(tx)) return 0;
  if (isCashbackRefundTx(tx)) return 2;
  return 1;
};

export default function CashbackWalletStatement({
  user,
  activeReseller,
  walletTransactions,
  orders = [],
  dealerSettings = DEFAULT_DEALER_SETTINGS,
  onOpenPrepaidStatement,
  onOpenLogin
}: CashbackWalletStatementProps) {
  const redeemPerKey = Math.max(0, Number(dealerSettings.cashbackRedeemPerKey ?? 50));

  const ownerIds = useMemo(() => {
    if (!user) return [];
    return [
      activeReseller?.userId,
      user.id,
      (user.email || '').toLowerCase().trim()
    ].filter(Boolean) as string[];
  }, [user, activeReseller]);

  const currentBalance = useMemo(
    () => computeCashbackBalance(walletTransactions, ownerIds),
    [walletTransactions, ownerIds]
  );

  const { rows, totalEarned, totalUsed } = useMemo(() => {
    if (!user || ownerIds.length === 0) {
      return { rows: [] as CashbackRow[], totalEarned: 0, totalUsed: 0 };
    }
    const cleanIds = ownerIds.map((v) => v.toLowerCase().trim());

    const matched = (walletTransactions || []).filter((tx) => {
      if (!isCashbackTransaction(tx)) return false;
      const txOwner = String(tx.resellerId || '').toLowerCase().trim();
      return cleanIds.includes(txOwner);
    });

    const earnedSum = matched
      .filter((tx) => tx.status === 'completed' && !isCashbackDebitTx(tx) && !isCashbackRefundTx(tx))
      .reduce((s, tx) => s + Number(tx.amount || 0), 0);
    const usedSum = matched
      .filter((tx) => tx.status === 'completed' && isCashbackDebitTx(tx))
      .reduce((s, tx) => s + Number(tx.amount || 0), 0);

    // Build lookup so numeric sequential Order Numbers appear cleanly
    const orderDisplayMap = new Map<string, string>();
    for (const o of orders) {
      orderDisplayMap.set(String(o.id), getOrderDisplayNumber(o, orders));
    }

    // Sort newest -> oldest for display and walk backwards from authoritative balance
    const newestFirst = [...matched].sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime();
      const tb = new Date(b.createdAt || 0).getTime();
      const sameOrder = Boolean(a.orderId && b.orderId && String(a.orderId) === String(b.orderId));
      if (sameOrder || Math.abs(tb - ta) < 2000) {
        const diff = txRank(b) - txRank(a);
        if (diff !== 0) return diff;
      }
      if (tb !== ta) return tb - ta;
      return String(b.id || '').localeCompare(String(a.id || ''));
    });

    let runningAfter = currentBalance;
    const computed: CashbackRow[] = newestFirst.map((tx, idx) => {
      const isDebit = isCashbackDebitTx(tx);
      const isRefund = isCashbackRefundTx(tx);
      const amt = Math.round(Number(tx.amount || 0) * 100) / 100;
      const balanceForRow = tx.status === 'completed' ? runningAfter : currentBalance;

      if (tx.status === 'completed') {
        runningAfter = Math.max(
          0,
          Math.round((runningAfter - (isDebit ? -amt : amt)) * 100) / 100
        );
      }

      let typeLabel = 'CashBack';
      if (isRefund) typeLabel = 'Refund';
      else if (isDebit) typeLabel = 'Used';
      if (tx.status === 'pending') typeLabel = `${typeLabel} (Pending)`;
      if (tx.status === 'failed') typeLabel = `${typeLabel} (Failed)`;

      const rawOrderId = tx.orderId ? String(tx.orderId).trim() : '';
      const displayOrderRef = rawOrderId
        ? `#${orderDisplayMap.get(rawOrderId) || rawOrderId}`
        : '';

      return {
        id: tx.id,
        sno: idx + 1,
        amount: amt,
        isDebit,
        isRefund,
        typeLabel,
        status: tx.status,
        runningBalance: balanceForRow,
        remark: tx.description || (isDebit ? 'CashBack redeemed on order.' : 'CashBack credited.'),
        orderRef: displayOrderRef,
        timeText: formatTimestamp(tx.createdAt)
      };
    });

    return {
      rows: computed,
      totalEarned: Math.round(earnedSum * 100) / 100,
      totalUsed: Math.round(usedSum * 100) / 100
    };
  }, [user, ownerIds, walletTransactions, orders, currentBalance]);

  return (
    <div className="bg-[#f4f6f9] min-h-[65vh] py-8 sm:py-10 px-4 sm:px-6 font-sans" id="cashback-wallet-statement-page">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Heading matching reference Wallet Statement layout */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">
              Wallet Statement
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Cashback wallet activity and balances.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <CashbackExcelDownloadButton />
            {onOpenPrepaidStatement && (
              <button
                type="button"
                onClick={onOpenPrepaidStatement}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-bold text-slate-700 hover:text-emerald-700 transition-colors cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Prepaid Card Statement</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {!user ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
              <Coins className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Sign in to view your Cash Back Wallet</h2>
            <p className="text-xs text-slate-500">
              Track your registration cashback, dealer order discounts saved as cashback, and per-key redemptions.
            </p>
            {onOpenLogin && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Compact Balance Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="bg-white border border-amber-200/90 rounded-2xl px-5 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                  Cash Back Balance
                </p>
                <p className="text-2xl font-black text-slate-900 font-mono mt-1">
                  {formatRs(currentBalance)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Redeem up to ₹{redeemPerKey}/key on software orders
                </p>
              </div>
              <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Total CashBack Earned
                </p>
                <p className="text-2xl font-black text-emerald-700 font-mono mt-1">
                  {formatRs(totalEarned)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {dealerSettings.dealerDiscountPct > 0
                    ? `Dealer discount (${dealerSettings.dealerDiscountPct}%) saved here on paid orders`
                    : 'Cash Back earned & redeemed on eligible orders'}
                </p>
              </div>
              <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Total Used
                </p>
                <p className="text-2xl font-black text-slate-800 font-mono mt-1">
                  {formatRs(totalUsed)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Redeemed automatically at checkout
                </p>
              </div>
            </div>

            {/* Clean Statement Table (Matches pcdealsindia.com/wallet) */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f8f9fb] border-b border-slate-200/80 text-[12px] font-bold text-slate-700">
                      <th className="py-3.5 px-5">S.No.</th>
                      <th className="py-3.5 px-4">Amount</th>
                      <th className="py-3.5 px-4">Type</th>
                      <th className="py-3.5 px-4">Balance</th>
                      <th className="py-3.5 px-4">Remark</th>
                      <th className="py-3.5 px-4">Order Id</th>
                      <th className="py-3.5 px-5">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[13px] text-slate-700">
                    {rows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 px-4 text-center text-slate-500 font-medium">
                          No cashback records found yet.
                        </td>
                      </tr>
                    ) : (
                      rows.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-5 font-medium text-slate-600">{row.sno}</td>
                          <td
                            className={`py-3.5 px-4 font-mono font-bold whitespace-nowrap ${
                              row.status === 'failed'
                                ? 'text-slate-400 line-through'
                                : row.isDebit
                                ? 'text-red-600'
                                : 'text-slate-900'
                            }`}
                          >
                            {row.isDebit ? '- ' : ''}{formatRs(row.amount)}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                row.isRefund
                                  ? 'bg-blue-100 text-blue-700'
                                  : row.isDebit
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {row.typeLabel}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                            {formatRs(row.runningBalance)}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 max-w-[280px]">
                            {row.remark}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                            {row.orderRef}
                          </td>
                          <td className="py-3.5 px-5 text-xs text-slate-500 font-mono whitespace-nowrap">
                            {row.timeText}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CashbackExcelDownloadButton() {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await fetch('/api/store/cashback-excel', { credentials: 'include' });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'veerait_software_cashback_list.xlsx';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1000);
    } catch {
      const a = document.createElement('a');
      a.href = '/api/store/cashback-excel';
      a.download = 'veerait_software_cashback_list.xlsx';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => document.body.removeChild(a), 500);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={downloading}
      onClick={handleDownload}
      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
    >
      {downloading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <FileSpreadsheet className="w-3.5 h-3.5" />
      )}
      <span>{downloading ? 'Downloading...' : 'Cash Back List (.xlsx)'}</span>
    </button>
  );
}

