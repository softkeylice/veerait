/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { ShoppingCart, ShieldCheck, LogIn, LogOut, Menu, X, User, Search, ChevronDown, Zap, Shield, Award, Truck, Home, Phone, HelpCircle, LayoutDashboard, Coins, Wallet, FileText, UserCheck, Plus, Minus } from 'lucide-react';
import { Product } from '../types';
import { BRAND_CATEGORIES } from './CategoryGrid';
import VeeraitLogo from './VeeraitLogo';

interface CustomerHeaderProps {
  currentScreen: 'store' | 'dashboard' | 'admin' | 'tracking' | 'b2b-signup' | 'b2b-dashboard' | 'prepaid-wallet' | 'cashback-wallet' | 'about' | 'contact' | 'privacy' | 'shipping' | 'terms' | 'return' | 'refund';
  setCurrentScreen: (screen: 'store' | 'dashboard' | 'admin' | 'tracking' | 'b2b-signup' | 'b2b-dashboard' | 'prepaid-wallet' | 'cashback-wallet' | 'about' | 'contact' | 'privacy' | 'shipping' | 'terms' | 'return' | 'refund') => void;
  cart: { product: Product; quantity: number }[];
  setCart?: (cart: { product: Product; quantity: number }[]) => void;
  isCartOpen?: boolean;
  setIsCartOpen?: (isOpen: boolean) => void;
  toggleCart: () => void;
  user: { email: string; name: string; phone?: string; role?: string } | null;
  setUser: (user: { email: string; name: string; phone?: string; role?: string } | null) => void;
  addNotification: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: 'all' | 'software' | 'hardware';
  setSelectedCategory: (c: 'all' | 'software' | 'hardware') => void;
  isAuthOpen: boolean;
  setIsAuthOpen: (isOpen: boolean, isAdmin?: boolean) => void;
  selectedSubcategory: string | null;
  setSelectedSubcategory: (subcat: string | null) => void;
  selectedProduct?: Product | null;
  setSelectedProduct?: (product: Product | null) => void;
  walletBalance?: number;
  cashbackBalance?: number;
  isActiveReseller?: boolean;
  onOpenAddMoney?: () => void;
  onOpenMyOrders?: () => void;
  onOpenProfile?: () => void;
  onRefreshAccount?: () => void;
}

export default function CustomerHeader({
  currentScreen,
  setCurrentScreen,
  cart,
  setCart,
  isCartOpen,
  setIsCartOpen,
  toggleCart,
  user,
  setUser,
  addNotification,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  isAuthOpen,
  setIsAuthOpen,
  selectedSubcategory,
  setSelectedSubcategory,
  selectedProduct,
  setSelectedProduct,
  walletBalance = 0,
  cashbackBalance = 0,
  isActiveReseller = false,
  onOpenAddMoney,
  onOpenMyOrders,
  onOpenProfile,
  onRefreshAccount
}: CustomerHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>('Quick Heal');
  const profileDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isProfileDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsProfileDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isProfileDropdownOpen]);

  const SUBCATEGORIES_MAP: Record<string, string[]> = {
    'Super Saver Combo': [
      'Win10 Pro Key + Office Prof. Plus 2019',
      'Windows 11 Pro + Office Prof. Plus 2019',
      'Win 10 Pro Key + Office Prof. Plus 21(Online Activation)',
      'Window 11 Pro + Office Prof. Plus 21(Online Activation)',
      'Quick Heal Pro + Windows 10 Pro Key',
      'Quick Heal Total Sec + Win10 Pro Key',
      'K7 Total Security + Windows 10 Pro',
      'NP Total Security + Win10 Pro Key'
    ],
    'Windows': [
      'Windows 10 Pro Lifetime Validity',
      'Windows 11 Pro Lifetime Validity',
      'Windows 10 Home Lifetime Validity',
      'Windows 11 Home Lifetime Validity',
      'Windows 10 Enterprise Lifetime Validity',
      'Windows 11 Enterprise Lifetime Validity'
    ],
    'Office': [
      'Office Home & Business 2024 Phone Activation Windows 10/11',
      'Office Prof. Plus 2019 Online Activation (Lifetime)',
      'Office Prof. Plus 2021 Online Activation ( Lifetime)',
      'Office Prof. Plus 2021 Phone Activation (Lifetime)',
      'Office Prof. Plus 2021 Bind Key 1 PC Lifetime',
      'Office Professional Plus 2016 Bind Key 1 PC Lifetime',
      'Office Home & Business 2024 1 Device (Windows/MAC) Bind Key',
      'Office 365 (Windows/MAC/Android/IPAD) 5 Devices - 1 Year',
      'Microsoft Office 365 Family 6 Devices 1 Year'
    ],
    'MS Projects': [
      'Microsoft Project Professional 2019 Key',
      'Microsoft Project Professional 2021 Key'
    ],
    'Windows Server': [
      'Windows Server 2025 Standard Lifetime Key',
      'Windows Server 2022 Standard Lifetime Key',
      'Windows Server 2019 Standard Lifetime Key',
      'Windows Server 2016 Standard Lifetime Key',
      'Windows Server 2012 R2 Standard Lifetime Key',
      'Windows Server 2025 Data Center Lifetime',
      'Windows Server 2022 Data Center Lifetime Validity',
      '50 Users CAL License'
    ],
    'MS Visio': [
      'Visio Professional 2019 Lifetime Validity',
      'Visio Professional 2021 Lifetime Validity'
    ],
    'MS Visual Studio': [
      'Visual Studio 2019 Professional Lifetime Validity',
      'Visual Studio 2022 Professional Lifetime Validity'
    ],
    'Net Protector': [
      'Net Protector Z-Security 1 User 1 Year',
      'NP Pro 1 User 1 Year',
      'NP Total Security 1 User 1 Year',
      'NP Total Security 1 User 3 Years'
    ],
    'Quick Heal': [
      'Quick Heal Pro 1 User 1 Year',
      'Quick Heal Pro 1 User 3 Years',
      'Quick Heal Total Security 1 User 1 Year',
      'Quick Heal Total Security 1 User 3 Years',
      'Quick Heal Internet Security 1 User 1 Year',
      'Quick Heal Internet Security 1 User 3 Years',
      'Quick Heal Server Edition 1 User 1 Year',
      'Quick Heal Mobile Security 1 User 1 Year'
    ],
    'Anti Fraud': [
      'Quick Heal Anti Fraud (Mobile) 1 Device 1 Year'
    ],
    'K7 Keys': [
      'K7 Premium 1 User 1 Year',
      'K7 Internet Security 1 User 1 Year',
      'K7 Total Security 1 User 1 Year',
      'K7 Total Security 1 User 3 Years',
      'K7 Total Security 3 Users 3 Years',
      'K7 Total Security 10 Users 3 Years'
    ],
    'Guardian': [
      'Guardian Net Secure 1 User 1 Year',
      'Guardian Internet Security 1 User 1 Year',
      'Guardian Total Security 1 User 1 Year'
    ],
    'Kaspersky': [
      'Kaspersky Antivirus 1 User 1 Year',
      'Kaspersky Standard 1 Device 1 Year',
      'Kaspersky Internet Security 1 User 1 Year',
      'Kaspersky Plus 1 Device 1 Year',
      'Kaspersky Total Security 1 User 1 Year',
      'Kaspersky Premium 1 Device 1 Year'
    ],
    'ESET': [
      'ESET Nod32 1 User 1 Year',
      'ESET Internet Security 1 User 1 Year'
    ],
    'McAfee': [
      'McAfee Internet Security 1 User 1 Year',
      'McAfee Total Protection 1 User 1 Year'
    ],
    'Sample': [
      'Sample Software 1',
      'Sample Software 2'
    ]
  };

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleLogout = () => {
    setUser(null);
    if (setCart) setCart([]);
    if (setIsCartOpen) setIsCartOpen(false);
    setCurrentScreen('store');
    localStorage.removeItem('session_token');
    localStorage.removeItem('admin_session_token');
    localStorage.removeItem('customer_session_token');
    localStorage.removeItem('supabase_cart');
    addNotification('Signed Out', 'You have been securely signed out.', 'info');
  };

  return (
    <div className="w-full flex flex-col" id="customer-header-container">
      {/* 1. TOP INFORMATION BAR (Obsidian Slate Theme) */}
      <div className="bg-[#0B1220] text-white text-[11px] md:text-xs py-2 px-4 font-medium border-b border-slate-800/80" id="top-info-bar">
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-4">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Technical Help: <strong className="text-white font-mono tabular-nums">+91-8485865677</strong> | Sales: <strong className="text-white font-mono tabular-nums">+91-9764528777</strong> <span className="text-slate-400">(Mon - Sat, 11 AM - 7 PM)</span></span>
            </span>
          </div>
          <div className="flex items-center gap-5 font-medium text-slate-300 text-[10px] md:text-xs">
            <span className="flex items-center gap-1 hover:text-white transition-colors">
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
              <span>Instant Delivery</span>
            </span>
            <span className="flex items-center gap-1 hover:text-white transition-colors">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Genuine Keys</span>
            </span>
            <span className="flex items-center gap-1 hover:text-white transition-colors">
              <Shield className="w-3.5 h-3.5 text-sky-400" />
              <span>Secure Payment</span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. THE MAIN STORE HEADER */}
      <header className="relative z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 text-slate-900" id="customer-header">
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between min-h-[96px] sm:min-h-[124px] py-2 gap-4">
            
            {/* High Visibility Veerait Brand Logo */}
            <VeeraitLogo
              size="md"
              variant="light"
              subtitleText="STORE"
              onClick={() => { 
                setCurrentScreen('store'); 
                setSelectedCategory('all'); 
                setSearchQuery(''); 
                setSelectedSubcategory(null); 
                if (setSelectedProduct) setSelectedProduct(null);
              }}
            />

            {/* Integrated Search & Category Selection */}
            <div className="flex-1 max-w-2xl hidden md:flex items-center border border-slate-300 rounded-xl bg-slate-50/70 overflow-hidden shadow-xs focus-within:border-blue-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-600/15 transition-all">
              {/* Category Dropdown */}
              <div className="relative border-r border-slate-200 bg-white max-w-[210px]">
                <select
                  value={selectedSubcategory || 'all'}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCurrentScreen('store');
                    if (val === 'all') {
                      setSelectedCategory('all');
                      setSelectedSubcategory(null);
                    } else {
                      setSelectedCategory('all');
                      setSelectedSubcategory(val);
                    }
                    if (setSelectedProduct) setSelectedProduct(null);
                  }}
                  className="bg-transparent pl-4 pr-9 py-2.5 text-xs font-bold text-slate-700 outline-none appearance-none cursor-pointer hover:bg-slate-50 transition-colors w-full truncate"
                  id="category-header-select"
                >
                  <option value="all">All Categories</option>
                  {BRAND_CATEGORIES.map(cat => (
                    <option key={cat.slug} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-3.5 top-3.5 pointer-events-none" />
              </div>

              {/* Real-time Search Field Input */}
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (currentScreen !== 'store') {
                      setCurrentScreen('store');
                    }
                    if (setSelectedProduct) setSelectedProduct(null);
                  }}
                  placeholder="Search Office 2021, Windows 11 Pro, Quick Heal, Server..."
                  className="w-full bg-transparent pl-4 pr-10 py-2.5 text-xs text-slate-800 outline-none placeholder-slate-400 font-medium"
                  id="header-search-input"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-2.5 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Cobalt Search Button */}
              <button
                onClick={() => {
                  if (currentScreen !== 'store') setCurrentScreen('store');
                }}
                className="bg-[#0B1220] hover:bg-blue-600 text-white px-5 py-3 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                aria-label="Search"
              >
                <Search className="w-4.5 h-4.5 stroke-[2.5]" />
              </button>
            </div>

            {/* Header Rightside Actions (Login/Profile & Cart) */}
            <div className="flex items-center gap-3 flex-shrink-0" id="header-controls">
              




              {/* My Dashboard/Assets button - prominent if logged in as customer/reseller */}
              {user && user.role !== 'admin' && (
                <button
                  onClick={() => setCurrentScreen('dashboard')}
                  className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                    currentScreen === 'dashboard'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-600 font-extrabold shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                  id="header-user-dashboard-btn"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#7cb232]" />
                  My Dashboard
                </button>
              )}

              {/* Shopping Cart Trigger */}
              <button
                onClick={toggleCart}
                className="relative p-3 text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-sm cursor-pointer"
                aria-label="Shopping Cart"
                id="cart-trigger-btn"
              >
                <ShoppingCart className="w-4.5 h-4.5 text-slate-700" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ring-2 ring-white min-w-[18px] text-center animate-bounce">
                    {cartItemsCount}
                  </span>
                )}
              </button>

              {/* User Identity / Interactive Profile Popup */}
              {user ? (
                <div className="hidden sm:block relative" ref={profileDropdownRef} id="header-profile-dropdown-wrapper">
                  <button
                    type="button"
                    onClick={() => {
                      if (user.role === 'admin') {
                        setCurrentScreen('admin');
                      } else {
                        setIsProfileDropdownOpen((prev) => {
                          const next = !prev;
                          if (next && onRefreshAccount) {
                            onRefreshAccount();
                          }
                          return next;
                        });
                      }
                    }}
                    className={`flex items-center gap-2 bg-white hover:bg-slate-50 px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer shadow-xs ${
                      isProfileDropdownOpen ? 'border-[#7cb232] ring-2 ring-[#7cb232]/15' : 'border-slate-200'
                    }`}
                    aria-expanded={isProfileDropdownOpen}
                    aria-haspopup="menu"
                    id="header-profile-card"
                  >
                    <User className="w-4 h-4 text-slate-800 shrink-0" />
                    <span className="text-xs sm:text-[13px] font-bold text-slate-900 max-w-[140px] truncate">
                      {user.name || 'Account'}
                    </span>
                    {user.role !== 'admin' && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-600 transition-transform duration-150 shrink-0 ${
                          isProfileDropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                  </button>

                  {user.role !== 'admin' && isProfileDropdownOpen && (
                    <div
                      className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200/90 rounded-2xl shadow-[0_12px_36px_rgba(15,23,42,0.14)] overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150"
                      role="menu"
                      id="header-profile-popup"
                    >
                      {/* Greeting Header */}
                      <div className="px-4 py-3.5 border-b border-slate-100">
                        <p className="text-sm font-extrabold text-slate-900 truncate">
                          Hi, {user.name || (user.phone ? `+91 ${user.phone.replace(/\D/g, '').slice(-10)}` : 'Customer')} 👋
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                          Welcome back!
                        </p>
                      </div>

                      {/* Wallet Balances & Add Money */}
                      <div className="px-4 py-3 space-y-2.5 border-b border-slate-100">
                        <div
                          onClick={() => {
                            setIsProfileDropdownOpen(false);
                            setCurrentScreen('cashback-wallet');
                          }}
                          className="flex items-center justify-between gap-2 text-xs cursor-pointer hover:bg-amber-50/70 -mx-1.5 px-1.5 py-1 rounded-lg transition-colors"
                        >
                          <span className="flex items-center gap-2 text-slate-700 font-semibold">
                            <Coins className="w-4 h-4 text-amber-500 shrink-0" />
                            Cashback Balance
                          </span>
                          <span className="font-extrabold text-[#6da11a] font-sans whitespace-nowrap">
                            Rs {Number(cashbackBalance || 0).toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div
                          onClick={() => {
                            setIsProfileDropdownOpen(false);
                            setCurrentScreen('prepaid-wallet');
                          }}
                          className="flex items-center justify-between gap-2 text-xs cursor-pointer hover:bg-slate-50 -mx-1.5 px-1.5 py-1 rounded-lg transition-colors"
                        >
                          <span className="flex items-center gap-2 text-slate-700 font-semibold">
                            <Wallet className="w-4 h-4 text-slate-500 shrink-0" />
                            Prepaid Balance
                          </span>
                          <span className="font-extrabold text-[#6da11a] font-sans whitespace-nowrap">
                            Rs {Number(walletBalance || 0).toLocaleString('en-IN')}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileDropdownOpen(false);
                            if (onOpenAddMoney) {
                              onOpenAddMoney();
                            } else {
                              setCurrentScreen('prepaid-wallet');
                            }
                          }}
                          className="w-full py-2 px-3 rounded-lg bg-[#79ad1e] hover:bg-[#679418] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
                          <span>Add Money</span>
                        </button>
                      </div>

                      {/* Navigation Links */}
                      <div className="py-1.5 border-b border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileDropdownOpen(false);
                            if (onOpenMyOrders) {
                              onOpenMyOrders();
                            } else {
                              setCurrentScreen('dashboard');
                            }
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 flex items-center gap-2.5 transition-colors cursor-pointer"
                          role="menuitem"
                        >
                          <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                          <span>My Orders</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileDropdownOpen(false);
                            if (onOpenProfile) {
                              onOpenProfile();
                            } else {
                              setCurrentScreen('dashboard');
                            }
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 flex items-center gap-2.5 transition-colors cursor-pointer"
                          role="menuitem"
                        >
                          <User className="w-4 h-4 text-slate-500 shrink-0" />
                          <span>My Profile</span>
                        </button>
                      </div>

                      {/* Logout */}
                      <div className="py-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileDropdownOpen(false);
                            handleLogout();
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                          role="menuitem"
                        >
                          <LogOut className="w-4 h-4 text-red-600 shrink-0" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setIsAuthOpen(true)}
                  className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all border border-slate-250 cursor-pointer"
                  id="login-dialog-btn"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  <span>Login / Register</span>
                </button>
              )}

              {/* Mobile menu trigger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-slate-200 rounded-lg"
                id="mobile-menu-trigger"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

            </div>
          </div>
        </div>
      </header>

      {/* 2.5. LOGGED-IN CUSTOMER DASHBOARD WIDGET BAR (Displayed above menu whenever customer is logged in) */}
      {user && user.role !== 'admin' && (
        <div className="bg-slate-50/90 border-b border-slate-200/80 py-2.5 px-4 sm:px-6 lg:px-10 font-sans" id="customer-logged-in-widget-bar">
          <div className="w-full max-w-[1920px] mx-auto bg-white border border-slate-200/90 rounded-2xl p-2.5 sm:p-3.5 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
              
              {/* Box 1: Welcome back! */}
              <div className="bg-slate-50/70 border border-slate-100/90 rounded-xl p-2.5 sm:p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-100/80 text-emerald-600 flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-slate-500 font-medium leading-none">Welcome back!</p>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-800 mt-1 truncate">
                    Hi, {user.name || (user.phone ? `+91 ${user.phone.replace(/\D/g, '').slice(-10)}` : 'Customer')}
                  </p>
                </div>
              </div>

              {/* Box 2: Cash Back Wallet (click card to open Cash Back Wallet Statement) */}
              <div
                onClick={() => setCurrentScreen('cashback-wallet')}
                className="bg-slate-50/70 border border-slate-100/90 hover:border-amber-200 hover:bg-amber-50/40 rounded-xl p-2.5 sm:p-3 flex items-center gap-3 cursor-pointer transition-all group"
              >
                <div className="w-9 h-9 rounded-full bg-amber-100/80 text-amber-500 flex items-center justify-center shrink-0 group-hover:bg-amber-200/80 transition-colors">
                  <Coins className="w-5 h-5 text-amber-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-slate-500 font-medium leading-none">Cash Back Wallet</p>
                  <p className="text-sm sm:text-base font-black text-slate-900 mt-1 font-sans">
                    ₹{cashbackBalance.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {/* Box 3: Prepaid Balance (click card to open Prepaid Card Statement) */}
              <div
                onClick={() => setCurrentScreen('prepaid-wallet')}
                className="bg-slate-50/70 border border-slate-100/90 hover:border-emerald-200 hover:bg-emerald-50/30 rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-2 cursor-pointer transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-emerald-100/80 text-emerald-600 flex items-center justify-center shrink-0">
                    <Wallet className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-500 font-medium leading-none">Prepaid Balance</p>
                    <p className="text-sm sm:text-base font-black text-slate-900 mt-1 font-sans">
                      ₹{walletBalance.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onOpenAddMoney) {
                      onOpenAddMoney();
                    } else {
                      setCurrentScreen('prepaid-wallet');
                    }
                  }}
                  className="border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-extrabold text-[10px] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md transition-all shadow-2xs cursor-pointer shrink-0"
                >
                  + Add Money
                </button>
              </div>

              {/* Box 4: My Orders */}
              <div 
                onClick={() => {
                  if (onOpenMyOrders) {
                    onOpenMyOrders();
                  } else {
                    setCurrentScreen('dashboard');
                  }
                }}
                className="bg-slate-50/70 border border-slate-100/90 hover:border-blue-200 hover:bg-blue-50/40 rounded-xl p-2.5 sm:p-3 flex items-center gap-3 cursor-pointer transition-all group"
              >
                <div className="w-9 h-9 rounded-full bg-blue-100/80 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-200/80 transition-colors">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-slate-500 font-medium leading-none">My Orders</p>
                  <p className="text-xs font-bold text-slate-800 group-hover:text-blue-600 mt-1 transition-colors">
                    View & Track
                  </p>
                </div>
              </div>

              {/* Box 5: My Profile */}
              <div 
                onClick={() => {
                  if (onOpenProfile) {
                    onOpenProfile();
                  } else {
                    setCurrentScreen('dashboard');
                  }
                }}
                className="bg-slate-50/70 border border-slate-100/90 hover:border-cyan-200 hover:bg-cyan-50/40 rounded-xl p-2.5 sm:p-3 flex items-center gap-3 cursor-pointer transition-all group"
              >
                <div className="w-9 h-9 rounded-full bg-cyan-100/80 text-cyan-500 flex items-center justify-center shrink-0 group-hover:bg-cyan-200/80 transition-colors">
                  <User className="w-5 h-5 text-cyan-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-slate-500 font-medium leading-none">My Profile</p>
                  <p className="text-xs font-bold text-slate-800 group-hover:text-cyan-600 mt-1 transition-colors">
                    View & Edit
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* 3. HORIZONTAL CATEGORY MENU */}
      <div className="bg-[#0B1220] border-b border-slate-800 text-white text-xs py-2 relative z-30" id="category-menu">
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col gap-2">
          
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 w-full min-w-0">
              
              {/* Static Controls */}
              <div className="flex items-center gap-1.5 shrink-0 relative">
                
                <button
                  onClick={() => { 
                    setCurrentScreen('store'); 
                    setSelectedCategory('all'); 
                    setSearchQuery(''); 
                    setSelectedSubcategory(null); 
                    if (setSelectedProduct) setSelectedProduct(null);
                    setIsCategoryDropdownOpen(false);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold text-xs transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                    currentScreen === 'store' && !selectedSubcategory && selectedCategory === 'all' && searchQuery === ''
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'hover:text-white text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Home className="w-4 h-4 text-sky-300" />
                  <span>Home</span>
                </button>

                <div className="relative shrink-0">
                  <button
                    onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer border whitespace-nowrap ${
                      isCategoryDropdownOpen || selectedSubcategory
                        ? 'bg-emerald-600 border-emerald-500 text-white shadow-sm'
                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-emerald-300 hover:text-white'
                    }`}
                  >
                    <Menu className="w-4 h-4" />
                    <span>Categories</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isCategoryDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isCategoryDropdownOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setIsCategoryDropdownOpen(false)} 
                      />
                      <div className="absolute left-0 top-full mt-2 w-80 sm:w-[480px] max-h-[75vh] overflow-y-auto bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-3 z-50 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        <div className="col-span-1 sm:col-span-2 px-2 py-1.5 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
                          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Software Catalog</span>
                          <span className="text-[10px] text-emerald-400 font-mono font-bold">{BRAND_CATEGORIES.length} Suites</span>
                        </div>
                        
                        <button
                          onClick={() => {
                            setCurrentScreen('store');
                            setSelectedSubcategory(null);
                            setSelectedCategory('all');
                            setIsCategoryDropdownOpen(false);
                          }}
                          className={`col-span-1 sm:col-span-2 flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all text-left ${
                            !selectedSubcategory 
                              ? 'bg-blue-600/20 text-sky-300 border border-blue-500/30' 
                              : 'text-slate-200 hover:bg-slate-800/80'
                          }`}
                        >
                          <div className="w-6 h-6 rounded-lg bg-blue-500/20 flex items-center justify-center shrink-0">
                            <Home className="w-3.5 h-3.5 text-sky-300" />
                          </div>
                          <div>
                            <span className="block leading-tight font-bold">All Software Licenses</span>
                            <span className="text-[10px] text-slate-400 font-normal">Show full software catalogue</span>
                          </div>
                        </button>

                        {BRAND_CATEGORIES.map((cat) => {
                          const isActive = selectedSubcategory === cat.name;
                          return (
                            <button
                              key={cat.slug}
                              onClick={() => {
                                setCurrentScreen('store');
                                setSelectedSubcategory(isActive ? null : cat.name);
                                setSelectedCategory('all');
                                setSearchQuery('');
                                if (setSelectedProduct) setSelectedProduct(null);
                                setIsCategoryDropdownOpen(false);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold transition-all text-left ${
                                isActive 
                                  ? 'bg-blue-600 text-white shadow' 
                                  : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                              }`}
                            >
                              <span className="w-6 h-6 flex items-center justify-center shrink-0 rounded bg-white p-0.5 overflow-hidden [&_img]:w-5 [&_img]:h-5 [&_img]:object-contain [&_img]:rotate-0 [&_img]:m-0">
                                {cat.logo}
                              </span>
                              <span className="truncate">{cat.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>

              </div>

              {/* Scrollable Horizontal Tabs Row */}
              <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none py-0.5 min-w-0 flex-1">
                {BRAND_CATEGORIES.map((category) => {
                  const isActive = selectedSubcategory === category.name;
                  return (
                    <button
                      key={category.slug}
                      onClick={() => { 
                        setCurrentScreen('store'); 
                        setSelectedSubcategory(isActive ? null : category.name);
                        setSelectedCategory('all');
                        setSearchQuery('');
                        if (setSelectedProduct) setSelectedProduct(null);
                        setIsCategoryDropdownOpen(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                        isActive
                          ? 'bg-white text-slate-950 font-bold shadow-sm'
                          : 'text-slate-300 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <span className="w-5 h-5 flex items-center justify-center shrink-0 rounded bg-white/95 p-0.5 overflow-hidden [&_img]:w-4 [&_img]:h-4 [&_img]:object-contain [&_img]:rotate-0 [&_img]:m-0">
                        {category.logo}
                      </span>
                      <span>{category.name}</span>
                    </button>
                  );
                })}
              </div>

            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              {user && user.role !== 'admin' && (
                <button
                  onClick={() => setCurrentScreen('dashboard')}
                  className={`px-3 py-1.5 rounded text-xs font-bold hover:text-white hover:bg-white/5 transition-all cursor-pointer ${
                    currentScreen === 'dashboard' ? 'text-white bg-white/10' : 'text-slate-300'
                  }`}
                >
                  My Assets
                </button>
              )}
              {isActiveReseller && (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentScreen('b2b-dashboard');
                    if (setSelectedProduct) setSelectedProduct(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  id="header-b2b-partner-btn"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap border ${
                    currentScreen === 'b2b-dashboard'
                      ? 'bg-emerald-500 border-emerald-400 text-white shadow-sm'
                      : 'bg-emerald-600/20 border-emerald-400/50 text-emerald-300 hover:bg-emerald-600/30'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>B2B Dashboard</span>
                </button>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Navigation Drawer Overlay (Matching pcdealsindia.com screenshot) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-start animate-in fade-in duration-200">
          <div 
            className="fixed inset-0" 
            onClick={() => setMobileMenuOpen(false)} 
          />
          <div className="relative w-full max-w-[340px] bg-white h-full max-h-screen overflow-y-auto flex flex-col shadow-2xl z-10 border-r border-slate-200 animate-in slide-in-from-left duration-200">
            
            {/* Header: Menu + Close X Button */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-20">
              <h2 className="text-xl font-extrabold text-slate-900 font-sans tracking-tight">Menu</h2>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 border border-slate-200 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 space-y-4 flex-1 overflow-y-auto">

              {/* Search Bar */}
              <div className="relative w-full border border-slate-250 rounded-xl bg-slate-50 overflow-hidden shadow-2xs flex">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (currentScreen !== 'store') {
                      setCurrentScreen('store');
                    }
                  }}
                  placeholder="Search products..."
                  className="w-full bg-transparent pl-3 pr-8 py-2 text-xs text-slate-800 outline-none placeholder-slate-400"
                />
                <Search className="w-4 h-4 text-slate-400 my-auto mx-2" />
              </div>

              {/* Browse Categories Card (Matching pcdealsindia.com) */}
              <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
                <div className="px-4 py-3 bg-slate-50/70 border-b border-slate-100 font-extrabold text-slate-800 text-xs sm:text-sm tracking-tight uppercase">
                  Browse Categories
                </div>

                <div className="divide-y divide-slate-100">
                  {/* 1. Home */}
                  <button
                    onClick={() => {
                      setCurrentScreen('store');
                      setSelectedCategory('all');
                      setSearchQuery('');
                      setSelectedSubcategory(null);
                      if (setSelectedProduct) setSelectedProduct(null);
                      setMobileMenuOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 text-left transition-colors hover:bg-slate-50/80 ${
                      currentScreen === 'store' && !selectedSubcategory && selectedCategory === 'all' && searchQuery === ''
                        ? 'bg-amber-50/60 text-amber-700 font-black'
                        : 'text-slate-800 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Home className="w-4 h-4 text-amber-500 shrink-0" />
                      <span className="text-xs sm:text-sm font-bold">Home</span>
                    </div>
                  </button>

                  {/* 2. Brand Categories */}
                  {BRAND_CATEGORIES.map((cat) => {
                    const isActive = selectedSubcategory === cat.name;
                    const subitems = SUBCATEGORIES_MAP[cat.name];
                    const isExpanded = expandedCategory === cat.name;

                    return (
                      <div key={cat.slug} className="block">
                        <div className={`flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-slate-50/80 ${
                          isActive ? 'bg-emerald-50/80 text-emerald-700' : 'text-slate-800'
                        }`}>
                          
                          {/* Category Name & Icon click */}
                          <button
                            onClick={() => {
                              setCurrentScreen('store');
                              setSelectedSubcategory(isActive ? null : cat.name);
                              setSelectedCategory('all');
                              setSearchQuery('');
                              if (setSelectedProduct) setSelectedProduct(null);
                              setMobileMenuOpen(false);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="flex items-center gap-3 text-left flex-1 min-w-0 pr-2 cursor-pointer"
                          >
                            <span className="w-6 h-6 flex items-center justify-center shrink-0 rounded bg-slate-50 border border-slate-200 p-0.5 overflow-hidden [&_img]:w-4 [&_img]:h-4 [&_img]:object-contain [&_img]:rotate-0 [&_img]:m-0">
                              {cat.logo}
                            </span>
                            <span className="text-xs sm:text-sm font-bold truncate">{cat.name}</span>
                          </button>

                          {/* Plus / Minus Expand Button for Subcategories */}
                          {subitems && subitems.length > 0 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedCategory(isExpanded ? null : cat.name);
                              }}
                              className="p-1 border border-slate-200 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all shrink-0 cursor-pointer"
                              title={isExpanded ? "Collapse" : "Expand subcategories"}
                            >
                              {isExpanded ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                            </button>
                          )}
                        </div>

                        {/* Expandable Subcategories List */}
                        {subitems && isExpanded && (
                          <div className="bg-slate-50/80 border-t border-b border-slate-100 py-1 px-3 space-y-0.5 animate-in fade-in duration-150">
                            {subitems.map((sub) => (
                              <button
                                key={sub}
                                onClick={() => {
                                  setCurrentScreen('store');
                                  setSearchQuery(sub);
                                  setSelectedCategory('all');
                                  if (setSelectedProduct) setSelectedProduct(null);
                                  setMobileMenuOpen(false);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="w-full text-left pl-8 pr-3 py-1.5 text-[11px] font-medium text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/50 rounded-lg transition-colors flex items-center justify-between"
                              >
                                <span>{sub}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Navigation Links */}
              <div className="pt-2 border-t border-slate-100 space-y-1">
                {isActiveReseller && (
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentScreen('b2b-dashboard');
                      if (setSelectedProduct) setSelectedProduct(null);
                      setSelectedSubcategory(null);
                      setMobileMenuOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-emerald-600" />
                    <span>B2B Dealer Dashboard</span>
                  </button>
                )}

                <button
                  onClick={() => { setCurrentScreen('about'); if (setSelectedProduct) setSelectedProduct(null); setSelectedSubcategory(null); setMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
                    currentScreen === 'about' ? 'bg-emerald-50 text-emerald-600' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <User className="w-4 h-4 text-emerald-600" />
                  <span>About Us (Veera Computer)</span>
                </button>

                <button
                  onClick={() => { setCurrentScreen('contact'); if (setSelectedProduct) setSelectedProduct(null); setSelectedSubcategory(null); setMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
                    currentScreen === 'contact' ? 'bg-emerald-50 text-emerald-600' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Phone className="w-4 h-4 text-emerald-600" />
                  <span>Contact Us</span>
                </button>

                <button
                  onClick={() => { setCurrentScreen('privacy'); if (setSelectedProduct) setSelectedProduct(null); setSelectedSubcategory(null); setMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
                    currentScreen === 'privacy' ? 'bg-emerald-50 text-emerald-600' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Shield className="w-4 h-4 text-emerald-600" />
                  <span>Privacy Policy & Security</span>
                </button>

                <button
                  onClick={() => { setCurrentScreen('shipping'); if (setSelectedProduct) setSelectedProduct(null); setSelectedSubcategory(null); setMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
                    currentScreen === 'shipping' ? 'bg-emerald-50 text-emerald-600' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Truck className="w-4 h-4 text-emerald-600" />
                  <span>Refund & Cancellation Policy</span>
                </button>

                <button
                  onClick={() => { setCurrentScreen('terms'); if (setSelectedProduct) setSelectedProduct(null); setSelectedSubcategory(null); setMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
                    currentScreen === 'terms' ? 'bg-emerald-50 text-emerald-600' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span>Terms & Conditions</span>
                </button>
              </div>

              {/* User Account State */}
              {user ? (
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800">{user.name}</p>
                    <p className="text-[10px] text-blue-600 font-mono">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                    className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="pt-3 border-t border-slate-200">
                  <button
                    onClick={() => { setIsAuthOpen(true); setMobileMenuOpen(false); }}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1.5 shadow-sm shadow-blue-200 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    Sign In to Your Account
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
