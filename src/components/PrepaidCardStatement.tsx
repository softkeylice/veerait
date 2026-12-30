import React, { useMemo } from 'react';
import { Plus, Coins, ArrowRight } from 'lucide-react';
import { B2BReseller, WalletTransaction } from '../types';
import { isCashbackTransaction } from '../utils/dealerSettings';

interface PrepaidCardStatementProps {
  user: { email: string; name: string; phone?: string; id?: string; role?: string } | null;
  activeReseller: B2BReseller | null;
  walletTransactions: WalletTransaction[];
  onOpenAddMoney: () => void;
  onOpenCashbackStatement?: () => void;
  onOpenLogin?: () => void;
}

interface StatementRow {
  id: string;
  sno: number;
  amount: number;
  isCredit: boolean;
  typeLabel: string;
  status: WalletTransaction['status'];
  runningBalance: number;
  orderRef: string;
  remark: string;
  timeText: string;
}

const formatRs = (val: number): string => {
  const num = Number(val || 0);
  const hasDecimals = Math.abs(num - Math.round(num)) > 0.005;
  return `Rs ${num.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0
  })}`;
};

const formatDateTime = (iso: string): string => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};

const isRefundTx = (tx: WalletTransaction): boolean =>
  String(tx.id || '').startsWith('tx-refund-') ||
  String(tx.description || '').toLowerCase().includes('refund');

const isCreditTx = (tx: WalletTransaction): boolean =>
  tx.type === 'topup' || tx.type === 'commission' || tx.type === 'cashback';

const txOrderRank = (tx: WalletTransaction): number => {
  if (tx.type === 'withdrawal') return 0; // Debit always precedes its refund
  if (isRefundTx(tx)) return 2;           // Refund always follows debit
  return 1;
};

export default function PrepaidCardStatement({
  user,
  activeReseller,
  walletTransactions,
  onOpenAddMoney,
  onOpenCashbackStatement,
  onOpenLogin
}: PrepaidCardStatementProps) {
  const currentBalance = Math.max(0, Math.round(Number(activeReseller?.walletBalance || 0) * 100) / 100);

  const { rows, hasPending } = useMemo<{ rows: StatementRow[]; hasPending: boolean }>(() => {
    if (!user) return { rows: [], hasPending: false };

    const userId = activeReseller?.userId || user.id || '';
    const emailLower = (user.email || '').toLowerCase().trim();

    const matched = (walletTransactions || []).filter((tx) => {
      if (isCashbackTransaction(tx)) return false;
      const txOwner = String(tx.resellerId || '').toLowerCase().trim();
      const matchesId = Boolean(userId && tx.resellerId === userId);
      const matchesEmail = Boolean(emailLower && (txOwner === emailLower || String(tx.description || '').toLowerCase().includes(emailLower)));
      return matchesId || matchesEmail;
    });

    const pendingFound = matched.some((tx) => tx.status === 'pending');

    // Sort newest -> oldest with deterministic tie-breaking so Refund always sits ABOVE (newer than) its Debit
    const newestFirstRaw = [...matched].sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime();
      const tb = new Date(b.createdAt || 0).getTime();
      const sameOrder = Boolean(a.orderId && b.orderId && String(a.orderId) === String(b.orderId));
      if (sameOrder || Math.abs(tb - ta) < 2000) {
        const rankDiff = txOrderRank(b) - txOrderRank(a);
        if (rankDiff !== 0) return rankDiff;
      }
      if (tb !== ta) return tb - ta;
      return String(b.id || '').localeCompare(String(a.id || ''));
    });

    // Walk BACKWARDS from the authoritative currentBalance so row 1 ALWAYS matches the main wallet balance
    let runningAfter = currentBalance;
    const computed: StatementRow[] = newestFirstRaw.map((tx, idx) => {
      const refund = isRefundTx(tx);
      const isCredit = isCreditTx(tx);
      const amt = Math.round(Number(tx.amount || 0) * 100) / 100;
      const balanceForThisRow = tx.status === 'completed' ? runningAfter : currentBalance;

      if (tx.status === 'completed') {
        runningAfter = Math.max(
          0,
          Math.round((runningAfter - (isCredit ? amt : -amt)) * 100) / 100
        );
      }

      let typeLabel = 'Credit';
      if (refund) typeLabel = 'Refund';
      else if (tx.type === 'cashback') typeLabel = 'Cashback';
      else if (tx.type === 'commission') typeLabel = 'Commission';
      else if (tx.type === 'withdrawal') typeLabel = 'Debit';

      if (tx.status === 'pending') typeLabel = `${typeLabel} (Pending)`;
      if (tx.status === 'failed') typeLabel = `${typeLabel} (Failed)`;

      return {
        id: tx.id,
        sno: idx + 1,
        amount: amt,
        isCredit,
        typeLabel,
        status: tx.status,
        runningBalance: balanceForThisRow,
        orderRef: tx.orderId || tx.paymentRef || '-',
        remark: tx.description || '-',
        timeText: formatDateTime(tx.createdAt)
      };
    });

    return { rows: computed, hasPending: pendingFound };
  }, [user, activeReseller, walletTransactions, currentBalance]);

  return (
    <div className="bg-[#f4f6f9] min-h-[65vh] py-6 sm:py-8 px-4 sm:px-6 font-sans" id="prepaid-card-statement-page">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Add Money Card (Matches Screenshot) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-6 py-6 sm:px-7 sm:py-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-[22px] font-extrabold text-slate-900 tracking-tight">
              Add money
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
              Top up your prepaid wallet with UPI. Open the add-balance page to enter an amount and pay securely.
            </p>
            <button
              type="button"
              onClick={() => {
                if (!user && onOpenLogin) {
                  onOpenLogin();
                } else {
                  onOpenAddMoney();
                }
              }}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add balance</span>
            </button>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 sm:min-w-[200px] shrink-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Current Wallet Balance
            </p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 font-mono mt-1">
              {formatRs(currentBalance)}
            </p>
          </div>
        </div>

        {/* Prepaid Card Statement Section */}
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg sm:text-[20px] font-extrabold text-slate-900 tracking-tight">
              Prepaid Card Statement
            </h2>
            {onOpenCashbackStatement && (
              <button
                type="button"
                onClick={onOpenCashbackStatement}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-300 text-xs font-bold text-slate-700 hover:text-amber-700 transition-colors cursor-pointer"
              >
                <Coins className="w-3.5 h-3.5 text-amber-500" />
                <span>Cash Back Wallet Statement</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:p-5 space-y-4">
            {/* Soft Green WhatsApp Status Banner (Matches Screenshot) */}
            <div className="bg-[#dcefe3] border border-[#b2d8c1] text-[#1c4b2f] rounded-lg px-4 py-3 text-xs sm:text-[13px] font-medium">
              {hasPending
                ? "Your payment is in progress, we'll update you via Whatsapp once it is complete."
                : "Your payment updates automatically, we'll update you via Whatsapp once a recharge is complete."}
            </div>

            {/* Statement Table */}
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="w-full min-w-[680px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#f5f6f8] border-y border-slate-200/80 text-[12px] font-bold text-slate-700">
                    <th className="py-3 px-4">S.No.</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Balance</th>
                    <th className="py-3 px-4">Order</th>
                    <th className="py-3 px-4">Remark</th>
                    <th className="py-3 px-4">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[12px] sm:text-[13px] text-slate-700">
                  {rows.length === 0 ? (
                    <tr className="bg-[#f8f9fa]">
                      <td colSpan={7} className="py-8 px-4 text-center text-slate-500 font-medium">
                        No Record found.
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-medium text-slate-600">{row.sno}</td>
                        <td
                          className={`py-3 px-4 font-mono font-bold whitespace-nowrap ${
                            row.status === 'failed'
                              ? 'text-slate-400 line-through'
                              : row.isCredit
                              ? 'text-emerald-700'
                              : 'text-red-600'
                          }`}
                        >
                          {row.isCredit ? '+' : '-'} {formatRs(row.amount)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.status === 'pending'
                                ? 'bg-amber-100 text-amber-800'
                                : row.status === 'failed'
                                ? 'bg-red-100 text-red-700'
                                : row.typeLabel.startsWith('Refund')
                                ? 'bg-blue-100 text-blue-700'
                                : row.isCredit
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {row.typeLabel}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                          {formatRs(row.runningBalance)}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-600 max-w-[140px] truncate" title={row.orderRef}>
                          {row.orderRef}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600 max-w-[240px]">
                          {row.remark}
                        </td>
                        <td className="py-3 px-4 text-[11px] text-slate-500 whitespace-nowrap">
                          {row.timeText}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
