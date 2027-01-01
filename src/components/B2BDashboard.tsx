import React, { useState, useMemo } from 'react';
import {
  Award, Wallet, Coins, ShoppingCart, TrendingUp, Copy, Share2, Search,
  CheckCircle2, ShieldCheck, FileText, Zap, ArrowRight, Building2,
  ArrowUpRight, ArrowDownRight, Download, Layers, Plus, MessageSquare,
  Tag, Clock
} from 'lucide-react';
import { Product, Order, B2BReseller, WalletTransaction, DealerSettings } from '../types';
import { DEFAULT_DEALER_SETTINGS, computeCashbackBalance, formatCashbackSummary, getMaxCashbackPercent } from '../utils/dealerSettings';
import { BRAND_CATEGORIES } from './CategoryGrid';
import MyOrdersView from './MyOrdersView';
import * as XLSX from 'xlsx';

interface B2BDashboardProps {
  user: {
    email: string;
    name: string;
    phone?: string;
    id?: string;
    role?: string;
    gstNo?: string;
    company?: string;
  } | null;
  products: Product[];
  orders: Order[];
  resellers: B2BReseller[];
  walletTransactions: WalletTransaction[];
  addNotification: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
  setCurrentScreen: (screen: 'store' | 'dashboard' | 'admin' | 'tracking' | 'b2b-signup' | 'b2b-dashboard' | 'prepaid-wallet' | 'cashback-wallet' | 'about' | 'contact' | 'privacy' | 'shipping' | 'terms' | 'refund') => void;
  onAddToCart: (product: Product, qty: number) => void;
  onOpenAddMoney: () => void;
  onOpenLogin: () => void;
  dealerSettings?: DealerSettings;
  onOpenMyOrders?: () => void;
}

const B2B_STEPS = [
  {
    step: '01',
    title: 'Register with GSTIN',
    desc: 'Create your free Dealer/Reseller account using your shop/company name and 15-digit GSTIN to get verified.',
    icon: Building2,
    tone: 'bg-blue-50 text-blue-600 border-blue-200'
  },
  {
    step: '02',
    title: 'Prepaid Wallet + Cashback',
    desc: 'Top up your wallet via UPI/NEFT/IMPS and unlock up to 4% extra bonus cashback for faster zero-friction billing.',
    icon: Wallet,
    tone: 'bg-emerald-50 text-emerald-600 border-emerald-200'
  },
  {
    step: '03',
    title: 'Buy at Wholesale Rates',
    desc: 'Verified B2B partners automatically get 20% off retail or the best bulk slab price—whichever saves more.',
    icon: Layers,
    tone: 'bg-amber-50 text-amber-600 border-amber-200'
  },
  {
    step: '04',
    title: 'Instant Keys & GST Invoice',
    desc: 'Digital keys deliver instantly via WhatsApp & Email with GST-compliant tax invoices for Input Tax Credit (ITC).',
    icon: FileText,
    tone: 'bg-indigo-50 text-indigo-600 border-indigo-200'
  }
];

export default function B2BDashboard({
  user,
  products,
  orders,
  resellers,
  walletTransactions,
  addNotification,
  setCurrentScreen,
  onAddToCart,
  onOpenAddMoney,
  onOpenLogin,
  dealerSettings = DEFAULT_DEALER_SETTINGS,
  onOpenMyOrders
}: B2BDashboardProps) {
  const dealerPct = dealerSettings.dealerDiscountPct;
  const prepaidPct = dealerSettings.prepaidDiscountEnabled ? dealerSettings.prepaidDiscountPct : 0;
  const maxCashbackPct = getMaxCashbackPercent(dealerSettings);
  const cashbackSummaryText = formatCashbackSummary(dealerSettings);
  const [activeSection, setActiveSection] = useState<'overview' | 'rates' | 'orders' | 'wallet' | 'guide'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const handleDownloadHindiPdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      let resp = await fetch('/api/b2b/hindi-guide-pdf', { cache: 'no-store' });
      if (!resp.ok) {
        resp = await fetch('/Veera_Computers_B2B_System_Hindi.pdf', { cache: 'no-store' });
      }
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const rawBlob = await resp.blob();
      const pdfBlob = new Blob([rawBlob], { type: 'application/pdf' });
      const blobUrl = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'Veera_Computers_B2B_System_Hindi.pdf';
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 4000);
      addNotification('PDF Downloaded', 'Veera Computers B2B System Hindi PDF download ho gayi hai.', 'success');
    } catch (err: any) {
      addNotification('Download Failed', err?.message || 'PDF download nahi ho payi. Kripya dobara try karein.', 'error');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const activeReseller = useMemo(() => {
    if (!user) return null;
    return resellers.find(r => r.email.toLowerCase() === (user.email || '').toLowerCase() && r.status === 'active') || null;
  }, [user, resellers]);

  const anyReseller = useMemo(() => {
    if (!user) return null;
    return resellers.find(r => r.email.toLowerCase() === (user.email || '').toLowerCase()) || null;
  }, [user, resellers]);

  const softwareProducts = useMemo(
    () => products.filter(p => p.category === 'software'),
    [products]
  );

  const myOrders = useMemo(() => {
    if (!user) return [];
    const emailLower = (user.email || '').toLowerCase().trim();
    const refUpper = activeReseller?.referralCode?.toUpperCase() || '';
    return orders.filter(
      o =>
        (o.customerEmail || '').toLowerCase().trim() === emailLower ||
        (refUpper && (o.b2bReferralCode || '').toUpperCase() === refUpper)
    );
  }, [orders, user, activeReseller]);

  const myTransactions = useMemo(() => {
    if (!user) return [];
    const emailLower = (user.email || '').toLowerCase().trim();
    const rId = activeReseller?.userId || anyReseller?.userId || '';
    return walletTransactions.filter(
      tx =>
        (rId && tx.resellerId === rId) ||
        (tx.resellerId || '').toLowerCase().trim() === emailLower
    );
  }, [walletTransactions, user, activeReseller, anyReseller]);

  const totalCashback = useMemo(
    () =>
      computeCashbackBalance(walletTransactions, [
        activeReseller?.userId,
        anyReseller?.userId,
        user?.id,
        (user?.email || '').toLowerCase().trim()
      ]),
    [walletTransactions, activeReseller, anyReseller, user]
  );

  const totalSpend = useMemo(
    () =>
      myOrders
        .filter(o => o.paymentStatus === 'paid')
        .reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [myOrders]
  );

  const getDealerUnitPrice = (p: Product, qty: number): { dealerUnit: number; source: string; savePct: number } => {
    const retail = p.price;
    const partnerUnit = Math.round(retail * (1 - dealerPct / 100)); // Admin-configured B2B partner rate
    let bulkUnit = retail;
    if (Array.isArray(p.bulkTiers) && p.bulkTiers.length > 0) {
      const qualified = [...p.bulkTiers]
        .filter(t => qty >= t.quantity)
        .sort((a, b) => b.quantity - a.quantity)[0];
      if (qualified) {
        bulkUnit = qualified.price !== undefined
          ? qualified.price
          : Math.round(retail * (1 - qualified.discountPercentage / 100));
      }
    }
    const bestUnit = Math.min(partnerUnit, bulkUnit);
    const savePct = retail > 0 ? Math.round(((retail - bestUnit) / retail) * 1000) / 10 : 0;
    const source = bulkUnit < partnerUnit ? `Bulk (${qty}u)` : dealerPct > 0 ? `B2B ${dealerPct}% Off` : 'Standard Rate';
    return { dealerUnit: bestUnit, source, savePct };
  };

  const filteredRates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return softwareProducts.filter(p => {
      const matchBrand = selectedBrand === 'All' || (p.brandCategory || '') === selectedBrand;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.brandCategory || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      return matchBrand && matchQuery;
    });
  }, [softwareProducts, selectedBrand, searchTerm]);

  const handleExportRateSheet = () => {
    const rows = filteredRates.map(p => {
      const single = getDealerUnitPrice(p, 1);
      const ten = getDealerUnitPrice(p, 10);
      return {
        Category: p.brandCategory || 'Software',
        Software: p.name,
        'Retail Price (₹)': p.price,
        'B2B 1-Unit Rate (₹)': single.dealerUnit,
        'B2B 10-Unit Rate (₹)': ten.dealerUnit,
        'Dealer Margin / Unit (₹)': p.price - single.dealerUnit,
        'Discount %': `${single.savePct}%`,
        'GST': 'Inclusive'
      };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'B2B Dealer Rate Sheet');
    XLSX.writeFile(wb, `Veera_B2B_Rate_Sheet_${new Date().toISOString().slice(0, 10)}.xlsx`);
    addNotification('Rate Sheet Exported', `${rows.length} software items exported to Excel.`, 'success');
  };

  const referralUrl = activeReseller
    ? `${window.location.origin}/?ref=${activeReseller.referralCode}`
    : '';

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4 sm:px-6 lg:px-10 font-sans" id="b2b-dealer-dashboard">
      <div className="max-w-[1440px] mx-auto space-y-6">

        {/* Top Hero Banner */}
        <div className="bg-gradient-to-r from-[#0B1220] via-slate-900 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 shadow-lg relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                  <Award className="w-3.5 h-3.5" /> Veera B2B Dealer Portal
                </span>
                {activeReseller ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Active • {dealerPct > 0 ? `${dealerPct}% Wholesale + ` : ''}{activeReseller.commissionRate}% Commission
                  </span>
                ) : anyReseller?.status === 'pending' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[10px] font-black uppercase tracking-wider">
                    <Clock className="w-3.5 h-3.5" /> Verification Pending
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-slate-200 text-[10px] font-bold uppercase tracking-wider">
                    Wholesale Preview Mode
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                {activeReseller
                  ? `Welcome, ${activeReseller.businessName || activeReseller.name}`
                  : 'B2B Reseller & Dealer Dashboard'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                {activeReseller
                  ? `GSTIN: ${activeReseller.gstin || 'Pending'} • Referral Code: ${activeReseller.referralCode} • Manage wholesale orders, dealer rate sheet, prepaid wallet & cashback, and GST invoices.`
                  : `Computer dealers, IT shops aur bulk buyers ke liye wholesale rate sheet, prepaid wallet cashback${maxCashbackPct > 0 ? ` (up to ${maxCashbackPct}%)` : ''}, GST ITC invoicing, aur instant WhatsApp/Email key delivery.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {activeReseller ? (
                <>
                  <button
                    type="button"
                    onClick={onOpenAddMoney}
                    className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add Prepaid Money
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentScreen('dashboard')}
                    className="px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs rounded-xl cursor-pointer transition-colors"
                  >
                    My Account
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setCurrentScreen('b2b-signup')}
                    className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Award className="w-4 h-4" /> Register as B2B Dealer
                  </button>
                  {!user && (
                    <button
                      type="button"
                      onClick={onOpenLogin}
                      className="px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs rounded-xl cursor-pointer transition-colors"
                    >
                      Dealer Login
                    </button>
                  )}
                </>
              )}
              <button
                type="button"
                onClick={() => setCurrentScreen('store')}
                className="px-4 py-2.5 bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 font-bold text-xs rounded-xl cursor-pointer transition-colors"
              >
                Browse Store
              </button>
              <button
                type="button"
                disabled={isDownloadingPdf}
                onClick={handleDownloadHindiPdf}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 disabled:opacity-60 border border-white/25 text-amber-200 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                {isDownloadingPdf ? 'Downloading...' : 'हिंदी PDF गाइड'}
              </button>
            </div>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'overview', label: 'Overview', icon: TrendingUp },
            { id: 'rates', label: `Dealer Rate Sheet (${softwareProducts.length})`, icon: Layers },
            { id: 'orders', label: `B2B Orders (${myOrders.length})`, icon: ShoppingCart },
            { id: 'wallet', label: `Wallet & Cashback (${myTransactions.length})`, icon: Wallet },
            { id: 'guide', label: 'How B2B Works', icon: ShieldCheck }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 whitespace-nowrap border transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 1. OVERVIEW */}
        {activeSection === 'overview' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Prepaid Wallet Balance</span>
                  <Wallet className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-black text-slate-900 font-mono">
                  ₹{(activeReseller?.walletBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-0.5">
                  <button
                    type="button"
                    onClick={() => (user ? onOpenAddMoney() : onOpenLogin())}
                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                  >
                    + Add Money (Up to 4% Cashback) <ArrowRight className="w-3 h-3" />
                  </button>
                  <span className="text-[10px] font-bold text-slate-500">Store credit • Redeem at checkout</span>
                </div>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => setCurrentScreen('cashback-wallet')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setCurrentScreen('cashback-wallet');
                  }
                }}
                className="bg-white border border-slate-200 hover:border-amber-300 hover:bg-amber-50/20 rounded-2xl p-5 shadow-2xs space-y-2 cursor-pointer transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Cash Back Wallet</span>
                  <Coins className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-black text-slate-900 font-mono">
                  ₹{totalCashback.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
                  ₹{dealerSettings.cashbackRedeemPerKey ?? 50}/key usable • View Statement <ArrowRight className="w-3 h-3" />
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Lifetime Commission</span>
                  <Award className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-2xl font-black text-slate-900 font-mono">
                  ₹{(activeReseller?.lifetimeEarnings || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-[11px] text-slate-500">
                  {activeReseller ? `${activeReseller.commissionRate}% per referred sale` : 'Activate B2B to earn commission'}
                </p>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => setActiveSection('orders')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveSection('orders');
                  }
                }}
                className="bg-white border border-slate-200 hover:border-indigo-300 rounded-2xl p-5 shadow-2xs space-y-2 cursor-pointer transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">B2B Order Volume</span>
                  <ShoppingCart className="w-4 h-4 text-indigo-600" />
                </div>
                <p className="text-2xl font-black text-slate-900 font-mono">
                  ₹{totalSpend.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-indigo-600 font-bold">{myOrders.length} total order(s) — View Orders →</p>
              </div>
            </div>

            {/* Referral Share Bar (Active B2B) */}
            {activeReseller && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Your Dealer Referral Code &amp; Link
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-black text-base text-slate-900 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-lg select-all">
                      {activeReseller.referralCode}
                    </span>
                    <span className="text-xs text-slate-500 font-mono truncate max-w-[320px]">{referralUrl}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(activeReseller.referralCode);
                      addNotification('Copied', 'Dealer referral code copied!', 'success');
                    }}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Code
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(referralUrl);
                      addNotification('Copied', 'Dealer referral link copied!', 'success');
                    }}
                    className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Copy Link
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Get genuine Windows, Office & Antivirus keys at 5% extra discount using my Veera Computers dealer code ${activeReseller.referralCode}: ${referralUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Share on WhatsApp
                  </a>
                </div>
              </div>
            )}

            {/* Quick 4-Step How B2B Works Grid */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black text-slate-900">B2B System Kaise Kaam Karta Hai</h2>
                  <p className="text-xs text-slate-500 mt-0.5">4 simple steps me dealer pricing, cashback wallet aur GST ITC invoices paayein.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection('rates')}
                  className="text-xs font-extrabold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                >
                  Open Wholesale Rate Sheet <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {B2B_STEPS.map(item => {
                  const Icon = item.icon;
                  return (
                    <div key={item.step} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${item.tone}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-mono text-xs font-black text-slate-400">{item.step}</span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900">{item.title}</h3>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 2. WHOLESALE DEALER RATE SHEET */}
        {activeSection === 'rates' && (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-slate-900">B2B Wholesale Dealer Rate Sheet</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {dealerPct > 0
                    ? `Retail price vs B2B Dealer rate (auto ${dealerPct}% off ya better bulk slab). Quantity badha kar live margin check karein.`
                    : 'Retail price vs Bulk slab rates. Quantity badha kar live margin check karein.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search software..."
                    className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium outline-none focus:border-blue-500 focus:bg-white w-48"
                  />
                </div>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="All">All Categories</option>
                  {BRAND_CATEGORIES.map(c => (
                    <option key={c.slug} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleExportRateSheet}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export Excel
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Software / Category</th>
                    <th className="px-4 py-3 text-right">Retail Rate</th>
                    <th className="px-4 py-3 text-center">Qty</th>
                    <th className="px-4 py-3 text-right">B2B Rate / Unit</th>
                    <th className="px-4 py-3 text-right">Dealer Margin</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRates.map(prod => {
                    const qty = qtyMap[prod.id] || 1;
                    const { dealerUnit, source, savePct } = getDealerUnitPrice(prod, qty);
                    const marginPerUnit = Math.max(0, prod.price - dealerUnit);
                    return (
                      <tr key={prod.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3 min-w-[240px]">
                          <p className="font-bold text-slate-900 leading-snug">{prod.name}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{prod.brandCategory || 'Software'} • GST Inclusive</p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-500 line-through">
                          ₹{prod.price.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={qty}
                            onChange={(e) => {
                              const val = Math.max(1, Math.min(100, parseInt(e.target.value, 10) || 1));
                              setQtyMap(prev => ({ ...prev, [prod.id]: val }));
                            }}
                            className="w-16 px-2 py-1 rounded-lg border border-slate-300 text-center font-mono font-bold text-slate-900"
                          />
                        </td>
                        <td className="px-4 py-3 text-right font-mono">
                          <span className="font-black text-emerald-700 text-sm">₹{dealerUnit.toLocaleString('en-IN')}</span>
                          <span className="block text-[9px] text-slate-500">{source}</span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono">
                          <span className="font-bold text-blue-700">₹{marginPerUnit.toLocaleString('en-IN')}</span>
                          <span className="block text-[9px] text-emerald-600 font-bold">{savePct}% OFF</span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-black text-slate-900">
                          ₹{(dealerUnit * qty).toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => onAddToCart(prod, qty)}
                            className="px-3 py-1.5 bg-slate-900 hover:bg-blue-600 text-white text-[10px] font-extrabold rounded-lg uppercase tracking-wider cursor-pointer transition-colors whitespace-nowrap"
                          >
                            + Add
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredRates.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-400 italic">
                        No software matched your search/filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. B2B ORDERS (Screenshot-Matched My Orders & Order Information View) */}
        {activeSection === 'orders' && (
          <MyOrdersView
            orders={myOrders}
            user={user}
            addNotification={addNotification}
            title="My Orders"
            subtitle="Track B2B orders, download invoices, export Excel, and manage reorders."
            onDownloadInvoice={() => {
              if (onOpenMyOrders) {
                onOpenMyOrders();
              } else {
                setCurrentScreen('dashboard');
              }
              addNotification('Invoice Ready', 'My Orders se GST invoice print/download karein.', 'info');
            }}
            onBrowseStore={() => setActiveSection('rates')}
            onBuyAgain={(order) => {
              order.items.forEach((it) => {
                if (it.product) onAddToCart(it.product, it.quantity || 1);
              });
            }}
          />
        )}

        {/* 4. WALLET & CASHBACK LEDGER */}
        {activeSection === 'wallet' && (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-slate-900">Prepaid Wallet &amp; Cashback Ledger (Store Credit)</h2>
                <p className="text-xs text-slate-500 mt-0.5">Deposit par up to +4% cashback paayein aur wallet balance directly software orders par checkout me redeem karein (bank withdrawal nahi hai).</p>
              </div>
              <button
                type="button"
                onClick={() => (user ? onOpenAddMoney() : onOpenLogin())}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Prepaid Money
              </button>
            </div>
            {myTransactions.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-400">
                Abhi koi wallet transaction nahi hai.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {myTransactions.map(tx => {
                  const isCredit =
                    tx.type === 'commission' ||
                    tx.type === 'topup' ||
                    tx.type === 'cashback' ||
                    (tx.type === 'admin_adjustment' && tx.amount >= 0);
                  return (
                    <div key={tx.id} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isCredit ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                        }`}>
                          {isCredit ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{tx.description}</p>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                            {tx.type.toUpperCase()} • {new Date(tx.createdAt).toLocaleString()}
                            {tx.paymentRef ? ` • Ref/UTR: ${tx.paymentRef}` : ''}
                          </p>
                          {tx.payoutDetails && (
                            <p className="text-[10px] text-blue-700 font-mono mt-0.5">
                              {tx.payoutDetails.method === 'upi'
                                ? `UPI: ${tx.payoutDetails.upiId}`
                                : `Bank: ${tx.payoutDetails.bankName} • A/C: ${tx.payoutDetails.accountNo} • IFSC: ${tx.payoutDetails.ifscCode}`}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`text-sm font-black font-mono ${isCredit ? 'text-emerald-600' : 'text-red-600'}`}>
                          {isCredit ? '+' : '-'}₹{Math.abs(tx.amount).toLocaleString('en-IN')}
                        </p>
                        <span className={`inline-block text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                          tx.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : tx.status === 'pending'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 5. HOW B2B WORKS */}
        {activeSection === 'guide' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" /> B2B Dealer ke Fayde
              </h2>
              <ul className="space-y-3 text-xs text-slate-700">
                {dealerPct > 0 && (
                  <li className="flex items-start gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /><span><strong>Auto {dealerPct}% Dealer Discount:</strong> Verified B2B login par retail price se seedha {dealerPct}% kam rate ya bulk slab ka lowest rate automatically milta hai.</span></li>
                )}
                {prepaidPct > 0 && (
                  <li className="flex items-start gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /><span><strong>Extra {prepaidPct}% Prepaid Order Discount:</strong> Har prepaid online software order par checkout me extra <strong>{prepaidPct}% discount</strong> milta hai.</span></li>
                )}
                <li className="flex items-start gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /><span><strong>Prepaid Wallet + Cashback (Store Credit):</strong> {cashbackSummaryText}. Wallet balance sirf agle orders par checkout me redeem hota hai (non-withdrawable).</span></li>
                <li className="flex items-start gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /><span><strong>GST-Inclusive Rates &amp; ITC Invoice:</strong> Har order par GST portal-ready tax invoice milta hai jisse business buyers Input Tax Credit (ITC) claim kar sakte hain.</span></li>
                <li className="flex items-start gap-2.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /><span><strong>Instant Key Delivery &amp; Replacement Policy:</strong> Keys WhatsApp aur Email par turant aati hain. Key delivery ke baad cancellation/return nahi hota; invalid key hone par replacement ya refund milta hai.</span></li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" /> B2B vs Retail Comparison
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase font-extrabold">
                      <th className="py-2 text-left">Feature</th>
                      <th className="py-2 text-center">Retail Customer</th>
                      <th className="py-2 text-center text-emerald-700">B2B Dealer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ['Software Pricing', 'Standard / Unit Slab', dealerPct > 0 ? `${dealerPct}% Off or Best Bulk Slab` : 'Best Bulk Slab Rates'],
                      ['Prepaid Order Discount', prepaidPct > 0 ? `${prepaidPct}% Extra Prepaid Off` : '—', prepaidPct > 0 ? `${prepaidPct}% Extra Prepaid Off` : '—'],
                      ['Wallet Cashback (Store Credit)', '—', maxCashbackPct > 0 ? `Up to +${maxCashbackPct}% Extra Bonus` : '—'],
                      ['Wallet Redemption', 'At Checkout', 'At Checkout (No Bank Payout)'],
                      ['GST ITC Tax Invoice', 'GST Inclusive', 'ITC Invoice Included'],
                      ['Excel Rate Sheet Export', '—', 'Yes (One-Click)']
                    ].map(([feat, ret, b2b]) => (
                      <tr key={feat}>
                        <td className="py-2.5 font-bold text-slate-800">{feat}</td>
                        <td className="py-2.5 text-center text-slate-500">{ret}</td>
                        <td className="py-2.5 text-center font-bold text-emerald-700">{b2b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!activeReseller && (
                <button
                  type="button"
                  onClick={() => setCurrentScreen('b2b-signup')}
                  className="w-full py-2.5 bg-slate-900 hover:bg-blue-600 text-white font-extrabold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Apply for B2B Dealer Account →
                </button>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
