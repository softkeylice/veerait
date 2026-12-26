import React, { useState, useMemo } from 'react';
import {
  X, Wallet, Coins, CheckCircle2, ShieldCheck, Building2, Smartphone,
  Clock, ArrowRight, Gift, AlertCircle
} from 'lucide-react';
import { B2BReseller, WalletTransaction, DealerSettings } from '../types';
import {
  DEFAULT_DEALER_SETTINGS,
  buildDisplayCashbackSlabs,
  getCashbackPercentForSettings
} from '../utils/dealerSettings';

interface PrepaidWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: { email: string; name: string; phone?: string; id?: string; role?: string } | null;
  activeReseller: B2BReseller | null;
  walletTransactions: WalletTransaction[];
  setWalletTransactions: (value: WalletTransaction[] | ((prev: WalletTransaction[]) => WalletTransaction[])) => void;
  addNotification: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
  onOpenB2BSignup?: () => void;
  dealerSettings?: DealerSettings;
}

const PRESET_AMOUNTS = [2000, 5000, 10000, 25000];

export function getCashbackPercent(amount: number, settings: DealerSettings = DEFAULT_DEALER_SETTINGS): number {
  return getCashbackPercentForSettings(amount, settings);
}

export default function PrepaidWalletModal({
  isOpen,
  onClose,
  user,
  activeReseller,
  walletTransactions,
  setWalletTransactions,
  addNotification,
  onOpenB2BSignup,
  dealerSettings = DEFAULT_DEALER_SETTINGS
}: PrepaidWalletModalProps) {
  const [amountInput, setAmountInput] = useState<string>(String(Math.max(5000, dealerSettings.minWalletTopup)));
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'bank'>('upi');
  const [utrRef, setUtrRef] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const amount = useMemo(() => {
    const num = Math.floor(Number(amountInput) || 0);
    return num > 0 ? num : 0;
  }, [amountInput]);

  const cashbackSlabs = useMemo(() => buildDisplayCashbackSlabs(dealerSettings), [dealerSettings]);
  const cashbackPct = getCashbackPercentForSettings(amount, dealerSettings);
  const cashbackBonus = Math.round((amount * cashbackPct) / 100);
  const totalCredit = amount + cashbackBonus;

  const userWalletId = activeReseller?.userId || user?.id || user?.email || '';
  const userEmailLower = (user?.email || '').toLowerCase().trim();

  const userTopups = useMemo(() => {
    if (!user) return [];
    return walletTransactions
      .filter(
        tx =>
          tx.type === 'topup' &&
          (tx.resellerId === userWalletId ||
            (userEmailLower && tx.resellerId.toLowerCase().trim() === userEmailLower) ||
            (userEmailLower && tx.description.toLowerCase().includes(userEmailLower)))
      )
      .slice(0, 5);
  }, [walletTransactions, user, userWalletId, userEmailLower]);

  const totalCashbackEarned = useMemo(() => {
    if (!user) return 0;
    return walletTransactions
      .filter(
        tx =>
          tx.type === 'cashback' &&
          tx.status === 'completed' &&
          (tx.resellerId === userWalletId ||
            (userEmailLower && tx.resellerId.toLowerCase().trim() === userEmailLower))
      )
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [walletTransactions, user, userWalletId, userEmailLower]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      addNotification('Login Required', 'Please sign in to submit a prepaid wallet top-up request.', 'warning');
      return;
    }
    if (amount < dealerSettings.minWalletTopup) {
      addNotification('Minimum Amount', `Minimum prepaid wallet deposit is ₹${dealerSettings.minWalletTopup.toLocaleString('en-IN')}.`, 'warning');
      return;
    }
    const cleanRef = utrRef.trim();
    if (cleanRef.length < 6) {
      addNotification('UTR Required', 'Please enter a valid UTR / Transaction Reference number (min 6 characters).', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const methodLabel = paymentMethod === 'upi' ? 'UPI Transfer' : 'Bank Transfer (NEFT/IMPS/RTGS)';
      const newTx: WalletTransaction = {
        id: `topup-${Date.now()}`,
        resellerId: activeReseller?.userId || user.email.toLowerCase().trim(),
        type: 'topup',
        amount,
        cashbackBonus,
        paymentRef: cleanRef,
        status: 'pending',
        description: `Prepaid Wallet Top-Up (${methodLabel}) | Ref: ${cleanRef}${cashbackBonus > 0 ? ` | Bonus: +₹${cashbackBonus}` : ''} | ${user.email}`,
        createdAt: new Date().toISOString()
      };

      setWalletTransactions(prev => [newTx, ...prev]);
      setUtrRef('');
      addNotification(
        'Top-Up Request Submitted',
        `₹${amount.toLocaleString('en-IN')}${cashbackBonus > 0 ? ` (+₹${cashbackBonus.toLocaleString('en-IN')} cashback)` : ''} request sent for Admin verification.`,
        'success'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      id="prepaid-wallet-modal"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0B1220] via-slate-900 to-emerald-950 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight">Prepaid Wallet &amp; Cashback</h3>
              <p className="text-[11px] text-slate-300">Fast B2B dealer checkout with bonus cashback on every deposit</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Live Balance Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">Prepaid Balance</p>
                <p className="text-xl font-black text-slate-900 font-mono mt-0.5">
                  ₹{(activeReseller?.walletBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <Wallet className="w-7 h-7 text-emerald-600/80" />
            </div>
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">Total Cashback Earned</p>
                <p className="text-xl font-black text-slate-900 font-mono mt-0.5">
                  ₹{totalCashbackEarned.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <Coins className="w-7 h-7 text-amber-500/80" />
            </div>
          </div>

          {/* Non-B2B gentle prompt */}
          {user && !activeReseller && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2 text-xs text-blue-900">
                <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  Register as a <strong>B2B Partner</strong> with GSTIN to unlock <strong>{dealerSettings.dealerDiscountPct}% wholesale discount</strong>, referral commissions, and instant GST invoicing.
                </span>
              </div>
              {onOpenB2BSignup && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenB2BSignup();
                  }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg shrink-0 flex items-center gap-1 cursor-pointer"
                >
                  Join B2B <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Cashback Bonus Slabs */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Gift className="w-4 h-4 text-amber-500" />
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">Extra Cashback Bonus Slabs</h4>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {cashbackSlabs.map(slab => {
                const active = amount >= slab.min && amount <= slab.max;
                return (
                  <div
                    key={slab.label}
                    className={`rounded-xl border p-2.5 text-center transition-all ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <p className="text-[10px] font-bold text-slate-600">{slab.label}</p>
                    <p className={`text-xs font-black mt-0.5 ${slab.pct > 0 ? 'text-emerald-700' : 'text-slate-500'}`}>
                      {slab.badge}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top-Up Request Form */}
          <form onSubmit={handleSubmit} className="space-y-4 border-t border-slate-100 pt-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-2">Select Deposit Amount (Min ₹{dealerSettings.minWalletTopup.toLocaleString('en-IN')})</label>
              <div className="grid grid-cols-4 gap-2 mb-2.5">
                {PRESET_AMOUNTS.map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmountInput(String(preset))}
                    className={`py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                      amount === preset
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    ₹{preset.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={dealerSettings.minWalletTopup}
                step={1}
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="Enter custom amount (e.g. 5000)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>

            {/* Live Credit Breakdown */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-600">
                  <span>Deposit Amount:</span>
                  <strong className="font-mono text-slate-900">₹{amount.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex items-center gap-2 text-emerald-700">
                  <span>Bonus Cashback ({cashbackPct}%):</span>
                  <strong className="font-mono">+₹{cashbackBonus.toLocaleString('en-IN')}</strong>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase text-slate-500">Total Wallet Credit</p>
                <p className="text-xl font-black text-emerald-700 font-mono">₹{totalCredit.toLocaleString('en-IN')}</p>
              </div>
            </div>

            {/* Transfer Method */}
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-2">Transfer Method</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    paymentMethod === 'upi'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Smartphone className="w-4 h-4" /> UPI Transfer
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    paymentMethod === 'bank'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Building2 className="w-4 h-4" /> NEFT / IMPS / RTGS
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-2 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
                {paymentMethod === 'upi'
                  ? 'Transfer via UPI to Veera Computers sales account (+91-9764528777) and enter your 12-digit UTR/Reference number below.'
                  : 'Transfer via NEFT / IMPS / RTGS to Veera Computers current account (contact Sales: +91-9764528777 for bank details) and enter the UTR number below.'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                UTR / Transaction Reference No. <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={utrRef}
                onChange={(e) => setUtrRef(e.target.value)}
                placeholder="e.g. 435612987654"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !user}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {submitting ? 'Submitting...' : `Submit Top-Up Request (₹${totalCredit.toLocaleString('en-IN')} Credit)`}
            </button>

            <p className="text-[10px] text-center text-slate-500 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Credits are added after Admin payment verification and never expire.
            </p>
          </form>

          {/* Recent Top-Up History */}
          {userTopups.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Your Recent Top-Up Requests
              </h4>
              <div className="space-y-2">
                {userTopups.map(tx => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="font-mono font-bold text-slate-800 truncate">
                        ₹{tx.amount.toLocaleString('en-IN')}
                        {tx.cashbackBonus ? ` + ₹${tx.cashbackBonus.toLocaleString('en-IN')} bonus` : ''}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        Ref: {tx.paymentRef || tx.id} • {new Date(tx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase shrink-0 ${
                        tx.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : tx.status === 'pending'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
