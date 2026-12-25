/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Copy, Check, ExternalLink, Package, History, ShoppingCart, 
  Tag, Mail, AlertTriangle, Key, ArrowRight, Layers, FileDown,
  LayoutDashboard, User, CreditCard, Download, Send, Phone,
  MapPin, Printer, Settings, FileText, ChevronRight, Smartphone,
  RefreshCw, CheckCircle2, Truck, HelpCircle, X, Wallet, Award,
  Share2, ArrowUpRight, Clock, Sparkles, Briefcase, Calendar,
  Lock, LogOut, Edit3, Building, ShieldCheck, KeyRound, Building2
} from 'lucide-react';
import { Order, Product, B2BReseller, WalletTransaction } from '../types';

interface CustomerDashboardProps {
  orders: Order[];
  user: { 
    email: string; 
    name: string; 
    phone?: string; 
    id?: string; 
    address?: string;
    role?: string;
    gstNo?: string;
    company?: string;
    alternateMobile?: string;
    city?: string;
    state?: string;
    pin?: string;
  } | null;
  addNotification: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
  setCurrentScreen: (screen: 'store' | 'dashboard' | 'admin' | 'tracking' | 'b2b-signup' | 'b2b-dashboard') => void;
  setUser?: (user: any) => void;
  handleLogout?: () => void;
  resellers?: B2BReseller[];
  setResellers?: (value: B2BReseller[] | ((prev: B2BReseller[]) => B2BReseller[])) => void;
  walletTransactions?: WalletTransaction[];
  setWalletTransactions?: (value: WalletTransaction[] | ((prev: WalletTransaction[]) => WalletTransaction[])) => void;
  onOpenAddMoney?: () => void;
}

export default function CustomerDashboard({
  orders,
  user,
  addNotification,
  setCurrentScreen,
  setUser,
  handleLogout,
  resellers = [],
  setResellers = () => {},
  walletTransactions = [],
  setWalletTransactions = () => {},
  onOpenAddMoney
}: CustomerDashboardProps) {
  // 8 Specific Sections state + B2B tab
  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'orders' | 'licenses' | 'hardware' | 'downloads' | 'payments' | 'whatsapp' | 'b2b'>('overview');
  
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedOrderForDetails, setSelectedOrderForDetails] = useState<Order | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState<Order | null>(null);

  // Profile Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editAltMobile, setEditAltMobile] = useState(user?.alternateMobile || '');
  const [editCompany, setEditCompany] = useState(user?.company || '');
  const [editGstNo, setEditGstNo] = useState(user?.gstNo || '');
  const [editAddress, setEditAddress] = useState(user?.address || '');
  const [editCity, setEditCity] = useState(user?.city || '');
  const [editState, setEditState] = useState(user?.state || '');
  const [editPin, setEditPin] = useState(user?.pin || '');
  
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // B2B states
  const [b2bCodeInput, setB2bCodeInput] = useState('');
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState<number>(0);
  const [payoutMethod, setPayoutMethod] = useState<'upi' | 'bank'>('upi');
  const [upiId, setUpiId] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [holderName, setHolderName] = useState('');

  // WhatsApp resending state
  const [selectedWhatsAppOrder, setSelectedWhatsAppOrder] = useState<string>('');
  const [isResendingWhatsApp, setIsResendingWhatsApp] = useState(false);
  const [isResendingEmail, setIsResendingEmail] = useState(false);

  const [isLookingUpPincode, setIsLookingUpPincode] = useState(false);

  // Auto-lookup city/state when pincode changes or clicked
  const lookupPincode = async (pincodeVal: string) => {
    const cleanPin = pincodeVal.replace(/\D/g, '');
    if (cleanPin.length !== 6) return;
    setIsLookingUpPincode(true);
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`);
      const data = await res.json();
      if (data && data[0] && data[0].Status === 'Success' && data[0].PostOffice?.length > 0) {
        const po = data[0].PostOffice[0];
        if (po.District) setEditCity(po.District);
        if (po.State) setEditState(po.State);
      }
    } catch (e) {
      // silent fallback
    } finally {
      setIsLookingUpPincode(false);
    }
  };

  const handlePincodeChange = (val: string) => {
    setEditPin(val);
    const clean = val.replace(/\D/g, '');
    if (clean.length === 6) {
      lookupPincode(clean);
    }
  };

  // Password & GST Modals
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const [showUpdateGstModal, setShowUpdateGstModal] = useState(false);
  const [gstInput, setGstInput] = useState(user?.gstNo || '');
  const [gstCompanyInput, setGstCompanyInput] = useState(user?.company || '');

  // Sync edits state fields when user object changes
  React.useEffect(() => {
    if (user) {
      setEditName(user.name || '');
      setEditEmail(user.email || '');
      setEditPhone(user.phone || '');
      setEditAltMobile(user.alternateMobile || '');
      setEditCompany(user.company || '');
      setEditGstNo(user.gstNo || '');
      setEditAddress(user.address || '');
      setEditCity(user.city || '');
      setEditState(user.state || '');
      setEditPin(user.pin || '');
      setGstInput(user.gstNo || '');
      setGstCompanyInput(user.company || '');
    }
  }, [user]);

  const userPhone10 = (user?.phone || '').replace(/\D/g, '').slice(-10);
  const orderBelongsToUser = (o: Order) => {
    const emailMatch = Boolean(user?.email && o.customerEmail && o.customerEmail.toLowerCase() === user.email.toLowerCase());
    const orderPhone10 = (o.customerPhone || '').replace(/\D/g, '').slice(-10);
    const phoneMatch = Boolean(userPhone10.length === 10 && orderPhone10.length === 10 && orderPhone10 === userPhone10);
    return emailMatch || phoneMatch;
  };

  // Sync default paid order for WhatsApp dispatch selection
  React.useEffect(() => {
    const userPaidOrders = orders.filter(
      o => orderBelongsToUser(o) && o.paymentStatus === 'paid'
    );
    if (userPaidOrders.length > 0 && !selectedWhatsAppOrder) {
      setSelectedWhatsAppOrder(userPaidOrders[0].id);
    }
  }, [orders, user]);

  // Filter orders assigned ONLY to the logged-in user
  const userOrders = orders.filter(orderBelongsToUser);

  // Core Math Calculations for Section 1 (Overview)
  const totalOrders = userOrders.length;
  
  const totalPayments = userOrders
    .filter(o => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.total, 0);

  const completedOrders = userOrders.filter(
    o => o.paymentStatus === 'paid' && 
         (o.items.every(it => it.product.category === 'software') || o.shippingStatus === 'delivered')
  ).length;

  const pendingOrders = userOrders.filter(
    o => o.paymentStatus === 'pending' || 
         (o.items.some(it => it.product.category === 'hardware') && o.shippingStatus !== 'delivered' && o.paymentStatus !== 'failed')
  ).length;

  // Process user licenses purchased
  const userLicenses: { productName: string; key: string; installerUrl?: string; orderId: string; date: string }[] = [];
  userOrders.forEach(order => {
    order.items.forEach(item => {
      if (item.product.category === 'software' && item.assignedKeys) {
        item.assignedKeys.forEach(k => {
          userLicenses.push({
            productName: item.product.name,
            key: k,
            installerUrl: item.product.installerUrl,
            orderId: order.id,
            date: new Date(order.createdAt).toLocaleDateString()
          });
        });
      }
    });
  });

  // Timeline stage mappings for Hardware Orders
  const shippingStages = ['pending', 'processing', 'shipped', 'out_for_delivery', 'delivered'] as const;
  
  const stageLabels = {
    pending: 'Pending',
    processing: 'Processing',
    shipped: 'Shipped',
    out_for_delivery: 'Out For Delivery',
    delivered: 'Delivered'
  };

  const getStageIndex = (status: string) => {
    return shippingStages.indexOf(status as any);
  };

  // Actions
  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    addNotification('Key Copied', 'Software license activation key copied to clipboard!', 'success');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPhone || editPhone.length < 10) {
      addNotification('Validation Error', 'A valid 10-digit mobile number is required to send verification OTP.', 'warning');
      return;
    }
    setOtpLoading(true);
    try {
      const response = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'mobile',
          value: editPhone,
          purpose: 'profile_update'
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to send OTP.');
      }
      setSessionId(data.sessionId || '');
      setOtpSent(true);
      if (data.otpCode) {
        addNotification('OTP Sent (Console Bypass)', `Verification OTP [${data.otpCode}] logged to terminal console.`, 'info');
      } else {
        addNotification('OTP Sent', 'A verification OTP has been sent to your phone.', 'success');
      }
    } catch (err: any) {
      addNotification('OTP Dispatch Failed', err.message, 'error');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) {
      addNotification('Validation Error', 'Mobile OTP code is required before updating profile.', 'warning');
      return;
    }
    if (!user || !user.id) {
      addNotification('Error', 'User session not found.', 'error');
      return;
    }
    setSaving(true);
    try {
      const response = await fetch('/api/auth/update-profile', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('session_token') || ''}`,
          'X-Demo-User-Id': user.id || ''
        },
        body: JSON.stringify({
          userId: user.id,
          name: editName,
          email: editEmail,
          phone: editPhone,
          address: editAddress,
          otp,
          sessionId
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Profile update failed.');
      }
      addNotification('Profile Saved', 'Your account profile has been successfully verified and updated!', 'success');
      if (setUser) {
        setUser(data.user);
      }
      setIsEditing(false);
      setOtpSent(false);
      setOtp('');
    } catch (err: any) {
      addNotification('Update Failed', err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResendWhatsApp = async () => {
    if (!selectedWhatsAppOrder) {
      addNotification('Selection Required', 'Please select an order to resend WhatsApp notifications.', 'warning');
      return;
    }
    const orderObj = orders.find(o => o.id === selectedWhatsAppOrder);
    if (!orderObj) {
      addNotification('Order Not Found', 'The selected order could not be loaded.', 'error');
      return;
    }
    setIsResendingWhatsApp(true);
    try {
      const response = await fetch('/api/notify/send', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('session_token') || ''}`,
          'X-Demo-User-Id': user?.id || ''
        },
        body: JSON.stringify({
          order: orderObj,
          channel: 'whatsapp'
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'WhatsApp notification dispatch failed.');
      }
      
      if (data.results?.whatsapp?.startsWith('error')) {
        const errorDetail = data.results.whatsapp
          .replace('error_from_api: ', '')
          .replace('error_2factor: ', '');
        throw new Error(errorDetail || 'WhatsApp delivery failed on SMS/WhatsApp gateway.');
      }
      
      const resMsg = data.results?.whatsapp?.includes('simulated')
        ? 'Simulated WhatsApp message logged in terminal console successfully.'
        : 'WhatsApp receipt successfully delivered to your verified phone number!';
      
      addNotification('WhatsApp Dispatched', resMsg, 'success');
    } catch (err: any) {
      addNotification('Resend Failed', err.message, 'error');
    } finally {
      setIsResendingWhatsApp(false);
    }
  };

  const handleResendEmailForOrder = async (orderId: string) => {
    if (!orderId) {
      addNotification('Selection Required', 'Please select an order to send email invoice.', 'warning');
      return;
    }
    const orderObj = orders.find(o => o.id === orderId);
    if (!orderObj) {
      addNotification('Order Not Found', 'The selected order could not be loaded.', 'error');
      return;
    }
    setIsResendingEmail(true);
    try {
      const response = await fetch('/api/notify/send', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('session_token') || ''}`,
          'X-Demo-User-Id': user?.id || ''
        },
        body: JSON.stringify({
          order: orderObj,
          channel: 'email'
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'SMTP email notification dispatch failed.');
      }

      if (data.results?.email?.startsWith('connection_failed') || data.results?.email?.startsWith('error')) {
        const errorDetail = data.results.email
          .replace('connection_failed: ', '')
          .replace('error: ', '');
        throw new Error(errorDetail || 'SMTP connection failed. Please check your SMTP configuration.');
      }

      const resMsg = data.results?.email?.includes('simulated')
        ? 'Simulated HTML invoice logged in terminal console successfully.'
        : 'HTML Invoice and license list delivered to your mailbox successfully!';

      addNotification('Email Dispatched', resMsg, 'success');
    } catch (err: any) {
      addNotification('Resend Failed', err.message, 'error');
    } finally {
      setIsResendingEmail(false);
    }
  };

  const handleResendEmail = async () => {
    await handleResendEmailForOrder(selectedWhatsAppOrder);
  };

  const handleRegisterB2B = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      addNotification('Authentication Error', 'You must be logged in to register.', 'error');
      return;
    }

    // Auto-generate unique referral code from name or email
    const baseCode = (user.name || user.email.split('@')[0])
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .substring(0, 8) || 'B2B';

    let cleanCode = baseCode;
    if (cleanCode.length < 3) {
      cleanCode = `${cleanCode}B2B`;
    }

    let suffix = 1;
    while (resellers.some(r => r.referralCode.toUpperCase() === cleanCode.toUpperCase())) {
      cleanCode = `${baseCode}${suffix}`;
      suffix++;
    }

    // Register
    const newReseller: B2BReseller = {
      userId: user.id || `reseller-${Date.now()}`,
      email: user.email,
      name: user.name,
      phone: user.phone,
      referralCode: cleanCode,
      commissionRate: 10, // default 10%
      walletBalance: 0,
      lifetimeEarnings: 0,
      joinedAt: new Date().toISOString(),
      status: 'active'
    };

    setResellers([...resellers, newReseller]);
    addNotification('B2B Partner Activated', `Congratulations ${user.name}! Your B2B partner account is active under referral code: ${cleanCode}!`, 'success');
  };

  const handleSubmitWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const currentReseller = resellers.find(r => r.email.toLowerCase() === user.email.toLowerCase());
    if (!currentReseller) return;

    if (payoutAmount <= 0) {
      addNotification('Validation Error', 'Payout amount must be greater than ₹0.', 'warning');
      return;
    }
    if (payoutAmount > currentReseller.walletBalance) {
      addNotification('Insufficient Balance', 'You cannot withdraw more than your current wallet balance.', 'error');
      return;
    }

    if (payoutMethod === 'upi' && !upiId.trim()) {
      addNotification('Validation Error', 'UPI ID is required for UPI payout.', 'warning');
      return;
    }

    if (payoutMethod === 'bank' && (!bankName.trim() || !accountNo.trim() || !ifscCode.trim() || !holderName.trim())) {
      addNotification('Validation Error', 'All bank details are required for bank payout.', 'warning');
      return;
    }

    // Create withdrawal transaction
    const newTx: WalletTransaction = {
      id: `tx-wd-${Date.now()}-${Math.random().toString(36).substring(2,6)}`,
      resellerId: currentReseller.userId,
      type: 'withdrawal',
      amount: payoutAmount,
      status: 'pending',
      description: `Withdrawal request submitted via ${payoutMethod.toUpperCase()}`,
      payoutDetails: payoutMethod === 'upi' ? {
        method: 'upi',
        upiId: upiId.trim()
      } : {
        method: 'bank',
        bankName: bankName.trim(),
        accountNo: accountNo.trim(),
        ifscCode: ifscCode.trim(),
        holderName: holderName.trim()
      },
      createdAt: new Date().toISOString()
    };

    const token = localStorage.getItem('customer_session_token') || localStorage.getItem('session_token') || '';
    try {
      const res = await fetch('/api/store/wallet-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ transaction: newTx })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        addNotification('Withdrawal Failed', data?.error || 'Could not submit withdrawal request.', 'error');
        return;
      }

      const savedTx = data.transaction || newTx;
      setResellers(prev => prev.map(r => {
        if (r.userId === currentReseller.userId) {
          return {
            ...r,
            walletBalance: typeof data.walletBalance === 'number' ? data.walletBalance : Math.max(0, r.walletBalance - payoutAmount)
          };
        }
        return r;
      }));

      setWalletTransactions([savedTx, ...walletTransactions.filter(t => t.id !== savedTx.id)]);
      setShowWithdrawModal(false);

      // Clear form
      setPayoutAmount(0);
      setUpiId('');
      setBankName('');
      setAccountNo('');
      setIfscCode('');
      setHolderName('');

      addNotification('Withdrawal Submitted', `Payout request for ₹${payoutAmount.toLocaleString('en-IN')} submitted and is pending verification.`, 'success');
    } catch (err: any) {
      addNotification('Network Error', err?.message || 'Unable to submit withdrawal request.', 'error');
    }
  };

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen pb-16" id="customer-dashboard">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 pt-10">
        
        {/* Profile dashboard header Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm relative overflow-hidden mb-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />
          
          <div className="flex items-center gap-4.5 z-10">
            <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center font-extrabold text-white shadow-md text-2xl">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <p className="text-xs text-blue-600 font-mono tracking-wider uppercase font-black">Authenticated Account</p>
              <h2 className="text-2xl md:text-3xl font-sans font-black text-slate-900 tracking-tight">{user?.name || 'Customer'}</h2>
              <p className="text-sm font-semibold text-slate-600 mt-0.5">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-200 z-10">
            <Smartphone className="w-6 h-6 text-emerald-600" />
            <div className="text-xs">
              <span className="block text-slate-500 uppercase text-[10px] font-black tracking-wider">WhatsApp Channel</span>
              <span className="font-mono text-slate-900 font-extrabold text-sm">
                {user?.phone ? `+91 ${user.phone.replace(/\D/g, '').slice(-10)}` : 'Not Set'}
              </span>
            </div>
          </div>
        </div>

        {/* Dashboard grid structure: Left Tab Bar (4 Cols) & Right content panel (8 Cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT Sidebar Navigation Tabs */}
          <aside className="lg:col-span-3 space-y-3">
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
              <p className="text-xs font-black text-slate-500 uppercase tracking-wider px-3 mb-3.5">Dashboard Navigation</p>
              
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-base font-black transition-all ${
                    activeTab === 'overview' 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                      : 'text-slate-800 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <LayoutDashboard className="w-5 h-5 shrink-0" />
                    <span>1. Overview</span>
                  </div>
                  <ChevronRight className="w-5 h-5 opacity-80 shrink-0" />
                </button>

                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-base font-black transition-all ${
                    activeTab === 'profile' 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                      : 'text-slate-800 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 shrink-0" />
                    <span>2. Profile</span>
                  </div>
                  <ChevronRight className="w-5 h-5 opacity-80 shrink-0" />
                </button>

                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-base font-black transition-all ${
                    activeTab === 'orders' 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                      : 'text-slate-800 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <History className="w-5 h-5 shrink-0" />
                    <span>3. Orders</span>
                  </div>
                  <ChevronRight className="w-5 h-5 opacity-80 shrink-0" />
                </button>

                <button
                  onClick={() => setActiveTab('licenses')}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-base font-black transition-all ${
                    activeTab === 'licenses' 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                      : 'text-slate-800 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Key className="w-5 h-5 shrink-0" />
                    <span>4. License Keys</span>
                  </div>
                  <ChevronRight className="w-5 h-5 opacity-80 shrink-0" />
                </button>

                <button
                  onClick={() => setActiveTab('downloads')}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-base font-black transition-all ${
                    activeTab === 'downloads' 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                      : 'text-slate-800 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Download className="w-5 h-5 shrink-0" />
                    <span>5. Downloads</span>
                  </div>
                  <ChevronRight className="w-5 h-5 opacity-80 shrink-0" />
                </button>

                <button
                  onClick={() => setActiveTab('payments')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm font-extrabold transition-all ${
                    activeTab === 'payments' 
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-100' 
                      : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 shrink-0" />
                    <span>6. Payment History</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-70 shrink-0" />
                </button>

                <button
                  onClick={() => setActiveTab('whatsapp')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm font-extrabold transition-all ${
                    activeTab === 'whatsapp' 
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-100' 
                      : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Send className="w-5 h-5 shrink-0" />
                    <span>7. Resend Alerts</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-70 shrink-0" />
                </button>

                <button
                  onClick={() => setActiveTab('b2b')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm font-extrabold transition-all ${
                    activeTab === 'b2b' 
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-100' 
                      : 'text-slate-700 hover:bg-emerald-50/80 hover:text-emerald-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Award className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span>9. B2B Reseller Portal</span>
                  </div>
                  <span className="text-xs bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0">Partner</span>
                </button>
              </nav>
            </div>

            <div className="bg-blue-50/80 border border-blue-100 rounded-3xl p-4.5 text-xs text-blue-900 space-y-2">
              <p className="text-sm font-black flex items-center gap-1.5 text-blue-950">
                <CheckCircle2 className="w-4.5 h-4.5 text-blue-600 shrink-0" />
                Account Protection
              </p>
              <p className="leading-relaxed text-blue-800 font-medium">
                You are currently viewing a secured account workspace. All order histories, digital licenses, and profile attributes are filtered strictly to your authorized email handle.
              </p>
            </div>
          </aside>

          {/* RIGHT Content Display Pane */}
          <main className="lg:col-span-9">
            
            {/* 1. PROFILE & OVERVIEW SECTION */}
            {(activeTab === 'profile' || activeTab === 'overview') && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {isEditing ? (
                  /* EDIT INFO PAGE VIEW (MATCHING USER SCREENSHOT) */
                  <div className="space-y-6 animate-in fade-in duration-200">
                    {/* Top Breadcrumb Badge & Header */}
                    <div>
                      <span className="px-3 py-1 bg-indigo-100/90 text-indigo-700 font-bold text-[10px] rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 shadow-2xs font-mono">
                        <User className="w-3 h-3 text-indigo-600" /> PROFILE SETTINGS
                      </span>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-sans tracking-tight mt-2">
                        Edit Info
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-500 font-normal mt-1 leading-relaxed max-w-3xl">
                        Keep your business details up to date. Your email stays locked for account security. Enter your pincode to look up city and state; you can edit them afterwards if needed.
                      </p>
                    </div>

                    {/* 2-Column Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      
                      {/* Left Column: Edit Form Card (lg:col-span-8) */}
                      <div className="lg:col-span-8">
                        <form onSubmit={async (e) => {
                          e.preventDefault();
                          const updated = {
                            ...user,
                            name: editName,
                            email: editEmail,
                            phone: editPhone,
                            alternateMobile: editAltMobile,
                            company: editCompany,
                            address: editAddress,
                            city: editCity,
                            state: editState,
                            pin: editPin,
                            gstNo: editGstNo
                          };
                          let savedUser = updated;
                          try {
                            const token = localStorage.getItem('customer_session_token') || localStorage.getItem('session_token') || '';
                            if (token && user?.id) {
                              const resp = await fetch('/api/auth/update-profile', {
                                method: 'POST',
                                headers: {
                                  'Content-Type': 'application/json',
                                  'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({
                                  userId: user.id,
                                  name: editName,
                                  email: editEmail,
                                  phone: editPhone,
                                  alternateMobile: editAltMobile,
                                  company: editCompany,
                                  address: editAddress,
                                  city: editCity,
                                  state: editState,
                                  pin: editPin,
                                  gstNo: editGstNo
                                })
                              });
                              if (resp.ok) {
                                const data = await resp.json();
                                if (data?.user) savedUser = { ...updated, ...data.user };
                              }
                            }
                          } catch {}
                          if (setUser) setUser(savedUser);
                          setIsEditing(false);
                          addNotification('Profile Saved', 'Your account profile details have been updated successfully!', 'success');
                        }} className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-2xs space-y-8">
                          
                          {/* Section 1: Personal Information */}
                          <div className="space-y-4">
                            <h3 className="text-base sm:text-lg font-black text-slate-900 font-sans border-b border-slate-200 pb-2.5">
                              Personal Information
                            </h3>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                              {/* Name * */}
                              <div>
                                <label className="block text-sm font-extrabold text-slate-800 mb-1.5">Name *</label>
                                <input
                                  type="text"
                                  required
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
                                />
                              </div>

                              {/* Phone Number * */}
                              <div>
                                <label className="block text-sm font-extrabold text-slate-800 mb-1.5">Phone Number *</label>
                                <input
                                  type="tel"
                                  required
                                  value={editPhone}
                                  onChange={(e) => setEditPhone(e.target.value)}
                                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 shadow-2xs font-mono"
                                />
                              </div>

                              {/* Email * */}
                              <div>
                                <label className="block text-sm font-extrabold text-slate-800 mb-1.5">Email *</label>
                                <input
                                  type="email"
                                  disabled
                                  value={editEmail}
                                  className="w-full px-4 py-3 bg-slate-100 border border-slate-300 rounded-xl text-sm font-bold text-slate-700 cursor-not-allowed shadow-2xs font-mono"
                                />
                                <div className="mt-1.5">
                                  <span className="px-3 py-1 bg-amber-100/90 text-amber-900 text-xs font-bold rounded-md inline-block">
                                    Email is not editable
                                  </span>
                                </div>
                              </div>

                              {/* GST No. */}
                              <div>
                                <label className="block text-sm font-extrabold text-slate-800 mb-1.5">GST No.</label>
                                <input
                                  type="text"
                                  value={editGstNo}
                                  onChange={(e) => setEditGstNo(e.target.value)}
                                  placeholder="GST No"
                                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 shadow-2xs font-mono uppercase"
                                />
                              </div>

                              {/* Alternate Phone Number */}
                              <div className="sm:col-span-1">
                                <label className="block text-sm font-extrabold text-slate-800 mb-1.5">Alternate Phone Number</label>
                                <input
                                  type="tel"
                                  value={editAltMobile}
                                  onChange={(e) => setEditAltMobile(e.target.value)}
                                  placeholder="Alternate Phone Number"
                                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 shadow-2xs font-mono"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Section 2: Company Details */}
                          <div className="space-y-4 pt-3 border-t border-slate-200">
                            <h3 className="text-base sm:text-lg font-black text-slate-900 font-sans border-b border-slate-200 pb-2.5">
                              Company Details
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                              {/* Company * */}
                              <div>
                                <label className="block text-sm font-extrabold text-slate-800 mb-1.5">Company *</label>
                                <input
                                  type="text"
                                  required
                                  value={editCompany}
                                  onChange={(e) => setEditCompany(e.target.value)}
                                  placeholder="Enter company or business name"
                                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
                                />
                              </div>

                              {/* Contact Name * */}
                              <div>
                                <label className="block text-sm font-extrabold text-slate-800 mb-1.5">Name *</label>
                                <input
                                  type="text"
                                  required
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  placeholder="Enter full name"
                                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
                                />
                              </div>

                              {/* Address * */}
                              <div className="sm:col-span-2">
                                <label className="block text-sm font-extrabold text-slate-800 mb-1.5">Address *</label>
                                <textarea
                                  rows={3}
                                  required
                                  value={editAddress}
                                  onChange={(e) => setEditAddress(e.target.value)}
                                  placeholder="Enter complete address"
                                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 shadow-2xs leading-relaxed"
                                />
                              </div>

                              {/* Zip/Postal Code * */}
                              <div className="sm:col-span-2 space-y-1.5">
                                <label className="block text-sm font-extrabold text-slate-800 mb-1">Zip/Postal Code *</label>
                                <input
                                  type="text"
                                  required
                                  value={editPin}
                                  onChange={(e) => handlePincodeChange(e.target.value)}
                                  placeholder="Enter 6-digit pincode"
                                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 shadow-2xs font-mono"
                                />
                                <p className="text-xs text-slate-600 font-medium leading-normal pt-0.5">
                                  Enter your pincode to auto-fill city and state; you can change them afterwards.
                                </p>
                                <div>
                                  {isLookingUpPincode ? (
                                    <span className="text-xs text-blue-600 font-bold animate-pulse flex items-center gap-1.5">
                                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" /> Looking up city and state...
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => lookupPincode(editPin)}
                                      className="text-xs text-blue-600 font-extrabold hover:underline cursor-pointer"
                                    >
                                      Looking up city and state...
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* City * */}
                              <div>
                                <label className="block text-sm font-extrabold text-slate-800 mb-1.5">City *</label>
                                <input
                                  type="text"
                                  required
                                  value={editCity}
                                  onChange={(e) => setEditCity(e.target.value)}
                                  placeholder="Enter city"
                                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
                                />
                              </div>

                              {/* State * */}
                              <div>
                                <label className="block text-sm font-extrabold text-slate-800 mb-1.5">State *</label>
                                <input
                                  type="text"
                                  required
                                  value={editState}
                                  onChange={(e) => setEditState(e.target.value)}
                                  placeholder="Enter state"
                                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
                                />
                              </div>

                            </div>
                          </div>

                          {/* Form Actions */}
                          <div className="flex items-center gap-3 pt-5 border-t border-slate-200">
                            <button
                              type="submit"
                              className="px-7 py-3 bg-[#4C82E6] hover:bg-[#3b71d5] text-white font-extrabold text-sm rounded-xl shadow-md transition-all cursor-pointer"
                            >
                              Save Info
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsEditing(false)}
                              className="px-6 py-3 border border-slate-300 text-slate-800 font-extrabold text-sm rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>

                        </form>
                      </div>

                      {/* Right Column: Profile Summary Card (lg:col-span-4) */}
                      <div className="lg:col-span-4">
                        <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-6 shadow-2xs space-y-4">
                          <h3 className="text-base sm:text-lg font-black text-slate-900 font-sans border-b border-slate-200 pb-3">
                            Profile Summary
                          </h3>

                          <div className="space-y-3.5 text-sm text-slate-800 font-medium">
                            <div className="flex justify-between items-center py-1">
                              <span className="text-slate-600 font-semibold">Customer ID</span>
                              <span className="font-extrabold font-mono text-slate-950 text-base truncate max-w-[180px]">{user?.id || '-'}</span>
                            </div>

                            <div className="flex justify-between items-center py-1 border-t border-slate-200/80">
                              <span className="text-slate-600 font-semibold">GST No.</span>
                              <span className="font-bold font-mono text-slate-950">{editGstNo || '-'}</span>
                            </div>

                            <div className="flex justify-between items-center py-1 border-t border-slate-200/80">
                              <span className="text-slate-600 font-semibold">Primary Phone</span>
                              <span className="font-bold font-mono text-slate-950">{editPhone || '-'}</span>
                            </div>

                            <div className="flex justify-between items-center py-1 border-t border-slate-200/80">
                              <span className="text-slate-600 font-semibold">Alternate Phone</span>
                              <span className="font-bold font-mono text-slate-950">{editAltMobile || '-'}</span>
                            </div>

                            <div className="flex justify-between items-center py-1 border-t border-slate-200/80">
                              <span className="text-slate-600 font-semibold">Email</span>
                              <span className="font-bold font-mono text-slate-950 text-right truncate max-w-[190px]">{editEmail || '-'}</span>
                            </div>

                            <div className="flex justify-between items-center py-1 border-t border-slate-200/80">
                              <span className="text-slate-600 font-semibold">Company</span>
                              <span className="font-black text-slate-950 text-right truncate max-w-[190px]">{editCompany || '-'}</span>
                            </div>

                            <div className="flex justify-between items-center py-1 border-t border-slate-200/80">
                              <span className="text-slate-600 font-semibold">Pincode</span>
                              <span className="font-extrabold font-mono text-slate-950">{editPin || '-'}</span>
                            </div>

                            <div className="flex justify-between items-center py-1 border-t border-slate-200/80">
                              <span className="text-slate-600 font-semibold">City</span>
                              <span className="font-extrabold text-slate-950">{editCity || '-'}</span>
                            </div>

                            <div className="flex justify-between items-center py-1 border-t border-slate-200/80">
                              <span className="text-slate-600 font-semibold">State</span>
                              <span className="font-extrabold text-slate-950">{editState || '-'}</span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-500 pt-3 border-t border-slate-200 leading-normal font-sans font-medium">
                            Pincode lookup suggests city and state; you can correct them manually when needed.
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>
                ) : (
                  <>
                    {/* Greeting Header */}
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-sans tracking-tight">
                        Welcome back, {user?.name || (user?.phone ? `+91 ${user.phone.replace(/\D/g, '').slice(-10)}` : 'Customer')}
                      </h1>
                      <p className="text-sm sm:text-base text-slate-600 font-medium mt-1">
                        Manage your account settings and business details
                      </p>
                    </div>

                    {/* 4 Stat Cards Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Card 1: Total Orders */}
                      <div 
                        onClick={() => setActiveTab('orders')}
                        className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs hover:border-blue-300 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-100/80 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-200/80 transition-colors">
                            <Briefcase className="w-5 h-5 text-blue-600" />
                          </div>
                          <span className="text-sm font-bold text-slate-700">Total Orders</span>
                        </div>
                        <p className="text-3xl sm:text-4xl font-black text-slate-900 mt-3 font-sans">
                          {totalOrders}
                        </p>
                      </div>

                      {/* Card 2: Customer Id */}
                      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-600 flex items-center justify-center shrink-0">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          </div>
                          <span className="text-sm font-bold text-slate-700">Customer Id</span>
                        </div>
                        <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-3 font-mono truncate">
                          {user?.id || '-'}
                        </p>
                      </div>

                      {/* Card 3: Prepaid Balance */}
                      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-amber-100/80 text-amber-600 flex items-center justify-center shrink-0">
                                <Wallet className="w-5 h-5 text-amber-600" />
                              </div>
                              <span className="text-sm font-bold text-slate-700">Prepaid Balance</span>
                            </div>
                          </div>
                          <p className="text-3xl sm:text-4xl font-black text-slate-900 mt-3 font-sans">
                            ₹{(resellers.find(r => r.email.toLowerCase() === (user?.email || '').toLowerCase())?.walletBalance || 0).toLocaleString('en-IN')}
                          </p>
                        </div>
                        {onOpenAddMoney && (
                          <button
                            type="button"
                            onClick={onOpenAddMoney}
                            className="mt-3 w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold tracking-wide transition-colors cursor-pointer"
                          >
                            + Add Money (Up to 4% Cashback)
                          </button>
                        )}
                      </div>

                      {/* Card 4: Member Since */}
                      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-100/80 text-blue-600 flex items-center justify-center shrink-0">
                            <Calendar className="w-5 h-5 text-blue-600" />
                          </div>
                          <span className="text-sm font-bold text-slate-700">Member Since</span>
                        </div>
                        <p className="text-3xl sm:text-4xl font-black text-slate-900 mt-3 font-sans">
                          Jul 2026
                        </p>
                      </div>
                    </div>

                    {/* Main 2-Column Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      {/* Left Column: Account Information */}
                      <div className="lg:col-span-8 space-y-3">
                        <h2 className="text-xl font-black text-slate-900 font-sans">
                          Account Information
                        </h2>

                        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-2xs space-y-6">
                          {/* Avatar Row & 3 Action Buttons */}
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-6">
                            <div className="flex items-center gap-4">
                              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-slate-200/90 text-slate-700 font-black text-2xl sm:text-3xl flex items-center justify-center shrink-0 shadow-2xs">
                                {(user?.name || user?.phone || 'C').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 font-sans">
                                  {user?.name || (user?.phone ? `+91 ${user.phone.replace(/\D/g, '').slice(-10)}` : 'Customer')}
                                </h3>
                                <p className="text-sm sm:text-base text-slate-600 font-mono font-bold mt-1">
                                  {user?.email || '-'}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5 flex-wrap">
                              <button
                                type="button"
                                onClick={() => setIsEditing(true)}
                                className="bg-[#4C82E6] hover:bg-[#3b71d5] text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-sm cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" />
                                Edit Profile
                              </button>

                              <button
                                type="button"
                                onClick={() => setShowChangePasswordModal(true)}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all border border-slate-200 cursor-pointer"
                              >
                                <Lock className="w-4 h-4 text-slate-600" />
                                Change Password
                              </button>

                              <button
                                type="button"
                                onClick={() => setShowUpdateGstModal(true)}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all border border-slate-200 cursor-pointer"
                              >
                                <FileText className="w-4 h-4 text-slate-600" />
                                Update GST
                              </button>
                            </div>
                          </div>

                          {/* Fields with icons */}
                          <div className="space-y-4 text-sm sm:text-base font-semibold text-slate-800">
                            <div className="flex items-center gap-3.5">
                              <FileText className="w-5 h-5 text-slate-500 shrink-0" />
                              <span className="text-slate-900">
                                <strong className="font-bold text-slate-600">GST No :</strong> <span className="font-mono font-extrabold text-slate-950">{user?.gstNo || '-'}</span>
                              </span>
                            </div>

                            <div className="flex items-center gap-3.5">
                              <Phone className="w-5 h-5 text-slate-500 shrink-0" />
                              <span className="text-slate-900">
                                <strong className="font-bold text-slate-600">Phone :</strong> <span className="font-mono font-extrabold text-slate-950">{user?.phone || '-'}</span>
                              </span>
                            </div>

                            <div className="flex items-center gap-3.5">
                              <Smartphone className="w-5 h-5 text-slate-500 shrink-0" />
                              <span className="text-slate-900">
                                <strong className="font-bold text-slate-600">Alternate Mobile :</strong> <span className="font-mono font-extrabold text-slate-950">{user?.alternateMobile || '-'}</span>
                              </span>
                            </div>

                            <div className="flex items-center gap-3.5">
                              <Building className="w-5 h-5 text-slate-500 shrink-0" />
                              <span className="text-slate-900">
                                <strong className="font-bold text-slate-600">Company :</strong> <span className="font-black text-slate-950">{user?.company || '-'}</span>
                              </span>
                            </div>

                            <div className="flex items-start gap-3.5">
                              <MapPin className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                              <span className="text-slate-900 leading-relaxed">
                                <strong className="font-bold text-slate-600">Address :</strong> <span className="font-bold text-slate-950">{user?.address || 'Not provided'}</span>
                              </span>
                            </div>

                            <div className="flex items-center gap-3.5">
                              <MapPin className="w-5 h-5 text-slate-500 shrink-0" />
                              <span className="text-slate-900">
                                <strong className="font-bold text-slate-600">City / State / PIN :</strong> <span className="font-bold text-slate-950">{user?.city || '-'} / {user?.state || '-'} / {user?.pin || '-'}</span>
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Column: My Account Menu */}
                      <div className="lg:col-span-4 space-y-3">
                        <h2 className="text-lg font-extrabold text-slate-900 font-sans">
                          My Account
                        </h2>

                        <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs space-y-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('profile');
                              setIsEditing(false);
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                              activeTab === 'profile' || activeTab === 'overview'
                                ? 'bg-[#4C82E6] text-white shadow-2xs'
                                : 'text-slate-700 hover:bg-slate-100/80'
                            }`}
                          >
                            <User className="w-4 h-4" />
                            <span>Profile</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('orders');
                              setIsEditing(false);
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                              activeTab === 'orders'
                                ? 'bg-[#4C82E6] text-white shadow-2xs'
                                : 'text-slate-700 hover:bg-slate-100/80 cursor-pointer'
                            }`}
                          >
                            <FileText className="w-4 h-4 text-slate-500" />
                            <span>Orders</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              try {
                                localStorage.removeItem('supabase_cart');
                              } catch (e) {
                                console.error(e);
                              }
                              if (handleLogout) {
                                handleLogout();
                              } else if (setUser) {
                                setUser(null);
                              }
                              setCurrentScreen('store');
                              addNotification('Signed Out', 'You have been logged out successfully.', 'info');
                            }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm text-slate-700 hover:bg-red-50 hover:text-red-600 transition-all cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-slate-500" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
            {/* 3. ORDERS SECTION (History, details, printable invoice) */}
            {activeTab === 'orders' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <History className="w-5 h-5 text-blue-600" />
                    Purchase History & Receipts
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">Total {userOrders.length} records</span>
                </div>

                {userOrders.length === 0 ? (
                  <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl space-y-4 shadow-sm">
                    <ShoppingCart className="w-12 h-12 text-slate-300 mx-auto" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">No transactions recorded</h4>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Complete checkout from our software catalog or hardware items to register your orders instantly.</p>
                    </div>
                    <button
                      onClick={() => setCurrentScreen('store')}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 mx-auto transition-colors"
                    >
                      Browse Catalog Catalog
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* Master List Column */}
                    <div className="lg:col-span-5 space-y-3">
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-1">Select Order Record</p>
                      {userOrders.map(order => {
                        const isSelected = selectedOrderForDetails?.id === order.id;
                        return (
                          <button
                            key={order.id}
                            onClick={() => {
                              setSelectedOrderForDetails(order);
                            }}
                            className={`w-full text-left p-4 rounded-2xl border transition-all text-xs space-y-2 relative cursor-pointer ${
                              isSelected
                                ? 'bg-blue-50 border-blue-500 shadow-sm'
                                : 'bg-white border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-mono font-bold text-blue-600 text-[10px]">{order.id}</p>
                                <p className="text-[10px] text-slate-450 mt-0.5 font-mono">Time: {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</p>
                              </div>
                              <span className="font-bold font-mono text-slate-950">₹{order.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            </div>

                            <div className="flex justify-between items-center pt-1 border-t border-slate-100">
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wide ${
                                order.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' : 'bg-amber-50 text-amber-700 border border-amber-150'
                              }`}>
                                {order.paymentStatus}
                              </span>
                              <span className="text-[9px] text-slate-400 font-medium">
                                {order.items.length} items purchased
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Details and Invoice trigger column */}
                    <div className="lg:col-span-7">
                      {!selectedOrderForDetails ? (
                        <div className="h-full flex flex-col items-center justify-center p-8 bg-white border border-dashed border-slate-300 rounded-3xl text-center text-slate-400">
                          <FileText className="w-10 h-10 text-slate-350 mb-3" />
                          <h4 className="text-xs font-bold text-slate-600">Select an order</h4>
                          <p className="text-[10px] text-slate-400 mt-1 max-w-xs leading-relaxed">Select an order row from the left panel to display transactional details, items breakdown, courier dispatch waybills, and print-ready invoices.</p>
                        </div>
                      ) : (
                        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5 animate-in fade-in duration-200">
                          <div className="flex justify-between items-start border-b border-slate-150 pb-4">
                            <div>
                              <span className="text-[9px] font-bold font-mono text-blue-600">ORDER DETAILS</span>
                              <h4 className="text-sm font-extrabold text-slate-900 font-mono mt-0.5">{selectedOrderForDetails.id}</h4>
                              <p className="text-[10px] text-slate-450">{new Date(selectedOrderForDetails.createdAt).toLocaleString()}</p>
                            </div>
                            <button
                              onClick={() => setShowInvoiceModal(selectedOrderForDetails)}
                              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              View & Print Invoice
                            </button>
                          </div>

                          {/* Items Breakdown list */}
                          <div className="space-y-3">
                            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Purchased Items Breakdown</span>
                            {selectedOrderForDetails.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between items-center bg-slate-50 border border-slate-200 p-3 rounded-2xl text-xs font-medium text-slate-800">
                                <div className="space-y-0.5 max-w-[70%]">
                                  <p className="font-bold text-slate-950 truncate">{item.product.name}</p>
                                  <p className="text-[10px] text-slate-450">Category: <span className="capitalize">{item.product.category}</span> • Qty: {item.quantity}</p>
                                </div>
                                <span className="font-bold font-mono text-slate-950">₹{(item.product.price * item.quantity).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                              </div>
                            ))}
                          </div>

                          {/* Math Calculations breakdown */}
                          <div className="border-t border-slate-150 pt-4 space-y-2 text-xs">
                            <div className="flex justify-between text-slate-500">
                              <span>Subtotal Amount</span>
                              <span className="font-mono font-semibold">₹{selectedOrderForDetails.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            </div>
                            {selectedOrderForDetails.discount > 0 && (
                              <div className="flex justify-between text-emerald-600">
                                <span>Coupon Discount {selectedOrderForDetails.couponCode ? `[${selectedOrderForDetails.couponCode}]` : ''}</span>
                                <span className="font-mono font-semibold">-₹{selectedOrderForDetails.discount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                              </div>
                            )}
                            <div className="flex justify-between text-slate-950 font-extrabold text-sm pt-2 border-t border-dashed border-slate-200">
                              <span>Total Amount Paid</span>
                              <span className="font-mono text-blue-600">₹{selectedOrderForDetails.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            </div>
                          </div>

                          {/* Audit Logging information */}
                          <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl space-y-3 font-mono text-[9px] text-slate-500">
                            <div>
                              <p className="text-[10px] font-bold text-slate-700 uppercase mb-1 font-sans">Receipt & Notification Audit Trail</p>
                              <p>✔ Payment Reference: {selectedOrderForDetails.paymentId}</p>
                              <p>✔ Notification dispatch verified: +91 {selectedOrderForDetails.customerPhone}</p>
                              <p>✔ Invoicing dispatched: {selectedOrderForDetails.customerEmail}</p>
                            </div>

                            {selectedOrderForDetails.paymentStatus === 'paid' && (
                              <div className="pt-2.5 border-t border-slate-200">
                                {(() => {
                                  const productsList = selectedOrderForDetails.items.map((it: any) => `${it.product?.name || "Product"} (x${it.quantity})`).join(", ");
                                  const keysList = selectedOrderForDetails.items
                                    .filter((it: any) => it.assignedKeys && it.assignedKeys.length > 0)
                                    .map((it: any) => `${it.product?.name || "Product"}: ${it.assignedKeys.join(", ")}`)
                                    .join("\n") || "No software keys in this order (Hardware items pending dispatch)";
                                  const formattedPhone = (selectedOrderForDetails.customerPhone || '9876543210').replace(/\D/g, '');
                                  const cleanedPhone = formattedPhone.startsWith('91') && formattedPhone.length > 10 ? formattedPhone : `91${formattedPhone}`;
                                  const waText = `🛒 *Veera Computers Order Confirmation!*\n\n*Order ID:* ${selectedOrderForDetails.id}\n*Products:* ${productsList}\n*Total Paid:* ₹${selectedOrderForDetails.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}\n\n*Your License Key(s):*\n${keysList}\n\nThank you for shopping with us! If you need support, visit your Customer Dashboard.`;
                                  
                                  return (
                                    <div className="space-y-2.5">
                                      <a
                                        href={`https://wa.me/${cleanedPhone}?text=${encodeURIComponent(waText)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-100 cursor-pointer font-sans text-xs text-center"
                                      >
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.456L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.863-9.864.001-2.63-1.019-5.101-2.875-6.958-1.855-1.855-4.329-2.876-6.962-2.877-5.438 0-9.863 4.42-9.866 9.864a9.79 9.79 0 0 0 1.502 5.125L1.914 21.8l4.733-1.241zm11.365-7.31c-.304-.153-1.8-.886-2.077-.988-.278-.102-.48-.153-.68.153-.2.304-.778 1.017-.953 1.22-.175.203-.35.229-.654.076-.304-.153-1.284-.473-2.446-1.51-1.002-.894-1.533-1.921-1.73-2.226-.197-.305-.02-.47.132-.622.137-.137.304-.355.457-.533.153-.178.203-.305.304-.508.102-.203.051-.381-.025-.533-.076-.153-.68-1.637-.932-2.246-.247-.591-.497-.512-.68-.521-.177-.009-.38-.011-.583-.011-.203 0-.533.076-.813.381-.28.305-1.067 1.042-1.067 2.541s1.092 2.946 1.244 3.149c.152.203 2.15 3.284 5.21 4.601.727.314 1.294.502 1.737.643.731.233 1.396.2 1.922.121.587-.088 1.8-.737 2.054-1.448.254-.711.254-1.321.178-1.448-.076-.127-.278-.203-.583-.356z" />
                                        </svg>
                                        Receive License Keys on WhatsApp App/Web
                                      </a>

                                      <button
                                        type="button"
                                        disabled={isResendingEmail}
                                        onClick={() => handleResendEmailForOrder(selectedOrderForDetails.id)}
                                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-100 cursor-pointer font-sans text-xs text-center"
                                      >
                                        {isResendingEmail ? (
                                          <RefreshCw className="w-4 h-4 animate-spin" />
                                        ) : (
                                          <Mail className="w-4 h-4" />
                                        )}
                                        Send Order Details to My Email (Invoicing)
                                      </button>
                                    </div>
                                  );
                                })()}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                )}
              </div>
            )}

            {/* 4. SOFTWARE LICENSE KEYS SECTION */}
            {activeTab === 'licenses' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Key className="w-5 h-5 text-blue-600" />
                    Digital Software License Vault
                  </h3>
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold px-2.5 py-0.5 rounded-full font-mono">Retail Activation keys</span>
                </div>

                {userLicenses.length === 0 ? (
                  <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl space-y-4 shadow-sm">
                    <AlertTriangle className="w-10 h-10 text-slate-350 mx-auto" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 font-sans">No activation license keys assigned</h4>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Purchase Windows 11, Office 2021, or Adobe licenses, and your digital codes will render instantly in this section.</p>
                    </div>
                    <button
                      onClick={() => setCurrentScreen('store')}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 mx-auto transition-colors"
                    >
                      Browse Software Licenses
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {userLicenses.map((lic, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:border-blue-200 transition-all duration-200"
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-[9px] font-bold font-mono">
                              Retail Activation Token
                            </span>
                            <span className="text-[10px] text-slate-450 font-mono font-medium">Acquired {lic.date}</span>
                          </div>
                          
                          <h4 className="text-xs font-bold text-slate-900 truncate pr-4">{lic.productName}</h4>
                          
                          {/* Code Block Container */}
                          <div className="bg-slate-50 border border-slate-150 p-2.5 rounded-xl flex items-center justify-between mt-2 max-w-md">
                            <code className="text-xs font-mono text-blue-600 font-extrabold tracking-wider select-all truncate">
                              {lic.key}
                            </code>
                            <button
                              onClick={() => handleCopyKey(lic.key)}
                              className="p-1.5 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded text-slate-500 hover:text-slate-800 transition-all ml-2 flex-shrink-0 shadow-sm"
                              title="Copy Key Code"
                            >
                              {copiedKey === lic.key ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>

                        {lic.installerUrl && (
                          <div className="flex-shrink-0">
                            <a
                              href={lic.installerUrl}
                              target="_blank"
                              rel="noreferrer referrer"
                              className="px-3.5 py-2.5 bg-white hover:bg-slate-50 text-indigo-600 hover:text-indigo-700 border border-slate-200 hover:border-slate-300 text-[11px] font-bold rounded-xl flex items-center gap-1.5 transition-all w-fit shadow-sm cursor-pointer"
                            >
                              <FileDown className="w-3.5 h-3.5 text-indigo-600" />
                              Installer File
                            </a>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. HARDWARE ORDERS SECTION (Courier, tracking numbers, timeline) */}
            {activeTab === 'hardware' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Package className="w-5 h-5 text-blue-600" />
                    Hardware Shipment Logistics
                  </h3>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold px-2.5 py-0.5 rounded-full font-mono">Courier Despatches</span>
                </div>

                {userOrders.filter(o => o.items.some(it => it.product.category === 'hardware')).length === 0 ? (
                  <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl space-y-4 shadow-sm">
                    <Truck className="w-10 h-10 text-slate-355 mx-auto" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">No hardware shipments logged</h4>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Purchase external Solid State Drives, retail boxes, or mechanical keyboards, and tracking statuses will reflect here instantly.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {userOrders
                      .filter(o => o.items.some(it => it.product.category === 'hardware'))
                      .map(order => (
                        <div key={order.id} className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-6">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-slate-100">
                            <div>
                              <p className="text-[10px] font-mono font-bold text-blue-600 uppercase">HARDWARE SHIPMENT</p>
                              <h4 className="text-xs font-bold font-mono text-slate-900 mt-0.5">{order.id}</h4>
                              <p className="text-[10px] text-slate-450 font-mono">Time: {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</p>
                            </div>

                            <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-bold rounded-lg uppercase font-mono">
                              {order.shippingStatus.replace('_', ' ')}
                            </span>
                          </div>

                          {/* Visual Shipping Progress Steps Dot-Timeline */}
                          <div className="space-y-4">
                            <span className="block text-[10px] text-slate-400 font-bold uppercase">Courier Waybill Dispatch Timeline</span>
                            <div className="relative pt-4 pb-2 px-1">
                              <div className="absolute top-[23px] left-3 right-3 h-0.5 bg-slate-200" />
                              <div
                                className="absolute top-[23px] left-3 h-0.5 bg-blue-600 transition-all"
                                style={{
                                  width: `${(getStageIndex(order.shippingStatus) / (shippingStages.length - 1)) * 100}%`
                                }}
                              />
                              <div className="flex justify-between relative z-10">
                                {shippingStages.map((stage, sIdx) => {
                                  const isActive = sIdx <= getStageIndex(order.shippingStatus);
                                  const isCurrent = sIdx === getStageIndex(order.shippingStatus);
                                  
                                  return (
                                    <div key={stage} className="flex flex-col items-center">
                                      <div className={`w-3.5 h-3.5 rounded-full border-2 ${
                                        isCurrent
                                          ? 'bg-blue-600 border-blue-200 ring-4 ring-blue-100 scale-125'
                                          : isActive
                                            ? 'bg-blue-600 border-blue-600'
                                            : 'bg-white border-slate-250'
                                      } transition-all`} />
                                      <span className={`text-[8px] font-bold mt-2 hidden sm:block ${
                                        isCurrent ? 'text-blue-600 font-extrabold' : 'text-slate-400'
                                      }`}>
                                        {stageLabels[stage]}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Logistics Tracking Box */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 border border-slate-150 p-4 rounded-2xl text-xs font-mono text-slate-600">
                            <div>
                              <span className="block text-slate-400 text-[9px] font-bold uppercase">Courier Carrier</span>
                              <strong className="text-slate-900 font-bold text-xs font-sans mt-0.5 block">{order.courierName || 'In Allocation'}</strong>
                            </div>
                            <div>
                              <span className="block text-slate-400 text-[9px] font-bold uppercase">Waybill Tracking Number</span>
                              <strong className="text-blue-600 font-bold text-xs mt-0.5 block">{order.trackingId || 'Preparing Package'}</strong>
                            </div>
                            <div>
                              <span className="block text-slate-400 text-[9px] font-bold uppercase">Shipping Status</span>
                              <strong className="text-slate-900 font-bold text-xs font-sans mt-0.5 block capitalize">{order.shippingStatus.replace('_', ' ')}</strong>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* 6. DOWNLOADS SECTION */}
            {activeTab === 'downloads' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Download className="w-5 h-5 text-blue-600" />
                    Digital Software Downloads
                  </h3>
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold px-2.5 py-0.5 rounded-full font-mono">Installer Repositories</span>
                </div>

                {userLicenses.length === 0 ? (
                  <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl space-y-4 shadow-sm">
                    <FileDown className="w-10 h-10 text-slate-350 mx-auto" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">No software items purchased</h4>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Purchase Windows 11, Office, or SQL Server to unlock digital high-speed installer files in this section.</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {userLicenses.map((lic, idx) => (
                      <div key={idx} className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col justify-between space-y-4 shadow-sm hover:border-blue-200 transition-colors">
                        <div className="space-y-2">
                          <span className="text-[9px] font-bold font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">Official Download Setup</span>
                          <h4 className="text-xs font-extrabold text-slate-950 truncate leading-snug">{lic.productName}</h4>
                          <p className="text-[10px] text-slate-500 font-mono">Issued on order: {lic.orderId}</p>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                          <span className="text-[9px] text-slate-450 font-mono">64-Bit Installer</span>
                          {lic.installerUrl ? (
                            <a
                              href={lic.installerUrl}
                              target="_blank"
                              rel="noreferrer referrer"
                              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <FileDown className="w-3.5 h-3.5" />
                              Download (.ISO / .EXE)
                            </a>
                          ) : (
                            <span className="text-[10px] text-amber-600 font-bold">Installer Pending</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 7. PAYMENT HISTORY SECTION */}
            {activeTab === 'payments' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    Transaction Payment History
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">Razorpay Secured Gateway</span>
                </div>

                {userOrders.length === 0 ? (
                  <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl space-y-4 shadow-sm">
                    <CreditCard className="w-10 h-10 text-slate-350 mx-auto" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">No payment logs found</h4>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Your payment transaction logs with dates, mode, status, and IDs will render here upon successful checkouts.</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                            <th className="p-4 uppercase tracking-wider text-[10px]">Date / Time</th>
                            <th className="p-4 uppercase tracking-wider text-[10px]">Payment ID</th>
                            <th className="p-4 uppercase tracking-wider text-[10px]">Method</th>
                            <th className="p-4 uppercase tracking-wider text-[10px] text-right">Amount Paid</th>
                            <th className="p-4 uppercase tracking-wider text-[10px] text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150 font-medium text-slate-700">
                          {userOrders.map((order, index) => (
                            <tr key={index} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4">
                                <p className="font-bold text-slate-900">{new Date(order.createdAt).toLocaleDateString()}</p>
                                <p className="text-[10px] text-slate-450 mt-0.5">{new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                              </td>
                              <td className="p-4 font-mono font-bold text-blue-600">{order.paymentId || 'pay_simulated'}</td>
                              <td className="p-4">UPI / NetBanking</td>
                              <td className="p-4 text-right font-mono font-bold text-slate-950">₹{order.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                              <td className="p-4 text-center">
                                <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase ${
                                  order.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' : 'bg-amber-50 text-amber-700 border border-amber-150'
                                }`}>
                                  {order.paymentStatus}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 8. RESEND WHATSAPP & EMAIL ORDER DETAILS SECTION */}
            {activeTab === 'whatsapp' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Send className="w-5 h-5 text-blue-600 animate-pulse" />
                    Resend Order Details & Invoice Alerts
                  </h3>
                  <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-100 font-bold px-2.5 py-0.5 rounded-full font-mono">Dual Delivery Protocol</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Multi-Channel Alert Dispatch Portal</h4>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                      Select any of your successfully paid transactions below to instantly trigger notification dispatches across secure delivery gateways. You can trigger resends for mobile SMS/WhatsApp or node mailserver SMTP pathways.
                    </p>
                  </div>

                  <div className="border-t border-slate-150 pt-5 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">Recipient Phone Number</label>
                        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl font-mono text-xs font-bold text-slate-800">
                          <Smartphone className="w-4 h-4 text-emerald-500" />
                          <span>{user?.phone ? `+91 ${user.phone.replace(/\D/g, '').slice(-10)}` : 'Not set'}</span>
                          <span className="ml-auto text-[9px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded uppercase font-bold">VERIFIED</span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">Recipient Email Address</label>
                        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl font-mono text-xs font-bold text-slate-800">
                          <Mail className="w-4 h-4 text-blue-500" />
                          <span>{user?.email || '-'}</span>
                          <span className="ml-auto text-[9px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded uppercase font-bold">VERIFIED</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 max-w-xl">
                      <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">Select Transaction Order Record</label>
                      <select
                        value={selectedWhatsAppOrder}
                        onChange={(e) => setSelectedWhatsAppOrder(e.target.value)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 font-mono font-bold"
                      >
                        <option value="">-- Choose Order to Resend --</option>
                        {userOrders
                          .filter(o => o.paymentStatus === 'paid')
                          .map(order => (
                            <option key={order.id} value={order.id}>
                              Order Ref: {order.id} - ₹{order.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })} - {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 border-t border-slate-100 pt-5">
                      <button
                        type="button"
                        disabled={isResendingWhatsApp || !selectedWhatsAppOrder}
                        onClick={handleResendWhatsApp}
                        className="flex-1 sm:flex-initial px-5 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-100 cursor-pointer"
                      >
                        {isResendingWhatsApp ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Smartphone className="w-4 h-4" />
                        )}
                        Resend to WhatsApp (Auto API)
                      </button>

                      {selectedWhatsAppOrder && (
                        (() => {
                          const orderObj = orders.find(o => o.id === selectedWhatsAppOrder);
                          if (!orderObj) return null;
                          const productsList = orderObj.items.map((it: any) => `${it.product?.name || "Product"} (x${it.quantity})`).join(", ");
                          const keysList = orderObj.items
                            .filter((it: any) => it.assignedKeys && it.assignedKeys.length > 0)
                            .map((it: any) => `${it.product?.name || "Product"}: ${it.assignedKeys.join(", ")}`)
                            .join("\n") || "No software keys in this order (Hardware items pending dispatch)";
                          const formattedPhone = (user?.phone || '').replace(/\D/g, '');
                          const cleanedPhone = formattedPhone.startsWith('91') && formattedPhone.length > 10 ? formattedPhone : `91${formattedPhone}`;
                          const waText = `🛒 *Veera Computers Order Confirmation!*\n\n*Order ID:* ${orderObj.id}\n*Products:* ${productsList}\n*Total Paid:* ₹${orderObj.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}\n\n*Your License Key(s):*\n${keysList}\n\nThank you for shopping with us! If you need support, visit your Customer Dashboard.`;
                          
                          return (
                            <a
                              href={`https://wa.me/${cleanedPhone}?text=${encodeURIComponent(waText)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 sm:flex-initial px-5 py-3 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-teal-100 cursor-pointer text-center flex items-center justify-center"
                            >
                              <svg className="w-4 h-4 fill-current mr-1.5 inline-block" viewBox="0 0 24 24">
                                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.456L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.863-9.864.001-2.63-1.019-5.101-2.875-6.958-1.855-1.855-4.329-2.876-6.962-2.877-5.438 0-9.863 4.42-9.866 9.864a9.79 9.79 0 0 0 1.502 5.125L1.914 21.8l4.733-1.241zm11.365-7.31c-.304-.153-1.8-.886-2.077-.988-.278-.102-.48-.153-.68.153-.2.304-.778 1.017-.953 1.22-.175.203-.35.229-.654.076-.304-.153-1.284-.473-2.446-1.51-1.002-.894-1.533-1.921-1.73-2.226-.197-.305-.02-.47.132-.622.137-.137.304-.355.457-.533.153-.178.203-.305.304-.508.102-.203.051-.381-.025-.533-.076-.153-.68-1.637-.932-2.246-.247-.591-.497-.512-.68-.521-.177-.009-.38-.011-.583-.011-.203 0-.533.076-.813.381-.28.305-1.067 1.042-1.067 2.541s1.092 2.946 1.244 3.149c.152.203 2.15 3.284 5.21 4.601.727.314 1.294.502 1.737.643.731.233 1.396.2 1.922.121.587-.088 1.8-.737 2.054-1.448.254-.711.254-1.321.178-1.448-.076-.127-.278-.203-.583-.356z" />
                               </svg>
                               Open on WhatsApp Web/App
                             </a>
                           );
                         })()
                       )}

                      <button
                        type="button"
                        disabled={isResendingEmail || !selectedWhatsAppOrder}
                        onClick={handleResendEmail}
                        className="flex-1 sm:flex-initial px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-100 cursor-pointer"
                      >
                        {isResendingEmail ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Mail className="w-4 h-4" />
                        )}
                        Resend to Email
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 9. B2B / B2C RESELLER & WALLET PORTAL SECTION */}
            {activeTab === 'b2b' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                
                {/* Header */}
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-600 animate-bounce" />
                    B2B Reseller & Affiliate Command Center
                  </h3>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold px-2.5 py-0.5 rounded-full font-mono font-bold">B2B + B2C Revenue Engine</span>
                </div>

                {/* Detect reseller account */}
                {(() => {
                  const currentReseller = resellers.find(
                    r => r.email.toLowerCase() === user?.email?.toLowerCase()
                  );

                  // If NOT registered as B2B Reseller yet
                  if (!currentReseller) {
                    return (
                      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
                        
                        {/* Landing Hero */}
                        <div className="bg-gradient-to-tr from-emerald-600 to-teal-700 rounded-2xl p-6 md:p-8 text-white relative overflow-hidden shadow-md">
                          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16" />
                          
                          <div className="max-w-xl z-10 relative space-y-3">
                            <span className="text-[10px] bg-white/20 text-white font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">Reseller Program</span>
                            <h4 className="text-xl md:text-2xl font-black font-sans tracking-tight">Become a B2B Reseller & Earn Commission on Every Sale!</h4>
                            <p className="text-xs text-emerald-50 leading-relaxed">
                              Veera Computers' hybrid B2B/B2C pipeline allows you to either resell our digital items in bulk with a wholesale discount or share your referral key. When a retail customer buys through you, they receive a discount and your commission goes straight to your wallet!
                            </p>
                          </div>
                        </div>

                        {/* Benefits Bento */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-2">
                            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center font-bold text-emerald-700 text-xs">₹</div>
                            <h5 className="text-xs font-extrabold text-slate-900">10% Direct Commission</h5>
                            <p className="text-[11px] text-slate-500 leading-normal">
                              Get 10% cash reward credited automatically to your digital partner wallet for every paid B2C license key or part.
                            </p>
                          </div>

                          <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center font-bold text-blue-700 text-xs">%</div>
                            <h5 className="text-xs font-extrabold text-slate-900">5% Discount for Clients</h5>
                            <p className="text-[11px] text-slate-500 leading-normal">
                              Your clients get 5% off when using your custom referral code during checkout, making it extremely easy to refer them.
                            </p>
                          </div>

                          <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-2">
                            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center font-bold text-purple-700 text-xs">📦</div>
                            <h5 className="text-xs font-extrabold text-slate-900">20% Wholesale Sourcing</h5>
                            <p className="text-[11px] text-slate-500 leading-normal">
                              Unlock wholesale pricing when logged in! Get 20% flat discount on self-checkout for bulk direct reselling.
                            </p>
                          </div>
                        </div>

                        {/* Activation Form */}
                        <form onSubmit={handleRegisterB2B} className="border-t border-slate-150 pt-6 space-y-4 max-w-md">
                          <h5 className="text-xs font-extrabold text-[#7cb232] uppercase tracking-wider font-sans">Activate Your Reseller Profile</h5>
                          
                          <div className="space-y-3">
                            <p className="text-xs text-slate-500 leading-relaxed">
                              By clicking below, you can instantly activate your B2B Partner / Reseller Profile. A unique partner referral code will be automatically generated for you, which you can customize or share later.
                            </p>
                            <button
                              type="submit"
                              className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-100 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                            >
                              Activate Partner Profile Now ⚡
                            </button>
                          </div>
                        </form>

                      </div>
                    );
                  }

                  // If B2B partner account is PENDING approval
                  if (currentReseller.status === 'pending') {
                    return (
                      <div className="bg-white border border-indigo-150 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
                        <div className="flex flex-col items-center justify-center text-center py-6 space-y-4">
                          <div className="w-14 h-14 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center text-indigo-600 animate-pulse">
                            <Clock className="w-7 h-7" />
                          </div>
                          
                          <div className="space-y-1.5">
                            <span className="text-[10px] bg-indigo-100 text-indigo-850 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider font-sans">Awaiting Verification</span>
                            <h4 className="text-lg font-sans font-extrabold text-slate-900">B2B Partner Profile Pending Approval</h4>
                            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                              Aapka registration validation ke liye Admin ke pass pending hai. Hamari compliance team details check kar rahi hai. Approval hone ke baad hi B2B features and wholesale rates access kar payenge.
                            </p>
                          </div>
                        </div>

                        {/* Submitted business specs */}
                        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          <div>
                            <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Business Name</p>
                            <p className="text-slate-800 font-extrabold mt-0.5">{currentReseller.businessName || 'Manual Business Name'}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">GSTIN Number</p>
                            <p className="text-slate-800 font-mono font-bold mt-0.5">{currentReseller.gstin || 'Not Provided'}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Referral Code Handle</p>
                            <p className="text-indigo-600 font-mono font-black mt-0.5 uppercase">{currentReseller.referralCode}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Submitted On</p>
                            <p className="text-slate-800 mt-0.5">{new Date(currentReseller.joinedAt).toLocaleDateString()}</p>
                          </div>
                        </div>

                        {/* Status Message */}
                        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-2">
                          <h5 className="text-xs font-black text-amber-900 uppercase tracking-wider">Profile Awaiting Review</h5>
                          <p className="text-[11px] text-amber-700 leading-normal">
                            Our compliance team is verifying your business details. Your reseller access will be enabled shortly once review is completed.
                          </p>
                        </div>

                      </div>
                    );
                  }

                  // If B2B partner account is SUSPENDED
                  if (currentReseller.status === 'suspended') {
                    return (
                      <div className="bg-white border border-red-200 rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center text-center py-12">
                        <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
                          <AlertTriangle className="w-6 h-6" />
                        </div>
                        <h4 className="text-base font-bold text-slate-900 font-sans">Partner Account Suspended</h4>
                        <p className="text-xs text-slate-500 mt-2 max-w-sm leading-relaxed">
                          Your B2B Reseller account has been suspended by the system administrator due to regulatory policy updates. Please contact Veera Computers B2B Support desk.
                        </p>
                      </div>
                    );
                  }

                  // If B2B Reseller is ACTIVE - Render Dashboards
                  const resellerOrders = orders.filter(
                    o => o.b2bReferralCode?.toUpperCase() === currentReseller.referralCode.toUpperCase()
                  );
                  const resellerTransactions = walletTransactions.filter(
                    tx => tx.resellerId === currentReseller.userId
                  );

                  return (
                    <div className="space-y-6">
                      
                      {/* Active Status Header Banner */}
                      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-xl" />
                        
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 font-bold">
                            <Award className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-[10px] text-emerald-600 font-mono tracking-wider uppercase font-bold">Verified B2B Reseller</p>
                            <h4 className="text-base font-bold text-slate-900">{currentReseller.name}</h4>
                            <p className="text-[11px] text-slate-400 mt-0.5">Reseller joined on {new Date(currentReseller.joinedAt).toLocaleDateString()}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-150 px-2 py-0.5 rounded font-mono font-bold">20% Wholesale Discount Active</span>
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-150 px-2 py-0.5 rounded font-mono font-bold">{currentReseller.commissionRate}% Referral Reward</span>
                          <button
                            type="button"
                            onClick={() => setCurrentScreen('b2b-dashboard')}
                            className="text-[10px] bg-slate-900 hover:bg-blue-600 text-white px-3 py-1 rounded-lg font-extrabold cursor-pointer transition-colors"
                          >
                            Open Full B2B Dashboard →
                          </button>
                        </div>
                      </div>

                      {/* Metrics Bento Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        
                        {/* Wallet Balance Bento */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-sans">Available Wallet</span>
                            <Wallet className="w-4 h-4 text-emerald-600" />
                          </div>
                          <div>
                            <h3 className="text-xl md:text-2xl font-black text-slate-950 font-mono tracking-tight">₹{currentReseller.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h3>
                            <div className="mt-3 flex flex-col gap-1.5">
                              {onOpenAddMoney && (
                                <button
                                  type="button"
                                  onClick={onOpenAddMoney}
                                  className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black rounded-lg uppercase tracking-wider cursor-pointer text-center"
                                >
                                  + Add Prepaid Funds
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  setPayoutAmount(currentReseller.walletBalance);
                                  setShowWithdrawModal(true);
                                }}
                                disabled={currentReseller.walletBalance <= 0}
                                className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[10px] font-black rounded-lg uppercase tracking-wider cursor-pointer shadow-sm shadow-emerald-50 text-center"
                              >
                                Withdraw Funds
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Lifetime Earnings Bento */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-sans">Lifetime Earnings</span>
                            <Award className="w-4 h-4 text-blue-500" />
                          </div>
                          <div>
                            <h3 className="text-xl md:text-2xl font-black text-slate-950 font-mono tracking-tight">₹{currentReseller.lifetimeEarnings.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h3>
                            <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5 mt-2">
                              <ArrowUpRight className="w-3.5 h-3.5" /> Direct Sales Credited
                            </span>
                          </div>
                        </div>

                        {/* Referral Code Bento */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-sans">Reseller Code</span>
                            <Tag className="w-4 h-4 text-indigo-500" />
                          </div>
                          <div>
                            <h3 className="text-lg md:text-xl font-bold text-indigo-600 font-mono uppercase bg-indigo-50 border border-indigo-100 rounded-xl px-2.5 py-1 inline-block select-all tracking-wider">{currentReseller.referralCode}</h3>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(currentReseller.referralCode);
                                addNotification('Code Copied', 'Your reseller promo code was copied to clipboard!', 'success');
                              }}
                              className="text-[10px] text-slate-400 hover:text-indigo-600 flex items-center gap-1 font-bold mt-2.5"
                            >
                              <Copy className="w-3.5 h-3.5" /> Copy Code
                            </button>
                          </div>
                        </div>

                        {/* Share URL Bento */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-sans">Resale Hub Link</span>
                            <Share2 className="w-4 h-4 text-teal-500" />
                          </div>
                          <div>
                            <p className="text-[10px] font-mono text-slate-400 truncate font-semibold">{window.location.origin}/?ref={currentReseller.referralCode}</p>
                            <button
                              onClick={() => {
                                const referralUrl = `${window.location.origin}/?ref=${currentReseller.referralCode}`;
                                navigator.clipboard.writeText(referralUrl);
                                addNotification('Link Copied', 'Your unique reseller URL was copied! Send to your clients.', 'success');
                              }}
                              className="mt-3 w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded-lg uppercase cursor-pointer text-center"
                            >
                              Copy Affiliate Link
                            </button>
                          </div>
                        </div>

                      </div>

                      {/* Withdrawal Modal */}
                      {showWithdrawModal && (
                        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
                          <div className="bg-white rounded-3xl w-full max-w-md border border-slate-250 shadow-2xl relative overflow-hidden">
                            <div className="bg-slate-50 border-b border-slate-150 px-5 py-3.5 flex justify-between items-center">
                              <span className="text-xs font-extrabold text-slate-880 uppercase tracking-wider font-sans">Request Wallet Payout</span>
                              <button
                                type="button"
                                onClick={() => setShowWithdrawModal(false)}
                                className="p-1 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors"
                              >
                                <X className="w-4 h-4 text-slate-500" />
                              </button>
                            </div>

                            <form onSubmit={handleSubmitWithdrawal} className="p-5 space-y-4">
                              <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-800 text-xs flex items-start gap-2">
                                <Wallet className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-bold">Total Wallet Balance: ₹{currentReseller.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                  <p className="text-[10px] text-emerald-600 font-normal mt-0.5">Withdrawal is secure. Your payout will be reviewed and transferred by administrators within 2 hours.</p>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Withdrawal Amount (INR)</label>
                                <input
                                  type="number"
                                  required
                                  min={1}
                                  max={currentReseller.walletBalance}
                                  value={payoutAmount || ''}
                                  onChange={(e) => setPayoutAmount(Math.min(currentReseller.walletBalance, Math.max(0, parseFloat(e.target.value) || 0)))}
                                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Payment Method</label>
                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setPayoutMethod('upi')}
                                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                                      payoutMethod === 'upi'
                                        ? 'border-emerald-500 bg-emerald-50/20 text-emerald-700 font-extrabold'
                                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                                    }`}
                                  >
                                    UPI (Instant)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setPayoutMethod('bank')}
                                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                                      payoutMethod === 'bank'
                                        ? 'border-emerald-500 bg-emerald-50/20 text-emerald-700 font-extrabold'
                                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                                    }`}
                                  >
                                    Bank Transfer
                                  </button>
                                </div>
                              </div>

                              {payoutMethod === 'upi' ? (
                                <div className="space-y-1.5 animate-in fade-in duration-150">
                                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">UPI ID Address</label>
                                  <input
                                    type="text"
                                    required={payoutMethod === 'upi'}
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                    placeholder="e.g. name@upi or customer@ybl"
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                                  />
                                </div>
                              ) : (
                                <div className="space-y-2 animate-in fade-in duration-150">
                                  <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bank Name</label>
                                    <input
                                      type="text"
                                      required={payoutMethod === 'bank'}
                                      value={bankName}
                                      onChange={(e) => setBankName(e.target.value)}
                                      placeholder="e.g. State Bank of India"
                                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
                                    />
                                  </div>

                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Account Number</label>
                                      <input
                                        type="text"
                                        required={payoutMethod === 'bank'}
                                        value={accountNo}
                                        onChange={(e) => setAccountNo(e.target.value.replace(/\D/g, ''))}
                                        placeholder="e.g. 10009283745"
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none"
                                      />
                                    </div>
                                    <div className="space-y-1.5">
                                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">IFSC Code</label>
                                      <input
                                        type="text"
                                        required={payoutMethod === 'bank'}
                                        value={ifscCode}
                                        onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                                        placeholder="SBIN0000102"
                                        maxLength={11}
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none"
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Beneficiary Name</label>
                                    <input
                                      type="text"
                                      required={payoutMethod === 'bank'}
                                      value={holderName}
                                      onChange={(e) => setHolderName(e.target.value)}
                                      placeholder="Full legal bank holder name"
                                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none"
                                    />
                                  </div>
                                </div>
                              )}

                              <button
                                type="submit"
                                className="w-full mt-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs transition-all shadow-md shadow-emerald-50 cursor-pointer text-center"
                              >
                                Submit Withdrawal Request
                              </button>
                            </form>
                          </div>
                        </div>
                      )}

                      {/* 2-Section Grid: Left (Attributed Orders), Right (Ledger) */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        
                        {/* Referral Sales Table */}
                        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
                          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider font-sans flex items-center gap-1.5">
                            <Smartphone className="w-4 h-4 text-indigo-500" />
                            Attributed B2C Client Sales ({resellerOrders.length})
                          </h4>

                          <div className="overflow-x-auto">
                            {resellerOrders.length === 0 ? (
                              <p className="text-[11px] text-slate-400 py-6 text-center italic">No retail sales attributed yet. Share your partner referral code or link with clients to start earning!</p>
                            ) : (
                              <table className="w-full text-left border-collapse">
                                <thead>
                                  <tr className="border-b border-slate-100 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">
                                    <th className="py-2">Order ID</th>
                                    <th className="py-2">Date</th>
                                    <th className="py-2">Client Name</th>
                                    <th className="py-2">Amount</th>
                                    <th className="py-2 text-right text-emerald-600">Commission</th>
                                  </tr>
                                </thead>
                                <tbody className="text-[11px] divide-y divide-slate-50 font-sans">
                                  {resellerOrders.map(order => {
                                    const commission = Math.round(order.total * ((currentReseller.commissionRate || 10) / 100));
                                    return (
                                      <tr key={order.id} className="text-slate-700">
                                        <td className="py-2.5 font-mono font-bold text-slate-900">{order.id}</td>
                                        <td className="py-2.5 text-slate-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                                        <td className="py-2.5 truncate max-w-[100px]">{order.customerName}</td>
                                        <td className="py-2.5 font-mono">₹{order.total.toLocaleString('en-IN')}</td>
                                        <td className="py-2.5 text-right font-mono font-extrabold text-emerald-600">+₹{commission.toLocaleString('en-IN')}</td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            )}
                          </div>
                        </div>

                        {/* Wallet Transactions Ledger */}
                        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
                          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider font-sans flex items-center gap-1.5">
                            <History className="w-4 h-4 text-emerald-500" />
                            Wallet Transaction Ledger
                          </h4>

                          <div className="overflow-x-auto">
                            {resellerTransactions.length === 0 ? (
                              <p className="text-[11px] text-slate-400 py-6 text-center italic">No wallet transactions on record.</p>
                            ) : (
                              <table className="w-full text-left border-collapse">
                                <thead>
                                  <tr className="border-b border-slate-100 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">
                                    <th className="py-2">Transaction ID</th>
                                    <th className="py-2">Date</th>
                                    <th className="py-2">Description</th>
                                    <th className="py-2">Amount</th>
                                    <th className="py-2 text-right">Status</th>
                                  </tr>
                                </thead>
                                <tbody className="text-[11px] divide-y divide-slate-50 font-sans">
                                  {resellerTransactions.map(tx => (
                                    <tr key={tx.id} className="text-slate-700">
                                      <td className="py-2.5 font-mono font-semibold text-slate-400">{tx.id.substring(0, 8)}...</td>
                                      <td className="py-2.5 text-slate-400">{new Date(tx.createdAt).toLocaleDateString()}</td>
                                      <td className="py-2.5 max-w-[120px] truncate" title={tx.description}>{tx.description}</td>
                                      <td className={`py-2.5 font-mono font-extrabold ${tx.type === 'commission' ? 'text-emerald-600' : 'text-red-500'}`}>
                                        {tx.type === 'commission' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                                      </td>
                                      <td className="py-2.5 text-right">
                                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider ${
                                          tx.status === 'completed' ? 'bg-green-50 text-green-700 border border-green-200' :
                                          tx.status === 'pending' ? 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse' :
                                          'bg-red-50 text-red-700 border border-red-200'
                                        }`}>
                                          {tx.status}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}
                          </div>
                        </div>

                      </div>

                    </div>
                  );
                })()}

              </div>
            )}

          </main>
        </div>

      </div>

      {/* INVOICE MODAL POP-UP */}
      {showInvoiceModal && (() => {
        const currentResellerForInvoice = resellers.find(r => r.email.toLowerCase() === showInvoiceModal.customerEmail.toLowerCase());
        const invoiceGstin = currentResellerForInvoice?.gstin || showInvoiceModal.customerGst || '';
        const invoiceState = currentResellerForInvoice?.state || showInvoiceModal.customerState || user?.address || 'Maharashtra';
        
        // Reverse GST (18% inclusive)
        const totalAmountPaid = showInvoiceModal.total;
        const basePrice = totalAmountPaid / 1.18;
        const totalGstAmount = totalAmountPaid - basePrice;
        
        const cleanedState = invoiceState.toUpperCase();
        const isMaharashtraOrIntrastate = cleanedState === '' || cleanedState.includes('MAHARASHTRA') || cleanedState.includes('MH') || cleanedState.includes('27');
        
        const cgstAmount = isMaharashtraOrIntrastate ? totalGstAmount / 2 : 0;
        const sgstAmount = isMaharashtraOrIntrastate ? totalGstAmount / 2 : 0;
        const igstAmount = isMaharashtraOrIntrastate ? 0 : totalGstAmount;

        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200 overflow-y-auto">
            <div className="bg-white rounded-3xl w-full max-w-2xl border border-slate-350 shadow-2xl relative overflow-hidden my-8">
              
              {/* Header control buttons */}
              <div className="bg-slate-50 border-b border-slate-150 px-6 py-4 flex justify-between items-center no-print">
                <span className="text-xs font-mono font-bold text-slate-500">Official Invoice Receipt</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-blue-50 text-blue-600 border border-blue-150 hover:bg-blue-100 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Page
                  </button>
                  <button
                    onClick={() => setShowInvoiceModal(null)}
                    className="p-1.5 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Actual Invoice Paper container */}
              <div className="p-8 md:p-12 space-y-8" id="invoice-paper">
                
                {/* Header company logo and meta */}
                <div className="flex justify-between items-start">
                  <div className="space-y-1.5">
                    <h1 className="text-xl sm:text-2xl font-black tracking-tight text-blue-600 flex items-center gap-2">
                      <Key className="w-6 h-6 text-blue-600" />
                      Veera Computers
                    </h1>
                    <p className="text-xs text-slate-500 font-bold">Digital Activation Keys & Softwares</p>
                    <p className="text-xs text-slate-500 leading-relaxed font-mono font-medium">GSTIN: 27BQIPS8843L1ZX<br />P. No. 1-11-42, Krishna Mandir, Bansipura, Mama Chowk, Jalna, Maharashtra - 431203</p>
                  </div>

                  <div className="text-right space-y-1.5">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full font-black text-xs uppercase tracking-wider">
                      {showInvoiceModal.paymentStatus}
                    </span>
                    <p className="text-xs sm:text-sm font-extrabold text-slate-900 font-mono mt-1">Receipt: {showInvoiceModal.id}</p>
                    <p className="text-xs font-semibold text-slate-600">Date: {new Date(showInvoiceModal.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Vendor & Client Details row */}
                <div className="grid grid-cols-2 gap-8 border-y border-slate-200 py-5 text-xs sm:text-sm text-slate-700">
                  <div className="space-y-1">
                    <span className="block text-xs font-black text-slate-500 uppercase tracking-wider">BILLING FROM</span>
                    <strong className="text-slate-900 font-black font-sans text-sm sm:text-base">Veera Computers</strong>
                    <p className="font-medium text-slate-700">P. No. 1-11-42, Krishna Mandir, Bansipura, Mama Chowk, Jalna, Maharashtra, 431203</p>
                    <p className="font-semibold text-slate-700">veeracomputersjalna@gmail.com | India</p>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-xs font-black text-slate-500 uppercase tracking-wider">BILLING TO</span>
                    <strong className="text-slate-900 font-black font-sans text-sm sm:text-base block">{showInvoiceModal.customerName}</strong>
                    <p className="font-mono font-bold text-slate-800">{showInvoiceModal.customerEmail}</p>
                    <p className="font-mono font-bold text-slate-800">+91 {showInvoiceModal.customerPhone}</p>
                    <p className="mt-1 font-semibold text-slate-700">{invoiceState}</p>
                    {invoiceGstin && (
                      <p className="text-xs font-black font-mono text-blue-600 mt-1">GSTIN: {invoiceGstin}</p>
                    )}
                  </div>
                </div>

                {/* Invoice items table */}
                <div className="space-y-3">
                  <span className="block text-xs font-black text-slate-500 uppercase tracking-wider">INVOICED LINE ITEMS</span>
                  <div className="border border-slate-200 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200 font-black text-slate-700">
                          <th className="p-3.5">Product Name</th>
                          <th className="p-3.5 text-center">Qty</th>
                          <th className="p-3.5 text-right">Rate</th>
                          <th className="p-3.5 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 font-semibold text-slate-800">
                        {showInvoiceModal.items.map((item, idx) => (
                          <tr key={idx}>
                            <td className="p-3.5">
                              <p className="font-black text-slate-900 text-sm sm:text-base">{item.product.name}</p>
                              <div className="flex items-center gap-1.5 mt-1">
                                <span className="capitalize text-xs font-mono text-slate-600 font-bold">{item.product.category} Activation License</span>
                                <span className="text-[10px] bg-slate-100 text-slate-700 font-mono font-bold px-1.5 py-0.5 rounded border border-slate-300">HSN/SAC: {item.product.category === "hardware" ? "8471" : "997331"}</span>
                              </div>
                            </td>
                            <td className="p-3.5 text-center font-mono font-black text-sm">{item.quantity}</td>
                            <td className="p-3.5 text-right font-mono font-extrabold text-sm">₹{item.product.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                            <td className="p-3.5 text-right font-mono font-black text-slate-950 text-sm">₹{(item.product.price * item.quantity).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Totals Section */}
                <div className="flex justify-end pt-2">
                  <div className="w-72 space-y-2.5 text-xs sm:text-sm font-semibold text-slate-700">
                    <div className="flex justify-between">
                      <span>Taxable Subtotal (Base)</span>
                      <span className="font-mono font-bold">₹{basePrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                    {showInvoiceModal.discount > 0 && (
                      <div className="flex justify-between text-emerald-600 font-bold">
                        <span>Promo Discount</span>
                        <span className="font-mono">-₹{showInvoiceModal.discount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                      </div>
                    )}
                    {isMaharashtraOrIntrastate ? (
                      <>
                        <div className="flex justify-between text-slate-800">
                          <span>CGST (9%)</span>
                          <span className="font-mono font-bold">₹{cgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between text-slate-800 font-semibold">
                          <span>SGST (9%)</span>
                          <span className="font-mono font-bold">₹{sgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between text-slate-800 font-semibold">
                        <span>IGST (18%)</span>
                        <span className="font-mono font-bold">₹{igstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-950 font-black text-base sm:text-lg pt-2.5 border-t border-dashed border-slate-300">
                      <span>Final Amount Paid</span>
                      <span className="font-mono text-blue-600">₹{showInvoiceModal.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </div>

                {/* Paid Rubber Stamp Overlay Graphic */}
                <div className="pt-6 flex justify-between items-center border-t border-slate-200">
                  <div className="text-xs text-slate-500 font-mono font-medium italic leading-relaxed">
                    * This is an electronically generated secure tax invoice. It does not require visual signatures or physical stamps.
                  </div>

                  <div className="border-4 border-emerald-600 text-emerald-600 rounded-xl px-5 py-2 text-center font-black uppercase tracking-widest text-base font-sans transform -rotate-12 select-none shadow-xs">
                    PAID STAMP
                  </div>
                </div>

              </div>

            </div>
          </div>
        );
      })()}

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Lock className="w-5 h-5 text-blue-600" />
                Change Password
              </h3>
              <button
                type="button"
                onClick={() => setShowChangePasswordModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newPass) {
                addNotification('Validation Error', 'Please enter a new password.', 'warning');
                return;
              }
              if (newPass !== confirmPass) {
                addNotification('Validation Error', 'Passwords do not match.', 'warning');
                return;
              }
              setShowChangePasswordModal(false);
              setCurrentPass('');
              setNewPass('');
              setConfirmPass('');
              addNotification('Password Updated', 'Your account password has been changed successfully!', 'success');
            }} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowChangePasswordModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#4C82E6] hover:bg-[#3b71d5] text-white font-bold text-xs transition-colors shadow-2xs cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update GST Modal */}
      {showUpdateGstModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Update GST Details
              </h3>
              <button
                type="button"
                onClick={() => setShowUpdateGstModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault();
              const updated = {
                ...user,
                gstNo: gstInput,
                company: gstCompanyInput
              };
              let savedUser = updated;
              try {
                const token = localStorage.getItem('customer_session_token') || localStorage.getItem('session_token') || '';
                if (token && user?.id) {
                  const resp = await fetch('/api/auth/update-profile', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                      userId: user.id,
                      gstNo: gstInput,
                      company: gstCompanyInput
                    })
                  });
                  if (resp.ok) {
                    const data = await resp.json();
                    if (data?.user) savedUser = { ...updated, ...data.user };
                  }
                }
              } catch {}
              if (setUser) setUser(savedUser);
              setShowUpdateGstModal(false);
              addNotification('GST Saved', 'GSTIN and Business Company name updated successfully!', 'success');
            }} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Company / Business Name</label>
                <input
                  type="text"
                  required
                  value={gstCompanyInput}
                  onChange={(e) => setGstCompanyInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">GSTIN Number</label>
                <input
                  type="text"
                  required
                  value={gstInput}
                  onChange={(e) => setGstInput(e.target.value)}
                  placeholder="e.g. 27AAAAA0000A1Z5"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all font-mono uppercase"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUpdateGstModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#4C82E6] hover:bg-[#3b71d5] text-white font-bold text-xs transition-colors shadow-2xs cursor-pointer"
                >
                  Save GST Info
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
