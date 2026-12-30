import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Loader2, QrCode, X } from 'lucide-react';
import { B2BReseller, WalletTransaction, DealerSettings } from '../types';
import {
  DEFAULT_DEALER_SETTINGS,
  getCashbackPercentForSettings
} from '../utils/dealerSettings';
import { ClientQRCode } from './ClientQRCode';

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
  onWalletBalanceUpdated?: (
    reseller: B2BReseller,
    newTransactions: WalletTransaction[]
  ) => void;
}

export function getCashbackPercent(amount: number, settings: DealerSettings = DEFAULT_DEALER_SETTINGS): number {
  return getCashbackPercentForSettings(amount, settings);
}

const getAuthToken = (): string =>
  localStorage.getItem('customer_session_token') ||
  localStorage.getItem('session_token') ||
  '';

const loadRazorpayScript = (): Promise<boolean> => {
  if (typeof (window as any).Razorpay === 'function') {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function PrepaidWalletModal({
  isOpen,
  onClose,
  user,
  activeReseller,
  setWalletTransactions,
  addNotification,
  dealerSettings = DEFAULT_DEALER_SETTINGS,
  onWalletBalanceUpdated
}: PrepaidWalletModalProps) {
  const minTopup = Math.max(1, Number(dealerSettings.minWalletTopup || 1));

  const [amountInput, setAmountInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'form' | 'demo_qr' | 'success'>('form');
  const [pendingOrder, setPendingOrder] = useState<{
    orderId: string;
    amount: number;
    cashbackBonus: number;
    upiId?: string;
  } | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    addedAmount: number;
    cashbackBonus: number;
    newBalance: number;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setErrorMsg('');
      setStep('form');
      setPendingOrder(null);
      setSuccessInfo(null);
      setAmountInput('');
    }
  }, [isOpen]);

  const currentBalance = Number(activeReseller?.walletBalance || 0);

  const amount = useMemo(() => {
    const num = Number(amountInput);
    return Number.isFinite(num) && num > 0 ? Math.round(num * 100) / 100 : 0;
  }, [amountInput]);

  const cashbackPct = getCashbackPercentForSettings(amount, dealerSettings);
  const cashbackBonus = Math.round((amount * cashbackPct) / 100);

  if (!isOpen) return null;

  const formatRs = (val: number): string => {
    const hasDecimal = Math.abs(val - Math.round(val)) > 0.005;
    return val.toLocaleString('en-IN', {
      minimumFractionDigits: hasDecimal ? 2 : 0,
      maximumFractionDigits: hasDecimal ? 2 : 0
    });
  };

  const applyServerCreditResult = (data: any) => {
    const addedTxs: WalletTransaction[] = [];
    if (data.transaction) addedTxs.push(data.transaction);
    if (data.cashbackTransaction) addedTxs.push(data.cashbackTransaction);

    if (onWalletBalanceUpdated && data.reseller) {
      onWalletBalanceUpdated(data.reseller, addedTxs);
    } else if (addedTxs.length > 0) {
      setWalletTransactions((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const fresh = addedTxs.filter((t) => !existingIds.has(t.id));
        return fresh.length > 0 ? [...fresh, ...prev] : prev;
      });
    }

    const addedAmt = Number(data.addedAmount || amount);
    const cbBonus = Number(data.cashbackBonus || 0);
    setSuccessInfo({
      addedAmount: addedAmt,
      cashbackBonus: cbBonus,
      newBalance: Number(data.walletBalance ?? currentBalance + addedAmt)
    });
    setStep('success');
    addNotification(
      'Balance Updated',
      cbBonus > 0
        ? `₹${formatRs(addedAmt)} added to Prepaid Wallet & ₹${formatRs(cbBonus)} bonus added to Cash Back Wallet!`
        : `₹${formatRs(addedAmt)} added to your prepaid wallet balance!`,
      'success'
    );
  };

  const verifyWalletPayment = async (
    orderId: string,
    paymentId: string,
    signature: string
  ) => {
    const token = getAuthToken();
    const res = await fetch('/api/wallet/razorpay/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Could not verify UPI payment.');
    }
    applyServerCreditResult(data);
  };

  const handlePayViaUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      setErrorMsg('Please sign in first to add money to your prepaid balance.');
      return;
    }
    if (!amount || amount < minTopup) {
      setErrorMsg(`Minimum add amount is Rs. ${formatRs(minTopup)}.`);
      return;
    }
    if (amount > 500000) {
      setErrorMsg('Maximum single top-up amount is Rs. 5,00,000.');
      return;
    }

    const token = getAuthToken();
    if (!token) {
      setErrorMsg('Session expired. Please sign in again.');
      return;
    }

    setIsProcessing(true);
    try {
      const orderRes = await fetch('/api/wallet/razorpay/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amount })
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.error || 'Failed to initiate UPI payment.');
      }

      if (orderData.simulation) {
        setPendingOrder({
          orderId: orderData.orderId,
          amount: Number(orderData.amount || amount),
          cashbackBonus: Number(orderData.cashbackBonus || 0),
          upiId: orderData.upiId
        });
        setStep('demo_qr');
        setIsProcessing(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error('Unable to load Razorpay UPI checkout. Please check your internet connection.');
      }

      const options: any = {
        key: orderData.keyId,
        amount: orderData.amountPaise || Math.round(amount * 100),
        currency: orderData.currency || 'INR',
        name: 'Veera Computers',
        description: `Prepaid Wallet Top-Up (Rs. ${formatRs(amount)})`,
        image: 'https://veerait.com/favicon.ico',
        order_id: orderData.orderId,
        prefill: {
          name: user.name || '',
          email: user.email || '',
          contact: user.phone || '',
          method: 'upi'
        },
        config: {
          display: {
            blocks: {
              upi_only: {
                name: 'Pay via UPI / QR',
                instruments: [{ method: 'upi' }]
              }
            },
            sequence: ['block.upi_only'],
            preferences: {
              show_default_blocks: false
            }
          }
        },
        theme: {
          color: '#0f2952'
        },
        handler: async (response: any) => {
          setIsProcessing(true);
          try {
            await verifyWalletPayment(
              response.razorpay_order_id || orderData.orderId,
              response.razorpay_payment_id,
              response.razorpay_signature
            );
          } catch (err: any) {
            setErrorMsg(err?.message || 'Payment verification failed.');
            addNotification('Verification Error', err?.message || 'Payment verification failed.', 'error');
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            addNotification('Top-Up Cancelled', 'UPI payment window was closed.', 'info');
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', (resp: any) => {
        setIsProcessing(false);
        const msg = resp?.error?.description || 'UPI payment could not be completed.';
        setErrorMsg(msg);
        addNotification('Payment Failed', msg, 'error');
      });
      rzp.open();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to start UPI payment.');
      setIsProcessing(false);
    }
  };

  const handleConfirmDemoUpi = async () => {
    if (!pendingOrder) return;
    setIsProcessing(true);
    setErrorMsg('');
    try {
      const paymentId = 'pay_sim_' + Math.random().toString(36).substring(2, 10).toUpperCase();
      await verifyWalletPayment(
        pendingOrder.orderId,
        paymentId,
        'simulated_wallet_verification_token'
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not confirm test payment.');
    } finally {
      setIsProcessing(false);
    }
  };

  const demoQrUri = pendingOrder
    ? `upi://pay?pa=${encodeURIComponent(pendingOrder.upiId || 'veeracomputers@razorpay')}&pn=${encodeURIComponent('Veera Computers')}&am=${pendingOrder.amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Wallet ${pendingOrder.orderId}`)}`
    : '';

  return (
    <div
      className="fixed inset-0 z-[1000] bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto font-sans"
      id="prepaid-wallet-modal"
    >
      <div className="w-full max-w-[920px] my-auto space-y-4">
        {/* Top Navy Gradient Banner (Matches Screenshot 1) */}
        <div className="relative bg-gradient-to-r from-[#0a1d3a] via-[#102e5e] to-[#173d7c] text-white rounded-2xl px-6 py-6 sm:px-8 sm:py-7 shadow-lg overflow-hidden">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add prepaid balance"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/85 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight pr-10">
            Add prepaid balance
          </h2>
          <p className="text-xs sm:text-sm text-slate-200/90 mt-2 max-w-lg leading-relaxed">
            Top up your prepaid wallet securely with UPI. Your balance updates automatically after a successful payment.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 mt-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-slate-200">
              <span>Current balance</span>
              <strong className="text-white font-bold">Rs. {formatRs(currentBalance)}</strong>
            </span>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-slate-200">
              <span>Minimum top-up</span>
              <strong className="text-white font-bold">Rs. {formatRs(minTopup)}</strong>
            </span>
          </div>
        </div>

        {/* Main White Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-150 flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-slate-900">
              {step === 'success'
                ? 'Payment Successful'
                : step === 'demo_qr'
                ? 'Scan QR to Pay (Test Mode)'
                : 'Pay with UPI'}
            </h3>
            {step === 'demo_qr' && (
              <button
                type="button"
                onClick={() => setStep('form')}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Change Amount
              </button>
            )}
          </div>

          <div className="p-6 space-y-5">
            {step === 'form' && (
              <form onSubmit={handlePayViaUpi} className="space-y-5">
                <div className="space-y-2">
                  <label
                    htmlFor="prepaid-topup-amount"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Amount (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prepaid-topup-amount"
                    type="number"
                    min={minTopup}
                    max={500000}
                    step="any"
                    value={amountInput}
                    onChange={(e) => {
                      setAmountInput(e.target.value);
                      setErrorMsg('');
                    }}
                    placeholder="Enter amount"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#102e5e] focus:ring-2 focus:ring-[#102e5e]/15 transition-all"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>Minimum add amount: Rs. {formatRs(minTopup)}</span>
                    {cashbackBonus > 0 && (
                      <span className="font-semibold text-emerald-700">
                        +{cashbackPct}% Cashback (+Rs. {formatRs(cashbackBonus)})
                      </span>
                    )}
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                    {errorMsg}
                  </p>
                )}

                <div>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] disabled:opacity-60 text-white text-sm font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    {isProcessing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <QrCode className="w-4 h-4" />
                    )}
                    <span>{isProcessing ? 'Opening UPI...' : 'Pay via UPI'}</span>
                  </button>
                </div>

                {/* Note Box (Matches Screenshot 1) */}
                <div className="bg-[#f8fafc] border border-slate-200/90 rounded-xl p-4 sm:p-5 space-y-2">
                  <h4 className="text-sm font-bold text-slate-800">Note</h4>
                  <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-[13px] text-slate-600">
                    <li>Your prepaid card balance will update automatically after successful payment.</li>
                    <li>Self recharge is via UPI / QR only. For other payment methods, please contact support.</li>
                  </ul>
                </div>
              </form>
            )}

            {step === 'demo_qr' && pendingOrder && (
              <div className="flex flex-col items-center text-center space-y-4 py-2">
                <p className="text-xs text-slate-600">
                  Test mode active: scan or click confirm below to credit{' '}
                  <strong className="text-slate-900">Rs. {formatRs(pendingOrder.amount)}</strong>
                  {pendingOrder.cashbackBonus > 0
                    ? ` (+ Rs. ${formatRs(pendingOrder.cashbackBonus)} cashback)`
                    : ''}{' '}
                  to your wallet.
                </p>
                <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
                  <ClientQRCode value={demoQrUri} size={180} />
                </div>
                {errorMsg && (
                  <p className="text-xs font-semibold text-red-600">{errorMsg}</p>
                )}
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleConfirmDemoUpi}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>Confirm UPI Payment (Rs. {formatRs(pendingOrder.amount)})</span>
                </button>
              </div>
            )}

            {step === 'success' && successInfo && (
              <div className="flex flex-col items-center text-center space-y-4 py-6">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-extrabold text-slate-900">
                    Rs. {formatRs(successInfo.addedAmount)} Added Successfully!
                  </h4>
                  {successInfo.cashbackBonus > 0 && (
                    <p className="text-xs font-semibold text-emerald-700">
                      + Rs. {formatRs(successInfo.cashbackBonus)} Bonus Added to Cash Back Wallet
                    </p>
                  )}
                  <p className="text-sm text-slate-600 pt-1">
                    Updated Prepaid Balance:{' '}
                    <strong className="text-slate-900 font-mono">
                      Rs. {formatRs(successInfo.newBalance)}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-sm font-bold cursor-pointer transition-colors"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
