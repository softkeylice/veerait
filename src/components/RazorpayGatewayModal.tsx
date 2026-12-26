import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  CreditCard,
  Key,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Store,
  X,
} from 'lucide-react';
import { ClientQRCode } from './ClientQRCode';

export type GatewayPaymentOption = 'upi' | 'card' | 'netbanking' | 'emi';

interface CartSummaryItem {
  name: string;
  quantity: number;
  price: number;
}

interface BankOption {
  id: string;
  shortName: string;
  name: string;
  rzpCode: string;
  badgeText: string;
  bgClass: string;
  textClass: string;
  popular?: boolean;
}

const INDIAN_BANKS: BankOption[] = [
  { id: 'sbi', shortName: 'SBI', name: 'State Bank of India', rzpCode: 'SBIN', badgeText: 'SBI', bgClass: 'bg-[#1a5fb4]/10 border-[#1a5fb4]/30', textClass: 'text-[#1a5fb4]', popular: true },
  { id: 'icici', shortName: 'ICICI', name: 'ICICI Bank', rzpCode: 'ICIC', badgeText: 'i', bgClass: 'bg-[#f37021]/10 border-[#f37021]/30', textClass: 'text-[#d9531e]', popular: true },
  { id: 'axis', shortName: 'AXIS', name: 'Axis Bank', rzpCode: 'UTIB', badgeText: 'A', bgClass: 'bg-[#97144d]/10 border-[#97144d]/30', textClass: 'text-[#97144d]', popular: true },
  { id: 'airtel', shortName: 'Airtel', name: 'Airtel Payments Bank', rzpCode: 'AIRP', badgeText: 'a', bgClass: 'bg-[#e40000]/10 border-[#e40000]/30', textClass: 'text-[#e40000]', popular: true },
  { id: 'kotak', shortName: 'Kotak', name: 'Kotak Mahindra Bank', rzpCode: 'KKBK', badgeText: 'K', bgClass: 'bg-[#003874]/10 border-[#003874]/30', textClass: 'text-[#003874]', popular: true },
  { id: 'canara', shortName: 'Canara', name: 'Canara Bank', rzpCode: 'CNRB', badgeText: 'CB', bgClass: 'bg-[#009ade]/10 border-[#009ade]/30', textClass: 'text-[#007eb8]', popular: true },
  { id: 'pnb', shortName: 'PNB', name: 'Punjab National Bank', rzpCode: 'PUNB_R', badgeText: 'PNB', bgClass: 'bg-[#a20c34]/10 border-[#a20c34]/30', textClass: 'text-[#a20c34]', popular: true },
  { id: 'iob', shortName: 'IOB', name: 'Indian Overseas Bank', rzpCode: 'IOBA', badgeText: 'IOB', bgClass: 'bg-[#1e4a8c]/10 border-[#1e4a8c]/30', textClass: 'text-[#1e4a8c]', popular: true },
  { id: 'au', shortName: 'AU', name: 'AU Small Finance Bank', rzpCode: 'AUBL', badgeText: 'AU', bgClass: 'bg-[#6b2f6c]/10 border-[#6b2f6c]/30', textClass: 'text-[#6b2f6c]' },
  { id: 'hdfc', shortName: 'HDFC', name: 'HDFC Bank', rzpCode: 'HDFC', badgeText: 'HD', bgClass: 'bg-[#004c8f]/10 border-[#004c8f]/30', textClass: 'text-[#004c8f]' },
  { id: 'bob', shortName: 'BOB', name: 'Bank of Baroda', rzpCode: 'BARB_R', badgeText: 'BOB', bgClass: 'bg-[#f26522]/10 border-[#f26522]/30', textClass: 'text-[#d9531e]' },
  { id: 'union', shortName: 'Union', name: 'Union Bank of India', rzpCode: 'UBIN', badgeText: 'UB', bgClass: 'bg-[#e31e24]/10 border-[#e31e24]/30', textClass: 'text-[#c8191f]' },
  { id: 'boi', shortName: 'BOI', name: 'Bank of India', rzpCode: 'BKID', badgeText: 'BOI', bgClass: 'bg-[#004b87]/10 border-[#004b87]/30', textClass: 'text-[#004b87]' },
  { id: 'indusind', shortName: 'IndusInd', name: 'IndusInd Bank', rzpCode: 'INDB', badgeText: 'IB', bgClass: 'bg-[#8f1f24]/10 border-[#8f1f24]/30', textClass: 'text-[#8f1f24]' },
  { id: 'federal', shortName: 'Federal', name: 'Federal Bank', rzpCode: 'FDRL', badgeText: 'FB', bgClass: 'bg-[#004b93]/10 border-[#004b93]/30', textClass: 'text-[#004b93]' },
  { id: 'idfc', shortName: 'IDFC', name: 'IDFC FIRST Bank', rzpCode: 'IDFB', badgeText: 'ID', bgClass: 'bg-[#9d1d27]/10 border-[#9d1d27]/30', textClass: 'text-[#9d1d27]' },
  { id: 'yes', shortName: 'YES', name: 'YES Bank', rzpCode: 'YESB', badgeText: 'YB', bgClass: 'bg-[#005aa9]/10 border-[#005aa9]/30', textClass: 'text-[#005aa9]' },
  { id: 'indian', shortName: 'Indian', name: 'Indian Bank', rzpCode: 'IDIB', badgeText: 'IN', bgClass: 'bg-[#1c4b8f]/10 border-[#1c4b8f]/30', textClass: 'text-[#1c4b8f]' },
  { id: 'cbi', shortName: 'Central', name: 'Central Bank of India', rzpCode: 'CBIN', badgeText: 'CBI', bgClass: 'bg-[#0066b3]/10 border-[#0066b3]/30', textClass: 'text-[#0066b3]' },
  { id: 'rbl', shortName: 'RBL', name: 'RBL Bank', rzpCode: 'RATN', badgeText: 'RBL', bgClass: 'bg-[#193d80]/10 border-[#193d80]/30', textClass: 'text-[#193d80]' },
  { id: 'bandhan', shortName: 'Bandhan', name: 'Bandhan Bank', rzpCode: 'BDBL', badgeText: 'BB', bgClass: 'bg-[#004687]/10 border-[#004687]/30', textClass: 'text-[#004687]' },
];

const EMI_PARTNERS = [
  { id: 'hdfc', name: 'HDFC Bank Credit Card', rate: 15, badge: 'HD' },
  { id: 'icici', name: 'ICICI Bank Credit Card', rate: 15.99, badge: 'i' },
  { id: 'sbi', name: 'SBI Card', rate: 15, badge: 'SBI' },
  { id: 'axis', name: 'Axis Bank Credit Card', rate: 15.5, badge: 'A' },
  { id: 'kotak', name: 'Kotak Mahindra Bank', rate: 16, badge: 'K' },
  { id: 'bajaj', name: 'Bajaj Finserv EMI Card', rate: 14, badge: 'BF' },
  { id: 'indusind', name: 'IndusInd Bank', rate: 15.5, badge: 'IB' },
];

const EMI_TENURES = [3, 6, 9, 12];

const formatCardNumber = (raw: string): string => {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};

const formatExpiry = (raw: string): string => {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
};

const detectCardNetwork = (cardNumber: string): string => {
  const digits = cardNumber.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('4')) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  if (/^3[47]/.test(digits)) return 'Amex';
  return '';
};

const computeMonthlyEmi = (principal: number, annualRatePct: number, months: number): number => {
  if (!principal || !months) return 0;
  const r = annualRatePct / 12 / 100;
  if (r === 0) return principal / months;
  const factor = Math.pow(1 + r, months);
  return (principal * r * factor) / (factor - 1);
};

const formatRupees = (amount: number): string => {
  const hasDecimals = Math.abs(amount - Math.round(amount)) > 0.005;
  return amount.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  });
};

export interface RazorpayGatewayModalProps {
  isOpen: boolean;
  step: 'checkout' | 'otp' | 'processing' | 'success';
  orderId: string;
  amount: number;
  subtotal: number;
  discount: number;
  walletDeduction: number;
  items: CartSummaryItem[];
  storeName?: string;
  upiId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  isLiveConfigured: boolean;
  razorpayMode: 'live' | 'test';
  isVerifying: boolean;
  successOrder: any;
  copiedKeyId: string | null;
  onCopyKey: (key: string) => void;
  onClose: () => void;
  onDoneSuccess: () => void;
  onLaunchOfficialRazorpay: (opts: { method: GatewayPaymentOption; bankCode?: string; bankName?: string }) => void;
  onCompleteSimulatedPayment: (methodLabel: string) => void;
}

export const RazorpayGatewayModal: React.FC<RazorpayGatewayModalProps> = ({
  isOpen,
  step,
  orderId,
  amount,
  subtotal,
  discount,
  walletDeduction,
  items,
  storeName = 'Veera Computers',
  upiId,
  customerName,
  isLiveConfigured,
  razorpayMode,
  isVerifying,
  successOrder,
  copiedKeyId,
  onCopyKey,
  onClose,
  onDoneSuccess,
  onLaunchOfficialRazorpay,
  onCompleteSimulatedPayment,
}) => {
  const [selectedOption, setSelectedOption] = useState<GatewayPaymentOption>('upi');
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  // UPI QR Countdown (8:00 = 480 seconds)
  const [secondsLeft, setSecondsLeft] = useState(480);

  // Card inputs (UI-only: NEVER transmitted to our backend or persisted anywhere)
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardError, setCardError] = useState('');

  // Net Banking state
  const [selectedBankId, setSelectedBankId] = useState('sbi');
  const [bankSearch, setBankSearch] = useState('');

  // EMI state
  const [emiExpandedSection, setEmiExpandedSection] = useState<'card' | 'banks' | null>('card');
  const [emiCardNumber, setEmiCardNumber] = useState('');
  const [selectedEmiPartnerId, setSelectedEmiPartnerId] = useState<string>('');
  const [selectedEmiTenure, setSelectedEmiTenure] = useState<number>(6);

  // Reset countdown and transient sensitive inputs whenever modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setSecondsLeft(480);
      setCardError('');
    } else {
      // Wipe transient card fields from memory immediately on close
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setEmiCardNumber('');
      setCardError('');
      setShowOrderDetails(false);
    }
  }, [isOpen, orderId]);

  useEffect(() => {
    if (!isOpen || step !== 'checkout' || selectedOption !== 'upi') return;
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, step, selectedOption, secondsLeft]);

  const popularBanks = useMemo(() => INDIAN_BANKS.filter((b) => b.popular), []);
  const filteredOtherBanks = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    const list = q
      ? INDIAN_BANKS.filter((b) => b.name.toLowerCase().includes(q) || b.shortName.toLowerCase().includes(q))
      : INDIAN_BANKS.filter((b) => !b.popular || b.id === 'airtel');
    return list;
  }, [bankSearch]);

  const selectedBank = useMemo(
    () => INDIAN_BANKS.find((b) => b.id === selectedBankId) || INDIAN_BANKS[0],
    [selectedBankId]
  );

  const selectedEmiPartner = useMemo(
    () => EMI_PARTNERS.find((p) => p.id === selectedEmiPartnerId) || null,
    [selectedEmiPartnerId]
  );

  if (!isOpen) return null;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const qrValue = (() => {
    const vpa = upiId && upiId.includes('@') ? upiId.trim() : '';
    const refOrder = orderId || 'VEERA_ORDER';
    if (vpa) {
      return `upi://pay?pa=${encodeURIComponent(vpa)}&pn=${encodeURIComponent(storeName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Order ${refOrder}`)}`;
    }
    return `upi://pay?pa=veeracomputers@razorpay&pn=${encodeURIComponent(storeName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Order ${refOrder}`)}`;
  })();

  const cardNetwork = detectCardNetwork(cardNumber);
  const emiCardDigits = emiCardNumber.replace(/\D/g, '');
  const canSubmitEmi = !!selectedEmiPartner || emiCardDigits.length >= 6;
  const formattedAmount = formatRupees(amount);

  const handleUpiAction = () => {
    if (isLiveConfigured) {
      onLaunchOfficialRazorpay({ method: 'upi' });
    } else {
      onCompleteSimulatedPayment('UPI QR');
    }
  };

  const handleCardSubmit = () => {
    setCardError('');
    if (isLiveConfigured) {
      // Never handle raw PAN/CVV on our server; clear local fields and open official Razorpay checkout
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      onLaunchOfficialRazorpay({ method: 'card' });
      return;
    }
    // Demo/test simulation check
    const rawDigits = cardNumber.replace(/\D/g, '');
    if (rawDigits.length > 0 && rawDigits.length < 12) {
      setCardError('Please enter a valid card number (or leave blank to continue in test mode).');
      return;
    }
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    onCompleteSimulatedPayment(cardNetwork ? `${cardNetwork} Card` : 'Credit/Debit Card');
  };

  const handleNetBankingSubmit = () => {
    if (isLiveConfigured) {
      onLaunchOfficialRazorpay({
        method: 'netbanking',
        bankCode: selectedBank.rzpCode,
        bankName: selectedBank.name,
      });
    } else {
      onCompleteSimulatedPayment(`Net Banking - ${selectedBank.shortName}`);
    }
  };

  const handleEmiSubmit = () => {
    if (!canSubmitEmi) return;
    setEmiCardNumber('');
    if (isLiveConfigured) {
      onLaunchOfficialRazorpay({ method: 'emi' });
    } else {
      const label = selectedEmiPartner
        ? `EMI - ${selectedEmiPartner.name} (${selectedEmiTenure}M)`
        : `Card EMI (${selectedEmiTenure}M)`;
      onCompleteSimulatedPayment(label);
    }
  };

  const paymentOptions: Array<{
    id: GatewayPaymentOption;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'upi',
      title: 'UPI',
      subtitle: 'Pay using any UPI app',
      icon: (
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
          <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
            <path d="M9 5l11 11-11 11 3-11L9 5z" fill="#097939" />
            <path d="M15 5l11 11-11 11 3-11-3-11z" fill="#ed752e" />
          </svg>
        </div>
      ),
    },
    {
      id: 'card',
      title: 'Cards',
      subtitle: 'Add new card',
      icon: (
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-slate-600">
          <CreditCard className="w-5 h-5" />
        </div>
      ),
    },
    {
      id: 'netbanking',
      title: 'Net Banking',
      subtitle: 'All major banks supported',
      icon: (
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-slate-600">
          <Building2 className="w-5 h-5" />
        </div>
      ),
    },
    {
      id: 'emi',
      title: 'EMI',
      subtitle: 'For easy affordability options',
      icon: (
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-slate-600">
          <CalendarClock className="w-5 h-5" />
        </div>
      ),
    },
  ];

  // Processing & Success overlay screen inside the exact same clean shell
  const renderStatusPanel = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#c9e2fa]/95 via-[#e7f2fd]/95 to-[#c4ddf7]/95 backdrop-blur-sm p-3 sm:p-5 font-sans" id="razorpay-pg-gateway-modal">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200/80 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-[#0f4c9c] via-[#1762be] to-[#2563eb] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight">{storeName}</h3>
              <p className="text-[11px] text-white/80 font-mono">Order ID: {orderId}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Close payment window"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {step === 'processing' ? (
            <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-12 h-12 border-4 border-[#0f4c9c] border-t-transparent rounded-full animate-spin" />
              <h4 className="text-base font-bold text-slate-900">Verifying Payment with Razorpay...</h4>
              <p className="text-xs text-slate-500 max-w-xs">
                Please wait while we verify your payment signature and allocate your genuine license keys.
              </p>
            </div>
          ) : (
            <div className="space-y-5 text-center py-2">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-lg font-black text-slate-900">Payment Confirmed!</h4>
                <p className="text-xs text-slate-500 font-mono mt-1">
                  ₹{formattedAmount} paid • Order {orderId}
                </p>
              </div>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                Aapka payment safaltapoorvak receive ho gaya hai. Aapki license keys niche generate ho chuki hain aur dashboard me save ho gayi hain.
              </p>

              {successOrder?.items && (
                <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl text-left space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                      <Key className="w-4 h-4 text-emerald-700" />
                      Purchased License Key(s)
                    </span>
                    <span className="text-[10px] bg-emerald-200/80 text-emerald-900 font-extrabold px-2 py-0.5 rounded-full">
                      Activated
                    </span>
                  </div>
                  <div className="space-y-2">
                    {successOrder.items.map((it: any, idx: number) => (
                      <div key={idx} className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1.5">
                        <span className="text-[11px] font-bold text-slate-800 block truncate">
                          {it.product?.name || 'Software License'}
                        </span>
                        {it.assignedKeys && it.assignedKeys.length > 0 ? (
                          it.assignedKeys.map((k: string, kIdx: number) => (
                            <div key={kIdx} className="flex items-center justify-between gap-2 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                              <code className="text-xs font-mono font-black text-blue-900 select-all">{k}</code>
                              <button
                                type="button"
                                onClick={() => onCopyKey(k)}
                                className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-md transition-colors cursor-pointer shrink-0 flex items-center gap-1"
                              >
                                <Copy className="w-3 h-3" />
                                {copiedKeyId === k ? 'Copied!' : 'Copy'}
                              </button>
                            </div>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-500 italic">
                            Dispatched to WhatsApp & Account Dashboard
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onDoneSuccess}
                className="w-full py-3.5 bg-[#0f4c9c] hover:bg-[#0b3c7d] text-white font-bold rounded-full text-sm transition-colors cursor-pointer"
              >
                Done & View in My Orders
              </button>
            </div>
          )}
        </div>

        <div className="px-5 py-3 bg-[#f3f6fa] border-t border-slate-200/80 flex items-center justify-center gap-2 text-[10px] font-bold text-slate-500 tracking-wider uppercase">
          <ShieldCheck className="w-3.5 h-3.5 text-[#0f4c9c]" />
          <span>100% SECURE</span>
          <span className="text-slate-300">|</span>
          <span>POWERED BY</span>
          <span className="text-[#0f4c9c] normal-case font-black tracking-normal text-xs">Razorpay</span>
        </div>
      </div>
    </div>
  );

  if (step === 'processing' || step === 'success') {
    return renderStatusPanel();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#b8daf8]/95 via-[#e5f1fd]/95 to-[#b5d8f7]/95 backdrop-blur-sm p-2 sm:p-5 overflow-y-auto font-sans"
      id="razorpay-pg-gateway-modal"
    >
      <div className="relative w-full max-w-[960px] bg-white rounded-2xl shadow-[0_24px_70px_-15px_rgba(15,76,156,0.28)] border border-white/80 overflow-hidden grid grid-cols-1 lg:grid-cols-[310px_280px_1fr] min-h-[540px] max-h-[94vh] my-auto">
        {/* Top-Right Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          aria-label="Close payment gateway"
        >
          <X className="w-4 h-4" />
        </button>

        {/* ================= LEFT PANEL: Merchant Summary ================= */}
        <div className="relative bg-gradient-to-b from-[#edf3fa] via-[#f2f7fc] to-[#e9f1fa] p-6 flex flex-col justify-between overflow-hidden">
          <div className="relative z-10 space-y-4">
            {/* Merchant Identity */}
            <div className="flex items-center gap-3 pr-8 lg:pr-0">
              <div className="w-11 h-11 rounded-full bg-white border border-slate-200/80 shadow-xs flex items-center justify-center shrink-0">
                <Store className="w-5 h-5 text-[#0f4c9c]" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[16px] font-black text-slate-900 tracking-tight leading-tight truncate uppercase">
                  {storeName}
                </h2>
                {customerName && (
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">{customerName}</p>
                )}
              </div>
            </div>

            {/* Paying Amount Card */}
            <div className="bg-white rounded-xl px-4 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100">
              <p className="text-[22px] font-extrabold text-slate-900 tracking-tight tabular-nums">
                Paying ₹{formattedAmount}
              </p>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="text-[10px] font-mono text-slate-500 truncate max-w-[160px]">
                  {orderId}
                </span>
                <span
                  className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                    isLiveConfigured && razorpayMode === 'live'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {isLiveConfigured ? (razorpayMode === 'live' ? 'Live' : 'Test Keys') : 'Demo Mode'}
                </span>
              </div>
            </div>

            {/* Expandable View All > Breakdown */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-[0_2px_8px_rgba(15,23,42,0.03)] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowOrderDetails((prev) => !prev)}
                className="w-full px-4 py-2.5 flex items-center justify-end gap-1 text-[12px] font-bold text-[#0f6cbf] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span>{showOrderDetails ? 'Hide Details' : 'View All'}</span>
                <ChevronRight
                  className={`w-4 h-4 transition-transform ${showOrderDetails ? 'rotate-90' : ''}`}
                />
              </button>

              {showOrderDetails && (
                <div className="px-4 pb-3.5 pt-1 border-t border-slate-100 space-y-2 text-[11px] text-slate-600 max-h-48 overflow-y-auto">
                  {items.map((item, idx) => (
                    <div key={idx} className="flex justify-between gap-2">
                      <span className="truncate font-medium text-slate-700">
                        {item.name} × {item.quantity}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 shrink-0">
                        ₹{formatRupees(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 mt-1 border-t border-dashed border-slate-200 space-y-1">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-mono">₹{formatRupees(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Discount</span>
                        <span className="font-mono">-₹{formatRupees(discount)}</span>
                      </div>
                    )}
                    {walletDeduction > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Wallet Used</span>
                        <span className="font-mono">-₹{formatRupees(walletDeduction)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-900 font-extrabold pt-1 border-t border-slate-100">
                      <span>Net Payable</span>
                      <span className="font-mono">₹{formattedAmount}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Subtle Decorative Shopping Cart Illustration (matching screenshot) */}
          <svg
            viewBox="0 0 240 160"
            className="hidden lg:block absolute bottom-8 left-4 w-56 h-40 opacity-60 pointer-events-none select-none"
            aria-hidden="true"
          >
            <g fill="none" stroke="none">
              <rect x="44" y="10" width="44" height="32" rx="6" transform="rotate(-14 66 26)" fill="#dce7f5" />
              <text x="54" y="33" transform="rotate(-14 66 26)" fontSize="18" fontWeight="700" fill="#c1d4eb">%</text>
              <rect x="115" y="112" width="48" height="36" rx="5" fill="#d9e5f3" />
              <rect x="172" y="102" width="40" height="46" rx="5" fill="#e1ebf7" />
              <path d="M52 54 L80 54 L94 114 L178 114 L196 66 L86 66" fill="#d7e4f4" stroke="#c3d5ec" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
              <circle cx="104" cy="130" r="9" fill="#c7d8ee" />
              <circle cx="164" cy="130" r="9" fill="#c7d8ee" />
            </g>
          </svg>

          {/* Bottom Trust Footer */}
          <div className="relative z-10 pt-6 lg:pt-28 flex items-center justify-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-slate-600">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0f4c9c]" />
            <span>100% SECURE</span>
            <span className="text-slate-300 mx-0.5">|</span>
            <span>POWERED BY</span>
            <span className="normal-case tracking-normal text-[12px] font-black text-[#0f4c9c]">
              Razorpay
            </span>
          </div>
        </div>

        {/* ================= MIDDLE PANEL: Select Payment Option ================= */}
        <div className="bg-white flex flex-col border-y lg:border-y-0 lg:border-x border-slate-100">
          <div className="hidden lg:block h-10 bg-[#fafbfd] border-b border-slate-100" />
          <div className="p-5 sm:p-6 flex-1">
            <h3 className="text-[15px] font-extrabold text-slate-900 mb-4">
              Select Payment Option
            </h3>
            <div className="space-y-1.5" role="radiogroup" aria-label="Select Payment Option">
              {paymentOptions.map((opt) => {
                const isSelected = selectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setSelectedOption(opt.id);
                      setCardError('');
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-3.5 rounded-xl text-left transition-all cursor-pointer ${
                      isSelected ? 'bg-[#f4f8fd]' : 'hover:bg-slate-50'
                    }`}
                  >
                    {opt.icon}
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-semibold text-slate-900 leading-snug">
                        {opt.title}
                      </div>
                      <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                        {opt.subtitle}
                      </div>
                    </div>
                    <span
                      className={`w-[20px] h-[20px] rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#0a66c2] text-white'
                          : 'border-[1.8px] border-slate-400 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ================= RIGHT PANEL: Dynamic Option View ================= */}
        <div className="bg-[#f2f5f9] flex flex-col min-h-[420px]">
          <div className="hidden lg:block h-10 bg-white border-b border-slate-100" />
          <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto max-h-[600px]">
            {/* ---------- 1. UPI QR VIEW ---------- */}
            {selectedOption === 'upi' && (
              <div className="flex flex-col items-center justify-center flex-1 space-y-3.5">
                <div className="w-full max-w-[300px] bg-white rounded-2xl shadow-[0_4px_18px_rgba(15,23,42,0.06)] border border-slate-200/70 overflow-hidden text-center">
                  <div className="px-4 pt-4 pb-2 space-y-2">
                    <h4 className="text-[15px] font-extrabold text-slate-900">
                      Scan to pay with any UPI App
                    </h4>
                    {/* App badges */}
                    <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-500">
                      <span className="px-1.5 py-0.5 rounded bg-[#eef6ff] text-[#002970] font-black">Paytm</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[#1a73e8] font-black">GPay</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#f5efff] text-[#5f259f] font-black">PhonePe</span>
                      <span className="px-1.5 py-0.5 rounded bg-orange-50 text-orange-600 font-black">BHIM</span>
                      <span>&amp; more</span>
                    </div>
                  </div>

                  {/* QR Code Canvas */}
                  <div className="px-6 py-2 flex flex-col items-center justify-center relative">
                    <div className={`transition-opacity ${secondsLeft === 0 ? 'opacity-25 blur-[1px]' : 'opacity-100'}`}>
                      <ClientQRCode value={qrValue} size={172} />
                    </div>
                    {secondsLeft === 0 && (
                      <button
                        type="button"
                        onClick={() => setSecondsLeft(480)}
                        className="absolute inset-0 m-auto h-9 px-4 w-fit bg-[#0f4c9c] hover:bg-[#0b3c7d] text-white text-xs font-bold rounded-full shadow-md flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Refresh QR
                      </button>
                    )}
                  </div>

                  {/* Countdown Expiry Footer Bar */}
                  <div className="bg-[#dce8f8] px-3 py-2.5 mt-2 flex items-center justify-center gap-1.5 text-[11px] text-slate-700 font-medium">
                    <span>This QR will expire in</span>
                    <div className="flex items-center gap-0.5 font-mono font-black text-slate-900 text-[11px]">
                      <span className="bg-white rounded px-1.5 py-0.5 shadow-2xs">{mins[0]}</span>
                      <span className="bg-white rounded px-1.5 py-0.5 shadow-2xs">{mins[1]}</span>
                      <span className="px-0.5">:</span>
                      <span className="bg-white rounded px-1.5 py-0.5 shadow-2xs">{secs[0]}</span>
                      <span className="bg-white rounded px-1.5 py-0.5 shadow-2xs">{secs[1]}</span>
                    </div>
                  </div>
                </div>

                {/* Powered by UPI strip */}
                <div className="w-full max-w-[300px] bg-white/80 rounded-lg py-1.5 px-3 border border-slate-200/60 flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-500">
                  <span>Powered by</span>
                  <span className="text-slate-800 font-black tracking-tight italic">UPI</span>
                  <span className="text-emerald-600 font-black">▸</span>
                </div>

                {/* Primary CTA to confirm/open Razorpay UPI */}
                <button
                  type="button"
                  disabled={isVerifying}
                  onClick={handleUpiAction}
                  className="w-full max-w-[300px] py-3 bg-[#0f4c9c] hover:bg-[#0b3c7d] disabled:opacity-60 text-white font-bold text-[13px] rounded-full shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isVerifying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Smartphone className="w-4 h-4" />
                  )}
                  <span>
                    {isLiveConfigured
                      ? `Pay via Razorpay UPI ₹${formattedAmount}`
                      : `Confirm UPI Payment ₹${formattedAmount}`}
                  </span>
                </button>
              </div>
            )}

            {/* ---------- 2. CARDS VIEW ---------- */}
            {selectedOption === 'card' && (
              <div className="flex flex-col justify-between flex-1 space-y-5">
                <div className="space-y-4">
                  <h4 className="text-[15px] font-extrabold text-slate-900">Add New Card</h4>

                  <div className="bg-white rounded-2xl p-5 shadow-[0_3px_14px_rgba(15,23,42,0.05)] border border-slate-200/70 space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[11px] font-bold text-slate-700">Card Number</label>
                        {cardNetwork && (
                          <span className="text-[10px] font-black uppercase text-[#0f4c9c] bg-blue-50 px-2 py-0.5 rounded">
                            {cardNetwork}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={cardNumber}
                        onChange={(e) => {
                          setCardNumber(formatCardNumber(e.target.value));
                          setCardError('');
                        }}
                        placeholder="XXXX XXXX XXXX XXXX"
                        className="w-full px-3.5 py-2.5 bg-[#f4f7fb] border border-slate-200/80 rounded-lg text-[13px] font-mono tracking-wider text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#0f4c9c] focus:bg-white transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                          placeholder="MM / YY"
                          className="w-full px-3.5 py-2.5 bg-[#f4f7fb] border border-slate-200/80 rounded-lg text-[13px] font-mono text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#0f4c9c] focus:bg-white transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                          CVV
                        </label>
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          autoComplete="off"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="* * *"
                          className="w-full px-3.5 py-2.5 bg-[#f4f7fb] border border-slate-200/80 rounded-lg text-[13px] font-mono tracking-widest text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#0f4c9c] focus:bg-white transition-colors"
                        />
                      </div>
                    </div>

                    {cardError && (
                      <p className="text-[11px] font-semibold text-red-600">{cardError}</p>
                    )}

                    <p className="text-[10px] text-slate-500 leading-relaxed pt-1 flex items-start gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        {isLiveConfigured
                          ? 'Clicking Pay Securely opens the encrypted Razorpay Card Popup. Card details are never stored on our server.'
                          : 'Test mode active: card inputs stay inside your browser and are never sent to our server.'}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isVerifying}
                  onClick={handleCardSubmit}
                  className="w-full py-3.5 bg-[#0f4c9c] hover:bg-[#0b3c7d] disabled:opacity-60 text-white font-bold text-[14px] rounded-full shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isVerifying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                  <span>Pay Securely ₹{formattedAmount}</span>
                </button>
              </div>
            )}

            {/* ---------- 3. NET BANKING VIEW ---------- */}
            {selectedOption === 'netbanking' && (
              <div className="flex flex-col justify-between flex-1 space-y-4 min-h-0">
                <div className="space-y-3.5 overflow-y-auto pr-0.5 flex-1">
                  <h4 className="text-[15px] font-extrabold text-slate-900">Select your Bank</h4>

                  {/* Popular Banks Grid */}
                  <div className="bg-white rounded-2xl p-4 shadow-[0_3px_14px_rgba(15,23,42,0.05)] border border-slate-200/70 space-y-3">
                    <span className="text-[12px] font-bold text-slate-800 block">Popular Banks</span>
                    <div className="grid grid-cols-4 gap-3">
                      {popularBanks.map((bank) => {
                        const isPicked = selectedBankId === bank.id;
                        return (
                          <button
                            key={bank.id}
                            type="button"
                            onClick={() => setSelectedBankId(bank.id)}
                            className="flex flex-col items-center gap-1.5 group cursor-pointer"
                          >
                            <div
                              className={`relative w-12 h-12 rounded-full border flex items-center justify-center text-[11px] font-black transition-all ${bank.bgClass} ${bank.textClass} ${
                                isPicked ? 'ring-2 ring-[#0a66c2] ring-offset-1' : 'group-hover:scale-105'
                              }`}
                            >
                              {bank.badgeText}
                              {isPicked && (
                                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#0a66c2] text-white flex items-center justify-center shadow-xs">
                                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-semibold text-slate-700 leading-tight truncate max-w-full">
                              {bank.shortName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Other Banks Searchable List */}
                  <div className="bg-white rounded-2xl p-4 shadow-[0_3px_14px_rgba(15,23,42,0.05)] border border-slate-200/70 space-y-3">
                    <span className="text-[12px] font-bold text-slate-800 block">Other Banks</span>
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#0a66c2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={bankSearch}
                        onChange={(e) => setBankSearch(e.target.value)}
                        placeholder="Search your bank"
                        className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-full text-[12px] text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#0a66c2] transition-colors"
                      />
                    </div>
                    <div className="max-h-40 overflow-y-auto divide-y divide-slate-100">
                      {filteredOtherBanks.map((bank) => {
                        const isPicked = selectedBankId === bank.id;
                        return (
                          <button
                            key={bank.id}
                            type="button"
                            onClick={() => setSelectedBankId(bank.id)}
                            className={`w-full py-2.5 px-2 flex items-center gap-3 text-left rounded-lg transition-colors cursor-pointer ${
                              isPicked ? 'bg-[#f0f6ff]' : 'hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className={`w-8 h-8 rounded-full border flex items-center justify-center text-[9px] font-black shrink-0 ${bank.bgClass} ${bank.textClass}`}
                            >
                              {bank.badgeText}
                            </span>
                            <span className="text-[12px] font-semibold text-slate-800 flex-1 truncate">
                              {bank.name}
                            </span>
                            {isPicked && <Check className="w-4 h-4 text-[#0a66c2] shrink-0" />}
                          </button>
                        );
                      })}
                      {filteredOtherBanks.length === 0 && (
                        <p className="text-[11px] text-slate-400 text-center py-4">
                          No matching banks found.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isVerifying}
                  onClick={handleNetBankingSubmit}
                  className="w-full py-3.5 bg-[#0f4c9c] hover:bg-[#0b3c7d] disabled:opacity-60 text-white font-bold text-[14px] rounded-full shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                >
                  {isVerifying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                  <span>Pay Securely ₹{formattedAmount}</span>
                </button>
              </div>
            )}

            {/* ---------- 4. EMI VIEW ---------- */}
            {selectedOption === 'emi' && (
              <div className="flex flex-col justify-between flex-1 space-y-4">
                <div className="space-y-3.5 overflow-y-auto flex-1 pr-0.5">
                  <h4 className="text-[15px] font-extrabold text-slate-900">
                    Select an option to see EMI offers
                  </h4>

                  {/* Expandable Card 1: Enter Card Number */}
                  <div className="bg-white rounded-2xl shadow-[0_3px_14px_rgba(15,23,42,0.05)] border border-slate-200/70 overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setEmiExpandedSection((prev) => (prev === 'card' ? null : 'card'))
                      }
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CreditCard className="w-5 h-5 text-slate-700 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-slate-900">
                            Enter Card Number
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5 text-[10px] font-bold text-slate-500">
                            <span className="text-red-500">●</span>
                            <span className="text-[#004b93] font-black">RuPay</span>
                            <span className="text-[#1a1f71] font-black italic">VISA</span>
                            <span>&amp; more</span>
                          </div>
                        </div>
                      </div>
                      {emiExpandedSection === 'card' ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>

                    {emiExpandedSection === 'card' && (
                      <div className="px-4 pb-4 pt-1 border-t border-slate-100 space-y-2.5">
                        <label className="block text-[11px] font-bold text-slate-700 mt-1">
                          Card Number
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          value={emiCardNumber}
                          onChange={(e) => setEmiCardNumber(formatCardNumber(e.target.value))}
                          placeholder="XXXX XXXX XXXX XXXX"
                          className="w-full px-3 py-2.5 bg-[#f4f7fb] border border-slate-200/80 rounded-lg text-[13px] font-mono tracking-wider text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#0f4c9c] focus:bg-white transition-colors"
                        />
                        {emiCardDigits.length >= 6 && (
                          <p className="text-[10px] text-emerald-700 font-semibold">
                            Estimated EMI starts at ₹
                            {formatRupees(computeMonthlyEmi(amount, 15, 12))}/mo (12 months).
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Expandable Card 2: View All Banks or NBFCs */}
                  <div className="bg-white rounded-2xl shadow-[0_3px_14px_rgba(15,23,42,0.05)] border border-slate-200/70 overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setEmiExpandedSection((prev) => (prev === 'banks' ? null : 'banks'))
                      }
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Building2 className="w-5 h-5 text-slate-700 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-slate-900">
                            View All Banks or NBFCs
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            All major banks supported
                          </div>
                        </div>
                      </div>
                      {emiExpandedSection === 'banks' ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>

                    {emiExpandedSection === 'banks' && (
                      <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-2.5 max-h-56 overflow-y-auto">
                        {EMI_PARTNERS.map((partner) => {
                          const isPicked = selectedEmiPartnerId === partner.id;
                          return (
                            <div
                              key={partner.id}
                              className={`rounded-xl border transition-colors ${
                                isPicked
                                  ? 'border-[#0a66c2] bg-[#f4f8fd]'
                                  : 'border-slate-200/70 hover:bg-slate-50'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedEmiPartnerId(partner.id)}
                                className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="w-7 h-7 rounded-full bg-white border border-slate-200 text-[9px] font-black text-[#0f4c9c] flex items-center justify-center shrink-0">
                                    {partner.badge}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-[12px] font-bold text-slate-800 truncate">
                                      {partner.name}
                                    </div>
                                    <div className="text-[10px] text-slate-500">
                                      From ₹{formatRupees(computeMonthlyEmi(amount, partner.rate, 12))}/mo • {partner.rate}% p.a.
                                    </div>
                                  </div>
                                </div>
                                {isPicked && <Check className="w-4 h-4 text-[#0a66c2] shrink-0" />}
                              </button>

                              {isPicked && (
                                <div className="px-3 pb-3 pt-1 flex flex-wrap gap-1.5">
                                  {EMI_TENURES.map((months) => {
                                    const monthly = computeMonthlyEmi(amount, partner.rate, months);
                                    const active = selectedEmiTenure === months;
                                    return (
                                      <button
                                        key={months}
                                        type="button"
                                        onClick={() => setSelectedEmiTenure(months)}
                                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                                          active
                                            ? 'bg-[#0f4c9c] text-white border-[#0f4c9c]'
                                            : 'bg-white text-slate-700 border-slate-200 hover:border-[#0a66c2]'
                                        }`}
                                      >
                                        {months}M • ₹{formatRupees(monthly)}/mo
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canSubmitEmi || isVerifying}
                  onClick={handleEmiSubmit}
                  className={`w-full py-3.5 font-bold text-[14px] rounded-full shadow-sm flex items-center justify-center gap-2 transition-colors ${
                    canSubmitEmi
                      ? 'bg-[#0f4c9c] hover:bg-[#0b3c7d] text-white cursor-pointer'
                      : 'bg-[#aeb4ba] text-white cursor-not-allowed'
                  }`}
                >
                  {isVerifying && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {canSubmitEmi && selectedEmiPartner
                      ? `Proceed with ${selectedEmiTenure}M EMI`
                      : 'Select EMI Plan'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
