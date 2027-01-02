/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef, Suspense, lazy } from 'react';
import { Product, Order, Coupon, PromoBanner, LicenseKey, AppNotification, LicenseHistoryEntry, Category, B2BReseller, WalletTransaction, DealerSettings } from './types';
import { INITIAL_PRODUCTS, INITIAL_COUPONS, INITIAL_BANNERS, INITIAL_LICENSE_KEYS, INITIAL_CATEGORIES, CATALOG_VERSION } from './data/initialData';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { isDummyOrTestOrder } from './utils/salesFilter';
import { DEFAULT_DEALER_SETTINGS, computeCashbackBalance, sanitizeDealerSettings } from './utils/dealerSettings';

import CustomerHeader from './components/CustomerHeader';
import CustomerWebsite from './components/CustomerWebsite';
import SecurityGuard from './components/SecurityGuard';
import { Bell, X, ShieldCheck, Heart, ShieldAlert } from 'lucide-react';

const CustomerDashboard = lazy(() => import('./components/CustomerDashboard'));
const AdminPanel = lazy(() => import('./components/AdminPanel'));
const OrderTracking = lazy(() => import('./components/OrderTracking'));
const AuthModal = lazy(() => import('./components/AuthModal'));
const AdminAuthModal = lazy(() => import('./components/AdminAuthModal'));
const B2bSignup = lazy(() => import('./components/B2bSignup'));
const B2BDashboard = lazy(() => import('./components/B2BDashboard'));
const PrepaidWalletModal = lazy(() => import('./components/PrepaidWalletModal'));
const PrepaidCardStatement = lazy(() => import('./components/PrepaidCardStatement'));
const CashbackWalletStatement = lazy(() => import('./components/CashbackWalletStatement'));

function ToastItem({ notif, onClose }: { notif: AppNotification; onClose: () => void; key?: string }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [notif.id, onClose]);

  return (
    <div
      className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xl flex items-start gap-3 animate-in slide-in-from-bottom duration-150 relative overflow-hidden"
    >
      {/* Status Colored Sidebar strip */}
      <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
        notif.type === 'success' ? 'bg-green-500' :
        notif.type === 'error' ? 'bg-red-500' :
        notif.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
      }`} />

      <div className="flex-1 min-w-0 pl-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900">{notif.title}</span>
          <span className="text-[9px] text-slate-400 font-mono">{notif.timestamp}</span>
        </div>
        <p className="text-[11px] text-slate-600 mt-1 leading-normal">{notif.message}</p>
      </div>

      <button
        onClick={onClose}
        className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-all flex-shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function parseStateFromUrl(productList: Product[] = []) {
  try {
    const rawPath = window.location.pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
    const rawHash = window.location.hash.toLowerCase().replace(/^#+/, '');
    const params = new URLSearchParams(window.location.search);
    
    let screen: 'store' | 'dashboard' | 'admin' | 'tracking' | 'b2b-signup' | 'b2b-dashboard' | 'prepaid-wallet' | 'cashback-wallet' | 'about' | 'contact' | 'privacy' | 'shipping' | 'terms' | 'refund' = 'store';
    let category: 'all' | 'software' = 'all';
    let subcategory: string | null = null;
    let selectedProduct: Product | null = null;

    const pageParam = (params.get('page') || params.get('screen') || '').toLowerCase();

    // Route detection flags — Admin panel is strictly accessible via secret /70733admin URL
    const isAdminPath =
      rawPath === '70733admin' ||
      rawPath === '70733admin/login' ||
      rawHash === '70733admin' ||
      rawHash === '70733admin/login' ||
      pageParam === '70733admin';

    const isAdminLogin =
      rawPath === '70733admin/login' ||
      rawHash === '70733admin/login';

    const isLogin =
      isAdminLogin ||
      rawPath === 'login' ||
      rawHash === 'login' ||
      pageParam === 'login' ||
      params.has('login') || params.has('auth');

    const isAdmin = isAdminPath;

    // Terms & Conditions and Disclaimer detection (PhonePe T&C URL matching)
    const isTerms = 
      rawPath === 'terms' || rawPath === 'terms-and-conditions' || rawPath === 'terms-conditions' || rawPath === 'terms.html' || 
      rawPath === 'tc' || rawPath === 't&c' || rawPath === 't%26c' || rawPath === 't-and-c' || rawPath === 't-c' ||
      rawPath === 'disclaimer' || rawPath === 'disclaimer.html' ||
      rawHash === 'terms' || rawHash === 'terms-and-conditions' || rawHash === 'terms-conditions' || rawHash === 'disclaimer' || 
      rawHash === 'tc' || rawHash === 't&c' || rawHash === 't%26c' || rawHash === 't-and-c' || rawHash === 't-c' ||
      pageParam === 'terms' || pageParam === 'terms-and-conditions' || pageParam === 'terms-conditions' || pageParam === 'disclaimer' || 
      pageParam === 'tc' || pageParam === 't&c' || pageParam === 't%26c' || pageParam === 't-and-c' ||
      params.has('terms') || params.has('disclaimer') || params.has('tc') || params.has('t&c') || params.has('t%26c');

    // Refund & Cancellation Policy detection (PhonePe refund_policy URL matching)
    const isRefund =
      rawPath === 'refund' || rawPath === 'refunds' || rawPath === 'refund-policy' || rawPath === 'refund_policy' || rawPath === 'refund.html' || rawPath === 'refund_policy.html' ||
      rawPath === 'cancellation' || rawPath === 'cancellation-policy' || rawPath === 'cancellation_policy' || rawPath === 'cancellation.html' || rawPath === 'refund-and-cancellation' ||
      rawHash === 'refund' || rawHash === 'refunds' || rawHash === 'refund-policy' || rawHash === 'refund_policy' || rawHash === 'cancellation' || rawHash === 'cancellation-policy' || rawHash === 'cancellation_policy' ||
      pageParam === 'refund' || pageParam === 'refunds' || pageParam === 'refund-policy' || pageParam === 'refund_policy' || pageParam === 'cancellation' || pageParam === 'cancellation-policy' || pageParam === 'cancellation_policy' ||
      params.has('refund') || params.has('refund_policy') || params.has('refund-policy') || params.has('cancellation') || params.has('cancellation_policy');

    // Privacy Policy detection (PhonePe privacy_policy URL matching)
    const isPrivacy = 
      rawPath === 'privacy' || rawPath === 'privacy-policy' || rawPath === 'privacy_policy' || rawPath === 'privacy.html' || rawPath === 'privacy-policy.html' || rawPath === 'privacy_policy.html' ||
      rawHash === 'privacy' || rawHash === 'privacy-policy' || rawHash === 'privacy_policy' ||
      pageParam === 'privacy' || pageParam === 'privacy-policy' || pageParam === 'privacy_policy' ||
      params.has('privacy') || params.has('privacy-policy') || params.has('privacy_policy');

    // Shipping Policy detection (PhonePe shipping_policy URL matching)
    const isShipping = 
      rawPath === 'shipping' || rawPath === 'shipping-policy' || rawPath === 'shipping_policy' || rawPath === 'shipping.html' || rawPath === 'shipping-policy.html' || rawPath === 'shipping_policy.html' || 
      rawPath === 'delivery' || rawPath === 'delivery-policy' || rawPath === 'delivery_policy' ||
      rawHash === 'shipping' || rawHash === 'shipping-policy' || rawHash === 'shipping_policy' || rawHash === 'delivery' ||
      pageParam === 'shipping' || pageParam === 'shipping-policy' || pageParam === 'shipping_policy' || pageParam === 'delivery' ||
      params.has('shipping') || params.has('shipping-policy') || params.has('shipping_policy') || params.has('delivery');

    // About Us detection
    const isAbout = 
      rawPath === 'about' || rawPath === 'about-us' || rawPath === 'about.html' || rawPath === 'about-us.html' ||
      rawHash === 'about' || rawHash === 'about-us' ||
      pageParam === 'about' || pageParam === 'about-us' ||
      params.has('about');

    // Contact Us detection
    const isContact = 
      rawPath === 'contact' || rawPath === 'contact-us' || rawPath === 'contact.html' || rawPath === 'contact-us.html' ||
      rawHash === 'contact' || rawHash === 'contact-us' ||
      pageParam === 'contact' || pageParam === 'contact-us' ||
      params.has('contact');

    // B2B Dashboard detection
    const isB2BDashboard =
      rawPath === 'b2b-dashboard' || rawPath === 'dealer-dashboard' || rawPath === 'dealer' ||
      rawHash === 'b2b-dashboard' || pageParam === 'b2b-dashboard';

    // B2B Signup detection
    const isB2B = 
      rawPath === 'b2b' || rawPath === 'b2b-signup' || rawPath === 'reseller' ||
      rawHash === 'b2b' || rawHash === 'b2b-signup' ||
      pageParam === 'b2b' || pageParam === 'b2b-signup' ||
      params.has('b2b');

    // Tracking detection
    const isTracking = 
      rawPath === 'tracking' || rawPath === 'track' || rawPath === 'order-tracking' ||
      rawHash === 'tracking' || rawHash === 'track' ||
      pageParam === 'tracking' || pageParam === 'track' ||
      params.has('tracking');

    // Prepaid Card Statement detection
    const isPrepaidWallet =
      rawPath === 'prepaid-wallet-transactions' ||
      rawPath === 'prepaid-wallet' ||
      rawPath === 'wallet-statement' ||
      rawHash === 'prepaid-wallet-transactions' ||
      rawHash === 'prepaid-wallet' ||
      pageParam === 'prepaid-wallet-transactions' ||
      pageParam === 'prepaid-wallet';

    // Cash Back Wallet Statement detection (/wallet matching pcdealsindia.com/wallet)
    const isCashbackWallet =
      rawPath === 'wallet' ||
      rawPath === 'cashback-wallet' ||
      rawHash === 'wallet' ||
      rawHash === 'cashback-wallet' ||
      pageParam === 'wallet' ||
      pageParam === 'cashback-wallet';

    // Dashboard detection
    const isDashboard = rawPath === 'dashboard' || rawHash === 'dashboard' || pageParam === 'dashboard' || params.has('dashboard');

    if (isTerms) screen = 'terms';
    else if (isRefund) screen = 'refund';
    else if (isPrivacy) screen = 'privacy';
    else if (isShipping) screen = 'shipping';
    else if (isAbout) screen = 'about';
    else if (isContact) screen = 'contact';
    else if (isCashbackWallet) screen = 'cashback-wallet';
    else if (isPrepaidWallet) screen = 'prepaid-wallet';
    else if (isB2BDashboard) screen = 'b2b-dashboard';
    else if (isB2B) screen = 'b2b-signup';
    else if (isTracking) screen = 'tracking';
    else if (isAdmin) screen = 'admin';
    else if (isDashboard) screen = 'dashboard';

    // Category parsing
    const catParam = (params.get('category') || params.get('cat') || '').toLowerCase();
    if (catParam === 'software') {
      category = 'software';
    } else if (rawHash.includes('software')) {
      category = 'software';
    }

    // Subcategory parsing
    const subParam = params.get('subcategory') || params.get('sub');
    if (subParam) {
      subcategory = subParam;
    }

    // Product parsing
    const prodIdParam = params.get('product') || params.get('prod') || params.get('id');
    if (prodIdParam && productList.length > 0) {
      const found = productList.find(p => p.id.toLowerCase() === prodIdParam.toLowerCase());
      if (found) selectedProduct = found;
    }

    // If navigating directly to admin route and not logged in as admin, trigger admin login modal
    const shouldOpenAuth = isLogin || (isAdmin && !isAdminLogin);
    const shouldBeAdminAuth = isAdminLogin || isAdmin;

    return { screen, category, subcategory, selectedProduct, isAuthOpen: shouldOpenAuth, authModalIsAdmin: shouldBeAdminAuth };
  } catch {
    return { screen: 'store' as const, category: 'all' as const, subcategory: null, selectedProduct: null, isAuthOpen: false, authModalIsAdmin: false };
  }
}

export default function App() {
  const initialParsed = parseStateFromUrl(INITIAL_PRODUCTS);

  const [currentScreen, setCurrentScreen] = useState<'store' | 'dashboard' | 'admin' | 'tracking' | 'b2b-signup' | 'b2b-dashboard' | 'prepaid-wallet' | 'cashback-wallet' | 'about' | 'contact' | 'privacy' | 'shipping' | 'terms' | 'refund'>(() => {
    return initialParsed.screen;
  });
  const [user, setUserState] = useState<{ email: string; name: string; phone?: string; id?: string; address?: string; role?: string; gstNo?: string; company?: string; alternateMobile?: string; city?: string; state?: string; pin?: string } | null>(() => {
    try {
      const saved = localStorage.getItem('supabase_user_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWalletTopupOpen, setIsWalletTopupOpen] = useState(false);
  const [dashboardTabRequest, setDashboardTabRequest] = useState<{
    tab: 'overview' | 'profile' | 'orders' | 'licenses' | 'hardware' | 'downloads' | 'payments' | 'whatsapp' | 'b2b';
    nonce: number;
  } | null>(null);
  const serverReadyRef = React.useRef(false);
  const sessionExpiredNotifiedRef = React.useRef<string>('');

  const openMyOrdersHistory = useCallback(() => {
    setDashboardTabRequest({ tab: 'orders', nonce: Date.now() });
    setCurrentScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openMyProfile = useCallback(() => {
    setDashboardTabRequest({ tab: 'profile', nonce: Date.now() });
    setCurrentScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Automatically clear shopping bag and close cart whenever user signs out or session is null
  useEffect(() => {
    if (!user) {
      setCart([]);
      setIsCartOpen(false);
      try {
        localStorage.removeItem('supabase_cart');
      } catch (e) {
        console.error('Error clearing cart on signout:', e);
      }
    }
  }, [user]);

  const normalizeClientUser = (raw: any) => {
    if (!raw) return raw;
    const company = raw.company || raw.businessName || raw.business_name || '';
    const gstNo = raw.gstNo || raw.gstNumber || raw.gst_number || '';
    const pin = raw.pin || raw.pinCode || raw.pin_code || '';
    const alternateMobile = raw.alternateMobile || raw.alternatePhone || raw.alternate_phone || '';
    return {
      ...raw,
      name: raw.name || raw.full_name || (raw.phone ? `Customer (+91 ${String(raw.phone).replace(/\D/g, '').slice(-10)})` : 'Customer'),
      phone: raw.phone || raw.phone_number || '',
      company,
      businessName: company,
      gstNo,
      gstNumber: gstNo,
      pin,
      pinCode: pin,
      city: raw.city || '',
      state: raw.state || '',
      address: raw.address || '',
      alternateMobile,
      alternatePhone: alternateMobile,
    };
  };

  const setUser = (newUser: { email: string; name: string; phone?: string; id?: string; address?: string; role?: string; gstNo?: string; company?: string; alternateMobile?: string; city?: string; state?: string; pin?: string } | null | ((prev: any) => any)) => {
    if (newUser === null) {
      localStorage.removeItem('supabase_user_session');
      localStorage.removeItem('customer_user');
      localStorage.removeItem('session_token');
      localStorage.removeItem('customer_session_token');
      localStorage.removeItem('admin_session_token');
      localStorage.removeItem('supabase_cart');
      setCart([]);
      setIsCartOpen(false);
      setUserState(null);
      return;
    }
    setUserState(prev => {
      const rawUpdated = typeof newUser === 'function' ? newUser(prev) : newUser;
      const updated = normalizeClientUser(rawUpdated);
      if (updated) {
        localStorage.setItem('supabase_user_session', JSON.stringify(updated));
        if (updated.role !== 'admin') {
          localStorage.setItem('customer_user', JSON.stringify(updated));
        }
      } else {
        localStorage.removeItem('supabase_user_session');
        localStorage.removeItem('customer_user');
        localStorage.removeItem('session_token');
        localStorage.removeItem('customer_session_token');
        localStorage.removeItem('admin_session_token');
        localStorage.removeItem('supabase_cart');
        setCart([]);
        setIsCartOpen(false);
      }
      return updated;
    });
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'software' | 'hardware'>(() => {
    return initialParsed.category;
  });
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(() => {
    return initialParsed.subcategory;
  });

  // Authentication & Add-to-cart intercepts state
  const [isAuthOpen, setIsAuthOpen] = useState(() => initialParsed.isAuthOpen);
  const [authModalIsAdmin, setAuthModalIsAdmin] = useState(() => initialParsed.authModalIsAdmin);

  const handleSetIsAuthOpen = (isOpen: boolean, isAdmin?: boolean) => {
    setIsAuthOpen(isOpen);
    if (isOpen) {
      setAuthModalIsAdmin(!!isAdmin);
    } else {
      setAuthModalIsAdmin(false);
    }
  };
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(() => {
    return initialParsed.selectedProduct;
  });

  // Core database states (Server/MySQL is the sole source of truth — no localStorage persistence)
  const [products, setProductsState] = useState<Product[]>(INITIAL_PRODUCTS);

  // Ensure currently opened selectedProduct stays synchronized with products array price updates
  useEffect(() => {
    if (selectedProduct) {
      const match = products.find(p => p.id === selectedProduct.id);
      if (match && match.price !== selectedProduct.price) {
        setSelectedProduct(match);
      }
    }
  }, [products]);

  const [coupons, setCouponsState] = useState<Coupon[]>(INITIAL_COUPONS);

  // History & Back/Forward Navigation tracking
  const isPopStateRef = React.useRef(false);
  const isInitialRender = React.useRef(true);

  // Dynamically update document title based on current screen, modal, category, or product
  useEffect(() => {
    if (isAuthOpen) {
      document.title = authModalIsAdmin ? 'Admin Login - Veera Computers' : 'Login - Veera Computers';
    } else if (selectedProduct) {
      document.title = `${selectedProduct.name} - Veera Computers`;
    } else if (currentScreen === 'store') {
      if (selectedSubcategory) {
        document.title = `Shop - ${selectedSubcategory} - Veera Computers`;
      } else if (selectedCategory !== 'all') {
        const catName = selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1);
        document.title = `Shop - ${catName} - Veera Computers`;
      } else {
        document.title = 'Veera Computers — Computer Hardware & Software Service';
      }
    } else if (currentScreen === 'about') {
      document.title = 'About Us - Veera Computers';
    } else if (currentScreen === 'contact') {
      document.title = 'Contact Us - Veera Computers';
    } else if (currentScreen === 'terms') {
      document.title = 'Terms & Conditions & Disclaimer - Veera Computers';
    } else if (currentScreen === 'refund') {
      document.title = 'Refund & Cancellation Policy - Veera Computers';
    } else if (currentScreen === 'privacy') {
      document.title = 'Privacy Policy - Veera Computers';
    } else if (currentScreen === 'shipping') {
      document.title = 'Shipping & Delivery Policy - Veera Computers';
    } else if (currentScreen === 'tracking') {
      document.title = 'Track Order - Veera Computers';
    } else if (currentScreen === 'b2b-dashboard') {
      document.title = 'B2B Dealer Dashboard - Veera Computers';
    } else if (currentScreen === 'b2b-signup') {
      document.title = 'B2B Reseller Portal - Veera Computers';
    } else if (currentScreen === 'dashboard') {
      document.title = 'My Dashboard - Veera Computers';
    } else if (currentScreen === 'admin') {
      document.title = 'Admin Console - Veera Computers';
    } else {
      document.title = 'Veera Computers';
    }
  }, [isAuthOpen, authModalIsAdmin, selectedProduct, currentScreen, selectedCategory, selectedSubcategory]);

  useEffect(() => {
    const initialState = {
      screen: currentScreen,
      category: selectedCategory,
      subcategory: selectedSubcategory,
      productId: selectedProduct?.id || null,
      isAuthOpen,
      authModalIsAdmin
    };
    if (!window.history.state) {
      window.history.replaceState(initialState, '');
    }
  }, []);

  // Automatically open Admin Login modal if on 'admin' screen and not authenticated as admin
  useEffect(() => {
    if (currentScreen === 'admin') {
      if (!user || user.role !== 'admin') {
        setIsAuthOpen(true);
        setAuthModalIsAdmin(true);
      } else if (authModalIsAdmin) {
        setIsAuthOpen(false);
        setAuthModalIsAdmin(false);
      }
    }
  }, [currentScreen, user, authModalIsAdmin]);

  // Synchronize state changes with browser history (pushState)
  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }

    if (isPopStateRef.current) {
      isPopStateRef.current = false;
      return;
    }

    const searchParams = new URLSearchParams(window.location.search);
    
    // Clear state params before setting active ones
    searchParams.delete('page');
    searchParams.delete('screen');
    searchParams.delete('category');
    searchParams.delete('cat');
    searchParams.delete('sub');
    searchParams.delete('subcategory');
    searchParams.delete('product');
    searchParams.delete('prod');
    searchParams.delete('id');
    searchParams.delete('login');
    searchParams.delete('auth');

    let newHash = '';

    if (isAuthOpen && authModalIsAdmin) {
      const targetPath = '/70733admin';
      const currentTarget = window.location.pathname + window.location.search + window.location.hash;
      if (currentTarget !== targetPath) {
        window.history.pushState({
          screen: currentScreen,
          category: selectedCategory,
          subcategory: selectedSubcategory,
          productId: selectedProduct?.id || null,
          isAuthOpen,
          authModalIsAdmin
        }, '', targetPath);
      }
      return;
    } else if (currentScreen === 'admin') {
      const targetPath = '/70733admin';
      const currentTarget = window.location.pathname + window.location.search + window.location.hash;
      if (currentTarget !== targetPath) {
        window.history.pushState({
          screen: currentScreen,
          category: selectedCategory,
          subcategory: selectedSubcategory,
          productId: selectedProduct?.id || null,
          isAuthOpen,
          authModalIsAdmin
        }, '', targetPath);
      }
      return;
    } else if (isAuthOpen) {
      searchParams.set('page', 'login');
      newHash = '#login';
    } else if (currentScreen !== 'store') {
      let pageVal: string = currentScreen;
      if (currentScreen === 'terms') pageVal = 'T&C';
      else if (currentScreen === 'return') pageVal = 'return_policy';
      else if (currentScreen === 'refund') pageVal = 'refund_policy';
      else if (currentScreen === 'privacy') pageVal = 'privacy_policy';
      else if (currentScreen === 'shipping') pageVal = 'shipping_policy';
      else if (currentScreen === 'prepaid-wallet') pageVal = 'prepaid-wallet-transactions';
      else if (currentScreen === 'cashback-wallet') pageVal = 'wallet';
      searchParams.set('page', pageVal);
      newHash = `#${pageVal}`;
    } else {
      if (selectedProduct) {
        searchParams.set('product', selectedProduct.id);
        newHash = `#product=${selectedProduct.id}`;
      } else if (selectedSubcategory) {
        if (selectedCategory !== 'all') searchParams.set('category', selectedCategory);
        searchParams.set('sub', selectedSubcategory);
        newHash = `#category=${selectedCategory}&sub=${encodeURIComponent(selectedSubcategory)}`;
      } else if (selectedCategory !== 'all') {
        searchParams.set('category', selectedCategory);
        newHash = `#category=${selectedCategory}`;
      }
    }

    const searchStr = searchParams.toString();
    const newTarget = (searchStr ? `?${searchStr}` : '') + newHash;

    // Return to '/' when leaving the secret /70733admin route
    const targetPath = window.location.pathname.toLowerCase().startsWith('/70733admin') ? '/' : window.location.pathname;
    const currentTarget = window.location.pathname + window.location.search + window.location.hash;
    const fullNewTarget = targetPath + newTarget;

    const newState = {
      screen: currentScreen,
      category: selectedCategory,
      subcategory: selectedSubcategory,
      productId: selectedProduct?.id || null,
      isAuthOpen,
      authModalIsAdmin
    };

    if (currentTarget !== fullNewTarget) {
      window.history.pushState(newState, '', fullNewTarget);
    }
  }, [currentScreen, selectedCategory, selectedSubcategory, selectedProduct, isAuthOpen, authModalIsAdmin]);

  // Handle Browser Back/Forward buttons and direct URL hash changes
  useEffect(() => {
    const handleUrlChange = () => {
      isPopStateRef.current = true;
      const parsed = parseStateFromUrl(products);
      setCurrentScreen(parsed.screen);
      setSelectedCategory(parsed.category);
      setSelectedSubcategory(parsed.subcategory);
      setSelectedProduct(parsed.selectedProduct);
      setIsAuthOpen(parsed.isAuthOpen);
      setAuthModalIsAdmin(parsed.authModalIsAdmin);
    };

    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, [products]);

  const [banners, setBannersState] = useState<PromoBanner[]>(INITIAL_BANNERS);
  const [licenseKeys, setLicenseKeysState] = useState<LicenseKey[]>(INITIAL_LICENSE_KEYS);
  const [licenseHistory, setLicenseHistoryState] = useState<LicenseHistoryEntry[]>([]);
  const [orders, setOrdersState] = useState<Order[]>([]);
  const [categories, setCategoriesState] = useState<Category[]>(INITIAL_CATEGORIES);
  const [resellers, setResellersState] = useState<B2BReseller[]>([]);
  const [walletTransactions, setWalletTransactionsState] = useState<WalletTransaction[]>([]);
  const [dealerSettings, setDealerSettings] = useState<DealerSettings>(DEFAULT_DEALER_SETTINGS);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/dealer/settings')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!cancelled && data?.settings) {
          setDealerSettings(sanitizeDealerSettings(data.settings));
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const handleDealerSettingsUpdated = (next: DealerSettings) => {
    setDealerSettings(sanitizeDealerSettings(next));
  };

  const setResellers = (value: B2BReseller[] | ((prev: B2BReseller[]) => B2BReseller[])) => {
    setResellersState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;

      // Sync with Supabase if configured
      if (isSupabaseConfigured) {
        const syncResellers = async () => {
          // find deleted items
          const deleted = prev.filter(p => !next.some(n => n.userId === p.userId));
          for (const r of deleted) {
            await supabase.from('b2b_resellers').delete().eq('user_id', r.userId);
          }
          // upsert all new/updated items
          for (const r of next) {
            await supabase.from('b2b_resellers').upsert({
              user_id: r.userId,
              email: r.email,
              name: r.name,
              phone: r.phone || null,
              referral_code: r.referralCode,
              commission_rate: r.commissionRate,
              wallet_balance: r.walletBalance,
              lifetime_earnings: r.lifetimeEarnings,
              status: r.status,
              business_name: r.businessName || null,
              gstin: r.gstin || null,
              pan: r.pan || null,
              business_address: r.businessAddress || null,
              verification_method: r.verificationMethod || null,
              auto_verified_details: r.autoVerifiedDetails || null,
              joined_at: r.joinedAt
            }, { onConflict: 'user_id' });
          }
        };
        syncResellers().catch(err => console.error('[SUPABASE SYNC] Failed to sync resellers:', err));
      }

      return next;
    });
  };

  const setWalletTransactions = (value: WalletTransaction[] | ((prev: WalletTransaction[]) => WalletTransaction[])) => {
    setWalletTransactionsState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;

      // Sync with Supabase if configured
      if (isSupabaseConfigured) {
        const syncTransactions = async () => {
          // find deleted items
          const deleted = prev.filter(p => !next.some(n => n.id === p.id));
          for (const tx of deleted) {
            await supabase.from('wallet_transactions').delete().eq('id', tx.id);
          }
          // upsert all new/updated items
          for (const tx of next) {
            await supabase.from('wallet_transactions').upsert({
              id: tx.id,
              reseller_id: tx.resellerId,
              type: tx.type,
              amount: tx.amount,
              status: tx.status,
              description: tx.description,
              order_id: tx.orderId || null,
              payout_details: tx.payoutDetails || null,
              created_at: tx.createdAt
            }, { onConflict: 'id' });
          }
        };
        syncTransactions().catch(err => console.error('[SUPABASE SYNC] Failed to sync wallet transactions:', err));
      }

      // Persist newly added customer pending wallet top-up/withdrawal requests to server DB
      const newPending = next.filter(
        n => (n.type === 'topup' || n.type === 'withdrawal') && n.status === 'pending' && !prev.some(p => p.id === n.id)
      );
      if (newPending.length > 0 && user?.role !== 'admin') {
        const token = localStorage.getItem('customer_session_token') || localStorage.getItem('session_token') || '';
        if (token) {
          for (const tx of newPending) {
            fetch('/api/store/wallet-request', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ transaction: tx })
            }).catch(err => console.warn('[SERVER DB] Wallet request sync skipped:', err));
          }
        }
      }

      return next;
    });
  };

  // --- INTERCEPT SYNC SETTERS ---
  const setProducts: React.Dispatch<React.SetStateAction<Product[]>> = (value) => {
    setProductsState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;
      if (isSupabaseConfigured && supabase) {
        const nextIds = new Set(next.map(p => p.id));
        prev.filter(p => !nextIds.has(p.id)).forEach(async p => {
          await supabase.from('products').delete().eq('id', p.id);
        });
        next.forEach(async p => {
          const old = prev.find(o => o.id === p.id);
          if (!old || JSON.stringify(old) !== JSON.stringify(p)) {
            await supabase.from('products').upsert({
              id: p.id,
              name: p.name,
              description: p.description,
              long_description: p.longDescription,
              category: p.category,
              price: p.price,
              original_price: p.originalPrice,
              image: p.image,
              images: p.images || [],
              rating: p.rating,
              reviews_count: p.reviewsCount,
              stock: p.stock,
              specs: {
                ...p.specs,
                brandCategory: p.brandCategory || p.specs?.brandCategory,
                b2bOnly: p.b2bOnly || false
              },
              features: p.features,
              installer_url: p.installerUrl,
              license_required: p.licenseRequired || false,
              weight: p.weight,
              dimensions: p.dimensions,
              featured: p.featured || false,
              seo_title: p.seoTitle,
              seo_description: p.seoDescription,
              seo_keywords: p.seoKeywords
            });
          }
        });
      }
      return next;
    });
  };

  const setCoupons: React.Dispatch<React.SetStateAction<Coupon[]>> = (value) => {
    setCouponsState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;
      if (isSupabaseConfigured && supabase) {
        const nextCodes = new Set(next.map(c => c.code));
        prev.filter(c => !nextCodes.has(c.code)).forEach(async c => {
          await supabase.from('coupons').delete().eq('code', c.code);
        });
        next.forEach(async c => {
          const old = prev.find(o => o.code === c.code);
          if (!old || JSON.stringify(old) !== JSON.stringify(c)) {
            await supabase.from('coupons').upsert({
              code: c.code,
              discount_type: c.discountType,
              value: c.value,
              min_spend: c.minSpend,
              expiry_date: c.expiryDate,
              start_date: c.startDate || null,
              end_date: c.endDate || null,
              usage_limit: c.usageLimit || null,
              active: c.active,
              usage_count: c.usageCount
            });
          }
        });
      }
      return next;
    });
  };

  const setBanners: React.Dispatch<React.SetStateAction<PromoBanner[]>> = (value) => {
    setBannersState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;
      if (isSupabaseConfigured && supabase) {
        const nextIds = new Set(next.map(b => b.id));
        prev.filter(b => !nextIds.has(b.id)).forEach(async b => {
          await supabase.from('banners').delete().eq('id', b.id);
        });
        next.forEach(async b => {
          const old = prev.find(o => o.id === b.id);
          if (!old || JSON.stringify(old) !== JSON.stringify(b)) {
            await supabase.from('banners').upsert({
              id: b.id,
              title: b.title,
              subtitle: b.subtitle,
              image: b.image,
              link_text: b.linkText,
              active: b.active,
              theme_color: b.themeColor,
              name: b.name || b.title,
              position: b.position || 'Homepage Hero',
              start_date: b.startDate || null,
              end_date: b.endDate || null,
              link_url: b.linkUrl || '/',
              desktop_image: b.desktopImage || null,
              tablet_image: b.tabletImage || null,
              mobile_image: b.mobileImage || null
            });
          }
        });
      }
      return next;
    });
  };

  const setLicenseKeys: React.Dispatch<React.SetStateAction<LicenseKey[]>> = (value) => {
    setLicenseKeysState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;
      if (isSupabaseConfigured && supabase) {
        const nextIds = new Set(next.map(k => k.id));
        prev.filter(k => !nextIds.has(k.id)).forEach(async k => {
          const { error } = await supabase.from('license_keys').delete().eq('id', k.id);
          if (error) console.error('[SUPABASE] Failed to delete license key:', k.id, error.message);
        });
        next.forEach(async k => {
          const old = prev.find(o => o.id === k.id);
          if (!old || JSON.stringify(old) !== JSON.stringify(k)) {
            const { error } = await supabase.from('license_keys').upsert({
              id: k.id,
              product_id: k.productId,
              key_string: k.key,
              status: k.status,
              assigned_to_email: k.assignedToEmail || null,
              assigned_order_id: k.assignedOrderId || null,
              assigned_at: k.assignedAt || null
            });
            if (error) console.error('[SUPABASE] Failed to upsert license key:', k.id, error.message);
          }
        });
      }
      return next;
    });
  };

  const persistLicenseKeysBatch = async (
    newKeys: LicenseKey[],
    newHistory: LicenseHistoryEntry[],
    source: string = 'EXCEL'
  ): Promise<{
    savedCount: number;
    skippedDuplicates: number;
    failedCount: number;
    failedReasons: string[];
    syncedToCloud: boolean;
  }> => {
    if (newKeys.length === 0) {
      return { savedCount: 0, skippedDuplicates: 0, failedCount: 0, failedReasons: [], syncedToCloud: true };
    }

    const applyLocalState = (keysToAdd: LicenseKey[], historyToAdd: LicenseHistoryEntry[]) => {
      if (keysToAdd.length > 0) {
        setLicenseKeysState(prev => {
          const existingIds = new Set(prev.map(k => k.id));
          return [...prev, ...keysToAdd.filter(k => !existingIds.has(k.id))];
        });
      }
      if (historyToAdd.length > 0) {
        setLicenseHistoryState(prev => {
          const existingIds = new Set(prev.map(h => h.id));
          return [...historyToAdd.filter(h => !existingIds.has(h.id)), ...prev];
        });
      }
    };

    // 1. Try authenticated server-side bulk upsert first (service role — most reliable)
    try {
      const csrfToken = document.cookie
        .split('; ')
        .find(row => row.startsWith('csrf_token='))
        ?.split('=')[1] || '';

      const res = await fetch('/api/admin/license-keys/bulk', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({ keys: newKeys, source })
      });

      if (res.ok) {
        const data = await res.json();
        const savedKeys: LicenseKey[] = Array.isArray(data.savedKeys) ? data.savedKeys : [];
        const savedHistory: LicenseHistoryEntry[] = Array.isArray(data.savedHistory) ? data.savedHistory : [];
        applyLocalState(savedKeys, savedHistory);
        return {
          savedCount: Number(data.savedCount ?? savedKeys.length),
          skippedDuplicates: Number(data.skippedDuplicates ?? 0),
          failedCount: Number(data.failedCount ?? 0),
          failedReasons: Array.isArray(data.failedReasons) ? data.failedReasons : [],
          syncedToCloud: true
        };
      }
    } catch {
      // Fall back to direct Supabase client write below
    }

    // 2. Direct Supabase client fallback with explicit error reporting
    if (isSupabaseConfigured && supabase) {
      const savedKeys: LicenseKey[] = [];
      const failedReasons: string[] = [];
      const chunkSize = 100;

      for (let i = 0; i < newKeys.length; i += chunkSize) {
        const chunk = newKeys.slice(i, i + chunkSize);
        const rows = chunk.map(k => ({
          id: k.id,
          product_id: k.productId,
          key_string: k.key,
          status: k.status,
          assigned_to_email: k.assignedToEmail || null,
          assigned_order_id: k.assignedOrderId || null,
          assigned_at: k.assignedAt || null
        }));
        const { error } = await supabase.from('license_keys').upsert(rows, { onConflict: 'id' });
        if (error) {
          for (let j = 0; j < chunk.length; j++) {
            const { error: rowErr } = await supabase.from('license_keys').upsert(rows[j], { onConflict: 'id' });
            if (rowErr) {
              failedReasons.push(`${chunk[j].productId}: ${rowErr.message}`);
            } else {
              savedKeys.push(chunk[j]);
            }
          }
        } else {
          savedKeys.push(...chunk);
        }
      }

      const savedIds = new Set(savedKeys.map(k => k.id));
      const matchedHistory = newHistory.filter(h => savedIds.has(h.keyId));
      if (matchedHistory.length > 0) {
        const histRows = matchedHistory.map(h => ({
          id: h.id,
          key_id: h.keyId,
          key_string: h.keyString,
          product_id: h.productId,
          product_name: h.productName,
          action: h.action,
          details: h.details,
          created_at: h.timestamp
        }));
        const { error: histErr } = await supabase.from('license_key_history').upsert(histRows, { onConflict: 'id' });
        if (histErr) console.warn('[SUPABASE] History upsert warning:', histErr.message);
      }

      if (savedKeys.length > 0) {
        applyLocalState(savedKeys, matchedHistory);
        return {
          savedCount: savedKeys.length,
          skippedDuplicates: 0,
          failedCount: failedReasons.length,
          failedReasons: failedReasons.slice(0, 5),
          syncedToCloud: true
        };
      }

      // Cloud failed for all rows — keep locally so admin does not lose entered data
      applyLocalState(newKeys, newHistory);
      return {
        savedCount: newKeys.length,
        skippedDuplicates: 0,
        failedCount: failedReasons.length,
        failedReasons: failedReasons.slice(0, 5),
        syncedToCloud: false
      };
    }

    // 3. Offline / local-only fallback
    applyLocalState(newKeys, newHistory);
    return {
      savedCount: newKeys.length,
      skippedDuplicates: 0,
      failedCount: 0,
      failedReasons: [],
      syncedToCloud: false
    };
  };

  const setLicenseHistory: React.Dispatch<React.SetStateAction<LicenseHistoryEntry[]>> = (value) => {
    setLicenseHistoryState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;
      if (isSupabaseConfigured && supabase) {
        const nextIds = new Set(next.map(h => h.id));
        prev.filter(h => !nextIds.has(h.id)).forEach(async h => {
          await supabase.from('license_key_history').delete().eq('id', h.id);
        });
        next.forEach(async h => {
          const old = prev.find(o => o.id === h.id);
          if (!old || JSON.stringify(old) !== JSON.stringify(h)) {
            await supabase.from('license_key_history').upsert({
              id: h.id,
              key_id: h.keyId,
              key_string: h.keyString,
              product_id: h.productId,
              product_name: h.productName,
              action: h.action,
              details: h.details,
              created_at: h.timestamp
            });
          }
        });
      }
      return next;
    });
  };

  const replaceOrdersFromServer = (serverOrders: Order[]) => {
    setOrdersState(serverOrders);
  };

  const setOrders: React.Dispatch<React.SetStateAction<Order[]>> = (value) => {
    setOrdersState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;
      if (isSupabaseConfigured && supabase) {
        const nextIds = new Set(next.map(o => o.id));
        prev.filter(o => !nextIds.has(o.id)).forEach(async o => {
          await supabase.from('orders').delete().eq('id', o.id);
        });
        next.forEach(async o => {
          if (isDummyOrTestOrder(o)) return;
          const old = prev.find(oldO => oldO.id === o.id);
          if (!old || JSON.stringify(old) !== JSON.stringify(o)) {
            await supabase.from('orders').upsert({
              id: o.id,
              customer_email: o.customerEmail,
              customer_name: o.customerName,
              customer_phone: o.customerPhone,
              subtotal: o.subtotal,
              discount: o.discount,
              total: o.total,
              coupon_code: o.couponCode || null,
              payment_id: o.paymentId,
              payment_status: o.paymentStatus,
              shipping_status: o.shippingStatus,
              tracking_id: o.trackingId || null,
              courier_name: o.courierName || null,
              b2b_referral_code: o.b2bReferralCode || null,
              opt_in_whatsapp: o.optInWhatsApp || false,
              shipping_address: o.shippingAddress || null,
              shipping_city: o.shippingCity || null,
              shipping_pin: o.shippingPin || null,
              created_at: o.createdAt
            });

            await supabase.from('order_items').delete().eq('order_id', o.id);
            for (const item of o.items) {
              await supabase.from('order_items').insert({
                order_id: o.id,
                product_id: item.product.id,
                quantity: item.quantity,
                price_at_sale: item.product.price,
                assigned_keys: item.assignedKeys || []
              });
            }
          }
        });
      }
      return next;
    });
  };

  const setCategories: React.Dispatch<React.SetStateAction<Category[]>> = (value) => {
    setCategoriesState(prev => {
      const next = typeof value === 'function' ? value(prev) : value;
      if (isSupabaseConfigured && supabase) {
        const nextIds = new Set(next.map(c => c.id));
        
        prev.filter(c => !nextIds.has(c.id)).forEach(async c => {
          try {
            await supabase.from('categories').delete().eq('id', c.id);
          } catch (e) {
            console.error('[SUPABASE] Failed to delete category:', e);
          }
        });
        
        next.forEach(async c => {
          const old = prev.find(o => o.id === c.id);
          if (!old || JSON.stringify(old) !== JSON.stringify(c)) {
            const computedSlug = c.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            try {
              await supabase.from('categories').upsert({
                id: c.id,
                name: c.name,
                slug: c.slug || computedSlug || `cat-${c.id}`,
                description: c.description || '',
                category_type: c.type || 'software'
              });
            } catch (e) {
              console.error('[SUPABASE] Failed to upsert category:', e);
            }
          }
        });
      }
      return next;
    });
  };

  // Legacy Supabase Data Loader disabled (all data now comes from Hostinger MySQL / Server DB)
  useEffect(() => {
    return;
    if (!isSupabaseConfigured || !supabase) return;

    async function fetchSupabaseData() {
      let mappedProducts: Product[] = [];

      // 1. Fetch Products
      try {
        const { data: dbProducts, error: prodErr } = await supabase.from('products').select('*');
        if (prodErr) throw prodErr;

        if (dbProducts && dbProducts.length > 0) {
          mappedProducts = dbProducts
            .filter(p =>
              p.category === 'software' &&
              typeof p.id === 'string' &&
              p.id.startsWith('vc-') &&
              !p.id.startsWith('vc-sample-software-')
            )
            .map(p => {
              const parsedSpecs = (() => {
                try {
                  if (typeof p.specs === 'string') {
                    return JSON.parse(p.specs);
                  }
                  return p.specs || {};
                } catch (e) {
                  return {};
                }
              })();
              const initialMatch = INITIAL_PRODUCTS.find(ip => ip.id === p.id);
              return {
                id: p.id,
                name: initialMatch?.name || p.name,
                description: initialMatch?.description || p.description,
                longDescription: initialMatch?.longDescription || p.long_description || '',
                category: 'software' as const,
                brandCategory: initialMatch?.brandCategory || parsedSpecs.brandCategory || 'Quick Heal',
                price: Number(p.price ?? 0) > 0 ? Number(p.price) : (initialMatch?.price ?? 0),
                originalPrice: Number(p.original_price ?? 0) > 0 ? Number(p.original_price) : (initialMatch?.originalPrice ?? (Number(p.price ?? 0) > 0 ? Number(p.price) : (initialMatch?.price ?? 0))),
                image: initialMatch?.image || p.image || '',
                images: p.images || initialMatch?.images || [],
                rating: Number(p.rating || initialMatch?.rating || 4.8),
                reviewsCount: p.reviews_count || initialMatch?.reviewsCount || 0,
                stock: p.stock ?? initialMatch?.stock ?? 0,
                specs: { ...(initialMatch?.specs || {}), ...parsedSpecs },
                features: (initialMatch?.features && initialMatch.features.length > 0) ? initialMatch.features : (p.features || []),
                installerUrl: p.installer_url || undefined,
                licenseRequired: p.license_required ?? initialMatch?.licenseRequired ?? true,
                weight: p.weight || undefined,
                dimensions: p.dimensions || undefined,
                featured: p.featured ?? initialMatch?.featured ?? false,
                seoTitle: p.seo_title || undefined,
                seoDescription: p.seo_description || undefined,
                seoKeywords: p.seo_keywords || undefined,
                b2bOnly: parsedSpecs.b2bOnly || false,
                bulkTiers: (initialMatch?.bulkTiers && initialMatch.bulkTiers.length > 0) ? initialMatch.bulkTiers : undefined
              };
            });

          const byId = new Map(mappedProducts.map(item => [item.id, item]));
          const merged: Product[] = [];
          let mergedCount = 0;

          for (const p of INITIAL_PRODUCTS) {
            const existing = byId.get(p.id);
            if (existing) {
              merged.push(existing);
            } else {
              merged.push(p);
              mergedCount++;
              // Auto-seed new official software product to Supabase background
              supabase.from('products').upsert({
                id: p.id,
                name: p.name,
                description: p.description,
                long_description: p.longDescription,
                category: p.category,
                price: p.price,
                original_price: p.originalPrice,
                image: p.image,
                images: p.images || [],
                rating: p.rating,
                reviews_count: p.reviewsCount,
                stock: p.stock,
                specs: { ...p.specs, brandCategory: p.brandCategory, b2bOnly: p.b2bOnly || false },
                features: p.features,
                installer_url: p.installerUrl,
                license_required: p.licenseRequired || false,
                weight: p.weight || undefined,
                dimensions: p.dimensions || undefined,
                featured: p.featured || false,
                seo_title: p.seoTitle || undefined,
                seo_description: p.seoDescription || undefined,
                seo_keywords: p.seoKeywords || undefined
              }).then(({ error }) => {
                if (error) console.error('[SUPABASE] Failed to auto-seed product:', p.id, error);
              });
            }
          }

          // Include any custom admin-added vc- products from DB (skip legacy pre-pcdeals seed IDs)
          const oldSeedIds = new Set([
            'vc-qh-pro-1u-3y','vc-qh-total-security','vc-qh-is-1u-1y','vc-qh-is-2u-1y','vc-qh-is-3u-1y',
            'vc-k7-ts-10u-3y','vc-guardian-ns-1u-1y','vc-guardian-is-1u-1y','vc-win10-pro-lifetime',
            'vc-win10-ent-lifetime','vc-win11-pro-lifetime','vc-win11-ent-lifetime','vc-office-2019-online',
            'vc-office-2021-online','vc-office-2021-phone','vc-office-2021-bind','vc-office-2024-hb',
            'vc-office-2021-mac-bind','vc-office-365-5dev','vc-project-2019-pro','vc-project-2021-pro',
            'vc-visio-2019-pro','vc-visio-2021-pro','vc-vs-2019-pro','vc-win-server-2022-std',
            'vc-win-server-2025-std','vc-renewal-manager-1u-1y','vc-replacement-module-1u-1y','vc-smart-quotation-1u-1y'
          ]);
          for (const extra of mappedProducts) {
            if (!INITIAL_PRODUCTS.some(ip => ip.id === extra.id) && !oldSeedIds.has(extra.id)) {
              merged.push(extra);
            }
          }

          if (mergedCount > 0) {
            console.log(`[SUPABASE] Merged ${mergedCount} new INITIAL_PRODUCTS into Supabase list.`);
          }
          setProductsState(merged);
        } else {
          // No products in DB, seed everything
          setProductsState(INITIAL_PRODUCTS);
          for (const p of INITIAL_PRODUCTS) {
            await supabase.from('products').upsert({
              id: p.id,
              name: p.name,
              description: p.description,
              long_description: p.longDescription,
              category: p.category,
              price: p.price,
              original_price: p.originalPrice,
              image: p.image,
              images: p.images || [],
              rating: p.rating,
              reviews_count: p.reviewsCount,
              stock: p.stock,
              specs: { ...p.specs, brandCategory: p.brandCategory, b2bOnly: p.b2bOnly || false },
              features: p.features,
              installer_url: p.installerUrl,
              license_required: p.licenseRequired || false,
              weight: p.weight || undefined,
              dimensions: p.dimensions || undefined,
              featured: p.featured || false,
              seo_title: p.seoTitle || undefined,
              seo_description: p.seoDescription || undefined,
              seo_keywords: p.seoKeywords || undefined
            });
          }
        }
      } catch (err) {
        console.warn('[SUPABASE] Failed to load products:', err);
      }

      // 2. Fetch Coupons
      try {
        const { data: dbCoupons, error: coupErr } = await supabase.from('coupons').select('*');
        if (coupErr) throw coupErr;
        if (dbCoupons && dbCoupons.length > 0) {
          setCouponsState(dbCoupons.map(c => ({
            code: c.code,
            discountType: c.discount_type,
            value: Number(c.value),
            minSpend: Number(c.min_spend || 0),
            expiryDate: c.expiry_date,
            startDate: c.start_date || undefined,
            endDate: c.end_date || undefined,
            usageLimit: c.usage_limit || undefined,
            active: c.active,
            usageCount: c.usage_count || 0
          })));
        }
      } catch (err) {
        console.warn('[SUPABASE] Failed to load coupons:', err);
      }

      // 3. Fetch Banners
      try {
        const { data: dbBanners, error: banErr } = await supabase.from('banners').select('*');
        if (banErr) throw banErr;
        if (dbBanners && dbBanners.length > 0) {
          setBannersState(dbBanners.map(b => ({
            id: b.id,
            title: b.title,
            subtitle: b.subtitle,
            image: b.image,
            linkText: b.link_text || 'Shop Now',
            active: b.active,
            themeColor: b.theme_color || 'from-slate-900 to-indigo-950',
            name: b.name || b.title,
            position: b.position,
            startDate: b.start_date || undefined,
            endDate: b.end_date || undefined,
            linkUrl: b.link_url || '/',
            desktopImage: b.desktop_image || undefined,
            tabletImage: b.tablet_image || undefined,
            mobileImage: b.mobile_image || undefined
          })));
        }
      } catch (err) {
        console.warn('[SUPABASE] Failed to load banners:', err);
      }

      // 4. Fetch Categories (Software-only canonical 8 categories)
      try {
        const deprecatedSlugs = new Set(['operating-systems', 'office-productivity', 'security-antivirus', 'super-saver-combos', 'sample']);
        const { data: dbCategories, error: catErr } = await supabase.from('categories').select('*');
        if (catErr) throw catErr;
        const mappedDb: Category[] = (dbCategories || [])
          .filter((c: any) => c.category_type !== 'hardware' && !deprecatedSlugs.has(c.slug))
          .map((c: any) => ({
            id: String(c.id),
            name: String(c.name),
            slug: String(c.slug),
            description: String(c.description || ''),
            type: 'software' as const,
            itemCount: 0,
            totalStock: 0
          }));
        const bySlug = new Map<string, Category>(mappedDb.map(c => [c.slug, c]));
        const mergedCats: Category[] = [];
        for (const cat of INITIAL_CATEGORIES) {
          const existing = bySlug.get(cat.slug);
          if (existing) {
            mergedCats.push({ ...cat, id: existing.id });
          } else {
            mergedCats.push(cat);
            supabase.from('categories').upsert({
              id: cat.id,
              name: cat.name,
              slug: cat.slug,
              description: cat.description,
              category_type: 'software'
            }).then(({ error }) => {
              if (error) console.warn('[SUPABASE] Category auto-seed failed:', cat.slug, error);
            });
          }
        }
        for (const extra of mappedDb) {
          if (!INITIAL_CATEGORIES.some(c => c.slug === extra.slug)) {
            mergedCats.push(extra);
          }
        }
        setCategoriesState(mergedCats);
      } catch (err) {
        console.warn('[SUPABASE] Failed to load categories:', err);
      }

      // 5. Fetch License Keys
      try {
        const { data: dbKeys, error: keyErr } = await supabase.from('license_keys').select('*');
        if (keyErr) throw keyErr;
        if (Array.isArray(dbKeys)) {
          const mappedKeys = dbKeys.map(k => {
            const matchedProd =
              products.find(p => p.id === k.product_id) ||
              INITIAL_PRODUCTS.find(p => p.id === k.product_id);
            return {
              id: k.id,
              productId: k.product_id,
              productName: matchedProd?.name || k.product_id || 'Unknown Product',
              key: k.key_string,
              status: k.status,
              assignedToEmail: k.assigned_to_email || undefined,
              assignedOrderId: k.assigned_order_id || undefined,
              assignedAt: k.assigned_at || undefined
            };
          });
          setLicenseKeysState(mappedKeys);
        }
      } catch (err) {
        console.warn('[SUPABASE] Failed to load license keys:', err);
      }

      // 6. Fetch License Key History
      try {
        const { data: dbHistory, error: histErr } = await supabase.from('license_key_history').select('*');
        if (histErr) throw histErr;
        if (Array.isArray(dbHistory)) {
          const mappedHistory = dbHistory.map(h => ({
            id: h.id,
            keyId: h.key_id,
            keyString: h.key_string,
            productId: h.product_id,
            productName: h.product_name,
            action: h.action,
            details: h.details,
            timestamp: h.created_at || new Date().toISOString()
          }));
          setLicenseHistoryState(mappedHistory);
        }
      } catch (err) {
        console.warn('[SUPABASE] Failed to load license key history:', err);
      }

      // 7. Fetch Orders & Order Items (live Supabase data only, synced to cache)
      try {
        const { data: dbOrders, error: ordErr } = await supabase.from('orders').select('*, order_items(*)');
        if (ordErr) throw ordErr;
        if (Array.isArray(dbOrders)) {
          const mappedOrders: Order[] = dbOrders.map(o => {
            const items = (o.order_items || []).map((oi: any) => {
              const matchedProd = (mappedProducts.length > 0 
                ? mappedProducts.find(p => p.id === oi.product_id) 
                : null) || INITIAL_PRODUCTS[0];
              return {
                product: {
                  ...matchedProd,
                  price: Number(oi.price_at_sale ?? matchedProd.price ?? 0)
                },
                quantity: oi.quantity,
                assignedKeys: oi.assigned_keys || []
              };
            });
            return {
              id: o.id,
              customerEmail: o.customer_email,
              customerName: o.customer_name,
              customerPhone: o.customer_phone,
              items,
              subtotal: Number(o.subtotal),
              discount: Number(o.discount),
              total: Number(o.total),
              couponCode: o.coupon_code || undefined,
              paymentId: o.payment_id,
              paymentStatus: o.payment_status,
              shippingStatus: o.shipping_status,
              trackingId: o.tracking_id || undefined,
              courierName: o.courier_name || undefined,
              b2bReferralCode: o.b2b_referral_code || undefined,
              optInWhatsApp: o.opt_in_whatsapp || false,
              shippingAddress: o.shipping_address || undefined,
              shippingCity: o.shipping_city || undefined,
              shippingPin: o.shipping_pin || undefined,
              createdAt: o.created_at
            };
          }).filter(o => !isDummyOrTestOrder(o) && o.paymentStatus !== 'created');
          setOrdersState(mappedOrders);
        }
      } catch (err) {
        console.warn('[SUPABASE] Failed to load orders:', err);
      }

      // 8. Fetch B2B Resellers
      try {
        const demoResellerIds = new Set(['reseller-ravi', 'reseller-amit', 'reseller-anushka']);
        const { data: dbResellers, error: resellerErr } = await supabase.from('b2b_resellers').select('*');
        if (resellerErr) throw resellerErr;
        if (Array.isArray(dbResellers)) {
          const mappedResellers = dbResellers
            .filter(r => !demoResellerIds.has(r.user_id))
            .map(r => ({
              userId: r.user_id,
              email: r.email,
              name: r.name,
              phone: r.phone || undefined,
              referralCode: r.referral_code,
              commissionRate: Number(r.commission_rate),
              walletBalance: Number(r.wallet_balance),
              lifetimeEarnings: Number(r.lifetime_earnings),
              joinedAt: r.joined_at,
              status: r.status,
              businessName: r.business_name || undefined,
              gstin: r.gstin || undefined,
              pan: r.pan || undefined,
              businessAddress: r.business_address || undefined,
              verificationMethod: r.verification_method || undefined,
              autoVerifiedDetails: r.auto_verified_details || undefined
            }));
          setResellersState(mappedResellers);
        }
      } catch (err) {
        console.warn('[SUPABASE] Failed to load B2B resellers:', err);
      }

      // 9. Fetch Wallet Transactions
      try {
        const demoTxIds = new Set(['tx-1', 'tx-2', 'tx-3', 'tx-4']);
        const { data: dbTransactions, error: txErr } = await supabase.from('wallet_transactions').select('*');
        if (txErr) throw txErr;
        if (Array.isArray(dbTransactions)) {
          const mappedTx = dbTransactions
            .filter(tx => !demoTxIds.has(tx.id))
            .map(tx => ({
              id: tx.id,
              resellerId: tx.reseller_id,
              type: tx.type,
              amount: Number(tx.amount),
              status: tx.status,
              description: tx.description,
              orderId: tx.order_id || undefined,
              payoutDetails: tx.payout_details || undefined,
              createdAt: tx.created_at
            }));
          setWalletTransactionsState(mappedTx);
        }
      } catch (err) {
        console.warn('[SUPABASE] Failed to load wallet transactions:', err);
      }

      addNotification('Live Database Configured', 'Synced and operational directly with your connected legacy cloud database tables.', 'success');
    }
    fetchSupabaseData();
  }, []);

  // Server-First Bootstrap (public catalog from backend store_db.json)
  useEffect(() => {
    let cancelled = false;
    async function loadServerBootstrap() {
      try {
        const res = await fetch('/api/store/bootstrap');
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        if (Array.isArray(data.products) && data.products.length > 0) {
          setProductsState(
            data.products.filter((p: any) => {
              const id = String(p?.id || '');
              const bc = String(p?.brandCategory || '').toLowerCase().trim();
              return !id.startsWith('vc-sample-software-') && bc !== 'sample';
            })
          );
        }
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategoriesState(
            data.categories.filter((c: any) => {
              const slug = String(c?.slug || '').toLowerCase().trim();
              const name = String(c?.name || '').toLowerCase().trim();
              return slug !== 'sample' && name !== 'sample';
            })
          );
        }
        if (Array.isArray(data.banners) && data.banners.length > 0) {
          setBannersState(data.banners);
        }
      } catch (err) {
        console.warn('[SERVER DB] Bootstrap fetch skipped:', err);
      }
    }
    loadServerBootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  // Server-First Private Hydration (role-scoped orders, license keys, B2B wallets & resellers)
  const refreshPrivateData = useCallback(async () => {
    if (!user) {
      serverReadyRef.current = false;
      return;
    }
    const token =
      user.role === 'admin'
        ? localStorage.getItem('admin_session_token') || localStorage.getItem('session_token') || ''
        : localStorage.getItem('customer_session_token') || localStorage.getItem('session_token') || '';

    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('/api/store/private', {
        credentials: 'include',
        headers
      });
      if (res.status === 401) {
        performSignOutRef.current({ expired: true, notify: true });
        return;
      }
      if (!res.ok) return;
      sessionExpiredNotifiedRef.current = '';
      const data = await res.json();
      const isMysqlLive = data.storageMode === 'hostinger_mysql';
      const hasAuthoritativeState = isMysqlLive || Boolean(data.updatedAt);
      if (Array.isArray(data.orders) && (data.orders.length > 0 || hasAuthoritativeState)) {
        setOrdersState(data.orders);
      }
      if (Array.isArray(data.resellers) && (data.resellers.length > 0 || hasAuthoritativeState)) {
        setResellersState(data.resellers);
      }
      if (Array.isArray(data.walletTransactions) && (data.walletTransactions.length > 0 || hasAuthoritativeState)) {
        setWalletTransactionsState(data.walletTransactions);
      }
      if (user?.role === 'admin') {
        if (Array.isArray(data.coupons) && (data.coupons.length > 0 || hasAuthoritativeState)) {
          setCouponsState(data.coupons);
        }
        if (Array.isArray(data.licenseKeys) && (data.licenseKeys.length > 0 || hasAuthoritativeState)) {
          setLicenseKeysState(data.licenseKeys);
        }
        if (Array.isArray(data.licenseHistory) && (data.licenseHistory.length > 0 || hasAuthoritativeState)) {
          setLicenseHistoryState(data.licenseHistory);
        }
        serverReadyRef.current = true;
      }
    } catch (err) {
      console.warn('[SERVER DB] Private hydration skipped:', err);
    }
  }, [user?.id, user?.email, user?.phone, user?.role]);

  useEffect(() => {
    void refreshPrivateData();
  }, [refreshPrivateData]);

  // Auto-sync Admin edits directly to backend server database (debounced)
  useEffect(() => {
    if (!user || user.role !== 'admin' || !serverReadyRef.current) return;
    const token = localStorage.getItem('admin_session_token') || localStorage.getItem('session_token') || '';
    if (!token) return;

    const timer = setTimeout(() => {
      fetch('/api/admin/store/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          products,
          categories,
          coupons,
          banners,
          orders,
          licenseKeys,
          licenseHistory,
          resellers,
          walletTransactions
        })
      }).catch(err => console.warn('[SERVER DB] Admin sync failed:', err));
    }, 1200);

    return () => clearTimeout(timer);
  }, [user?.role, products, categories, coupons, banners, orders, licenseKeys, licenseHistory, resellers, walletTransactions]);

  // Auto-route to admin strictly when visiting secret URL /70733admin
  useEffect(() => {
    const cleanPath = window.location.pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
    const cleanHash = window.location.hash.toLowerCase().replace(/^#+/, '');
    const isSecretAdminUrl =
      cleanPath === '70733admin' ||
      cleanPath === '70733admin/login' ||
      cleanHash === '70733admin' ||
      cleanHash === '70733admin/login';
    if (isSecretAdminUrl) {
      setCurrentScreen('admin');
      if (!user || user.role !== 'admin') {
        handleSetIsAuthOpen(true, true);
      }
    }
  }, []);

  // Toast notifications manager
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Synchronize cart changes directly to server/Hostinger MySQL when user session is active (no localStorage data persistence)
  useEffect(() => {
    try {
      localStorage.removeItem('supabase_cart');
      localStorage.removeItem('supabase_users');
    } catch {}

    if (!user || !user.id) return;

    const delayDebounceFn = setTimeout(() => {
      fetch('/api/auth/cart/save', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('session_token') || ''}`
        },
        body: JSON.stringify({ userId: user.id, cart })
      }).catch(err => console.warn("Failed to sync cart to server:", err));
    }, 800);

    return () => clearTimeout(delayDebounceFn);
  }, [cart, user]);

  const handleLoginSuccess = (loggedInUser: { email: string; name: string; phone?: string; id?: string; role?: string }, backendCart: any[]) => {
    setUser(loggedInUser);
    setIsAuthOpen(false);

    if (loggedInUser.role === 'admin') {
      setCurrentScreen('admin');
      addNotification('Admin Dashboard Access', `Welcome, Administrator ${loggedInUser.name}!`, 'success');
    } else {
      setCurrentScreen('dashboard');
      // Cart restoration & pending addition logic
      let finalCart = [...backendCart];
      if (pendingProduct) {
        const existingIdx = finalCart.findIndex(item => item.product.id === pendingProduct.id);
        if (existingIdx !== -1) {
          finalCart[existingIdx] = {
            ...finalCart[existingIdx],
            quantity: finalCart[existingIdx].quantity + 1
          };
        } else {
          finalCart.push({ product: pendingProduct, quantity: 1 });
        }
        addNotification('Cart Synced', `Restored your account's saved cart and appended ${pendingProduct.name}.`, 'success');
        setPendingProduct(null);
      } else {
        if (backendCart.length > 0) {
          addNotification('Cart Restored', `Restored ${backendCart.length} item(s) from your active account profile.`, 'success');
        } else {
          addNotification('Session Authenticated', `Welcome back, ${loggedInUser.name}!`, 'success');
        }
      }
      setCart(finalCart);
    }
  };

  const addNotification = (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => {
    const newNotif: AppNotification = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 6),
      type,
      title,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 5));
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Checkout process with strict payment, wallet & genuine license key validation
  const handleOrderPlaced = (newOrder: Order) => {
    const syncOrderToServer = (orderToSync: Order) => {
      const token =
        localStorage.getItem('customer_session_token') ||
        localStorage.getItem('session_token') ||
        localStorage.getItem('admin_session_token') ||
        '';
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      fetch('/api/store/order-sync', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({ order: orderToSync })
      })
        .then(res => (res.ok ? res.json() : null))
        .then(data => {
          if (data?.order && data.order.id) {
            setOrdersState(prev => {
              const exists = prev.some(o => o.id === data.order.id);
              return exists
                ? prev.map(o => (o.id === data.order.id ? data.order : o))
                : [data.order, ...prev];
            });
          }
          if (data?.cancelled) {
            setOrdersState(prev =>
              prev.map(o =>
                o.id === orderToSync.id
                  ? {
                      ...o,
                      paymentStatus: 'failed',
                      walletAmountUsed: 0,
                      cancelReason: data.error || 'Wallet balance was not deducted or license key unavailable.'
                    }
                  : o
              )
            );
            addNotification(
              'Order Cancelled',
              data.error || `Order #${orderToSync.id} marked as Cancel.`,
              'error'
            );
          }
          if (data?.walletRefunded && Number(data.walletRefunded) > 0) {
            addNotification(
              'Wallet Auto-Refunded',
              `₹${Number(data.walletRefunded).toFixed(2)} automatically refunded to your wallet for cancelled order #${orderToSync.id}.`,
              'info'
            );
          }
          if (typeof data?.walletBalance === 'number') {
            const emailLower = (orderToSync.customerEmail || '').toLowerCase().trim();
            const phone10 = (orderToSync.customerPhone || '').replace(/\D/g, '').slice(-10);
            setResellers(prev =>
              prev.map(r => {
                const rEmail = (r.email || '').toLowerCase().trim();
                const rPhone10 = (r.phone || '').replace(/\D/g, '').slice(-10);
                const matched =
                  (emailLower && rEmail === emailLower) ||
                  (phone10 && phone10.length === 10 && rPhone10 === phone10);
                return matched ? { ...r, walletBalance: data.walletBalance } : r;
              })
            );
          }
          if (data?.cashbackEarned && Number(data.cashbackEarned) > 0) {
            addNotification(
              'CashBack Saved!',
              `₹${Number(data.cashbackEarned).toFixed(2)} dealer discount saved to your Cash Back Wallet!`,
              'success'
            );
          }
          if (data?.cashbackRefunded && Number(data.cashbackRefunded) > 0) {
            addNotification(
              'CashBack Auto-Refunded',
              `₹${Number(data.cashbackRefunded).toFixed(2)} returned to your Cash Back Wallet for cancelled order #${orderToSync.id}.`,
              'info'
            );
          }
          void refreshPrivateData();
        })
        .catch(err => console.warn('[SERVER DB] Order persistence skipped:', err));
    };

    const upsertLocalOrder = (orderObj: Order) => {
      setOrders(prev => {
        const exists = prev.some(o => o.id === orderObj.id);
        return exists ? prev.map(o => (o.id === orderObj.id ? orderObj : o)) : [orderObj, ...prev];
      });
    };

    // Unpaid / Failed / Cancelled orders: never assign keys, never deduct stock, never award commission
    if (newOrder.paymentStatus !== 'paid') {
      const cancelledOrder: Order = {
        ...newOrder,
        paymentStatus: newOrder.paymentStatus === 'pending' ? 'pending' : 'failed',
        cancelReason: newOrder.cancelReason || 'Payment was not completed or order was cancelled.'
      };
      upsertLocalOrder(cancelledOrder);
      syncOrderToServer(cancelledOrder);
      return;
    }

    // Empty-item orders can never have genuine software keys or verified fulfillment
    if (!Array.isArray(newOrder.items) || newOrder.items.length === 0) {
      const cancelledOrder: Order = {
        ...newOrder,
        paymentStatus: 'failed',
        walletAmountUsed: 0,
        cancelReason: 'Software product / license key was not recorded for this order. Order marked as Cancel.'
      };
      upsertLocalOrder(cancelledOrder);
      syncOrderToServer(cancelledOrder);
      addNotification('Order Cancelled', cancelledOrder.cancelReason || 'Order items missing.', 'error');
      return;
    }

    const hasPreassignedKeys = newOrder.items.some(item => item.assignedKeys && item.assignedKeys.length > 0);
    if (hasPreassignedKeys) {
      const allSoftwareHaveKeys = newOrder.items.every(item => {
        if ((item.product.category || 'software') !== 'software') return true;
        const validKeys = (item.assignedKeys || []).filter(
          k => k && String(k).trim() !== '' && !String(k).toUpperCase().startsWith('GENUINE-FALLBACK')
        );
        return validKeys.length >= Math.max(1, Number(item.quantity || 1));
      });

      if (!allSoftwareHaveKeys) {
        const cancelledOrder: Order = {
          ...newOrder,
          paymentStatus: 'failed',
          cancelReason: 'License key was not available in stock. Order marked as Cancel.'
        };
        upsertLocalOrder(cancelledOrder);
        syncOrderToServer(cancelledOrder);
        addNotification('Order Cancelled', cancelledOrder.cancelReason || 'License key unavailable.', 'error');
        return;
      }

      let updatedLicenseKeysPool = [...licenseKeys];
      let updatedProductsPool = [...products];

      newOrder.items.forEach(item => {
        if (item.assignedKeys && item.assignedKeys.length > 0) {
          item.assignedKeys.forEach(keyStr => {
            updatedLicenseKeysPool = updatedLicenseKeysPool.map(keyObj => {
              if (keyObj.key === keyStr) {
                return {
                  ...keyObj,
                  status: 'sold',
                  assignedOrderId: newOrder.id,
                  assignedToEmail: newOrder.customerEmail,
                  assignedAt: new Date().toISOString()
                };
              }
              return keyObj;
            });
          });
        }
        
        updatedProductsPool = updatedProductsPool.map(p => {
          if (p.id === item.product.id) {
            return { ...p, stock: Math.max(0, p.stock - item.quantity) };
          }
          return p;
        });
      });

      setLicenseKeys(updatedLicenseKeysPool);
      setProducts(updatedProductsPool);
      upsertLocalOrder(newOrder);
      syncOrderToServer(newOrder);
      return;
    }

    let updatedLicenseKeysPool = [...licenseKeys];
    let updatedProductsPool = [...products];
    const newHistoryEntries: LicenseHistoryEntry[] = [];
    let missingLicenseKey = false;
    let missingKeyProductName = '';

    // If client doesn't hold the unassigned license key pool (normal customer/dealer session), delegate atomic allocation to server
    if (user?.role !== 'admin' || updatedLicenseKeysPool.length === 0) {
      upsertLocalOrder(newOrder);
      syncOrderToServer(newOrder);
      return;
    }

    const keyMatchesItem = (k: LicenseKey, itemProduct: Product) => {
      const kpId = String(k.productId || '').trim().toLowerCase();
      const kpName = String(k.productName || '').trim().toLowerCase();
      const pId = String(itemProduct.id || '').trim().toLowerCase();
      const pName = String(itemProduct.name || '').trim().toLowerCase();
      const kStatus = String(k.status || '').trim().toLowerCase();
      const isAvailable = kStatus === 'available' || (kStatus === '' && !k.assignedOrderId);
      if (!isAvailable) return false;
      return (pId && kpId === pId) || (pName && kpName === pName);
    };

    // Check genuine license key availability BEFORE mutating stock/pool
    for (const item of newOrder.items) {
      if ((item.product.category || 'software').toLowerCase() === 'software') {
        const avail = updatedLicenseKeysPool.filter(k => keyMatchesItem(k, item.product));
        if (avail.length < Math.max(1, Number(item.quantity || 1))) {
          missingLicenseKey = true;
          missingKeyProductName = item.product.name;
          break;
        }
      }
    }

    if (missingLicenseKey) {
      // Fall back to server-side allocation in case keys live on Hostinger MySQL rather than local state
      upsertLocalOrder(newOrder);
      syncOrderToServer(newOrder);
      return;
    }

    // Modify Order Items to map and append real license keys only
    const modifiedItems = newOrder.items.map(item => {
      if ((item.product.category || 'software').toLowerCase() === 'software') {
        const availableKeys = updatedLicenseKeysPool.filter(k => keyMatchesItem(k, item.product));

        const assignedKeysList: string[] = [];
        for (let q = 0; q < item.quantity; q++) {
          if (availableKeys[q]) {
            updatedLicenseKeysPool = updatedLicenseKeysPool.map(keyObj => {
              if (keyObj.id === availableKeys[q].id) {
                return {
                  ...keyObj,
                  status: 'sold',
                  assignedOrderId: newOrder.id,
                  assignedToEmail: newOrder.customerEmail,
                  assignedAt: new Date().toISOString()
                };
              }
              return keyObj;
            });
            assignedKeysList.push(availableKeys[q].key);

            newHistoryEntries.push({
              id: `lh-${Date.now()}-${Math.random().toString(36).substring(2,6)}`,
              keyId: availableKeys[q].id,
              keyString: availableKeys[q].key,
              productId: item.product.id,
              productName: item.product.name,
              action: 'Assigned',
              details: `Assigned automatically to customer ${newOrder.customerEmail} during checkout for Order ${newOrder.id}.`,
              timestamp: new Date().toISOString()
            });
          }
        }

        const remainingCount = updatedLicenseKeysPool.filter(
          k => k.productId === item.product.id && (k.status === 'available' || k.status === 'Available')
        ).length;
        const threshold = parseInt(localStorage.getItem(`threshold_${item.product.id}`) || '5');

        if (remainingCount < threshold) {
          addNotification(
            'Low Stock Alert',
            `Low stock alert for "${item.product.name}" (${remainingCount} keys remaining, threshold ${threshold}).`,
            'error'
          );
        }

        updatedProductsPool = updatedProductsPool.map(p => {
          if (p.id === item.product.id) {
            const nextStock = Math.max(0, p.stock - item.quantity);
            return { ...p, stock: nextStock };
          }
          return p;
        });

        return { ...item, assignedKeys: assignedKeysList };
      } else {
        updatedProductsPool = updatedProductsPool.map(p => {
          if (p.id === item.product.id) {
            const nextStock = Math.max(0, p.stock - item.quantity);
            return { ...p, stock: nextStock };
          }
          return p;
        });

        return item;
      }
    });

    setLicenseKeys(updatedLicenseKeysPool);
    setProducts(updatedProductsPool);
    if (newHistoryEntries.length > 0) {
      setLicenseHistory(prev => [...newHistoryEntries, ...prev]);
    }

    if (newOrder.couponCode) {
      setCoupons(prevCoupons =>
        prevCoupons.map(c =>
          c.code.toUpperCase() === newOrder.couponCode?.toUpperCase()
            ? { ...c, usageCount: c.usageCount + 1 }
            : c
        )
      );
    }

    const compiledFinalOrder: Order = {
      ...newOrder,
      items: modifiedItems
    };

    upsertLocalOrder(compiledFinalOrder);
    syncOrderToServer(compiledFinalOrder);

    // Apply B2B Referral Commission ONLY when a different customer purchases via a partner's referral code.
    // Never credit a dealer's own wholesale/prepaid discount or walletAmountUsed back into their wallet!
    if (compiledFinalOrder.paymentStatus === 'paid' && compiledFinalOrder.b2bReferralCode && compiledFinalOrder.total > 0) {
      const partner = resellers.find(r => r.referralCode.toUpperCase() === compiledFinalOrder.b2bReferralCode?.toUpperCase());
      const isSelfPurchase =
        partner && partner.email.toLowerCase().trim() === compiledFinalOrder.customerEmail.toLowerCase().trim();

      if (partner && partner.status === 'active' && !isSelfPurchase) {
        const commissionAmt = Math.round(compiledFinalOrder.total * ((partner.commissionRate || 10) / 100));
        if (commissionAmt > 0) {
          setResellers(prev => prev.map(r => {
            if (r.userId === partner.userId) {
              return {
                ...r,
                walletBalance: Math.round((r.walletBalance + commissionAmt) * 100) / 100,
                lifetimeEarnings: Math.round((r.lifetimeEarnings + commissionAmt) * 100) / 100
              };
            }
            return r;
          }));

          const newTxCommission: WalletTransaction = {
            id: `tx-comm-${compiledFinalOrder.id}-${Date.now()}`,
            resellerId: partner.userId,
            type: 'commission',
            amount: commissionAmt,
            status: 'completed',
            orderId: compiledFinalOrder.id,
            description: `B2B Referral Commission earned for Order Ref: ${compiledFinalOrder.id}`,
            createdAt: new Date().toISOString()
          };

          setWalletTransactionsState(prev => [newTxCommission, ...prev]);
          addNotification('B2B Commission Credited', `₹${commissionAmt.toLocaleString('en-IN')} commission credited to B2B Partner "${partner.name}".`, 'success');
        }
      }
    }

    if (compiledFinalOrder.paymentStatus === 'paid') {
      console.log('[AUTO-WHATSAPP] Gateway payment successful. Notification sent automatically by backend.');
      addNotification(
        'Order Successful',
        `License keys and receipt have been dispatched successfully to your WhatsApp and Email.`,
        'success'
      );
    }
  };

  const userEmailLower = (user?.email || '').toLowerCase().trim();
  const userIdStr = (user?.id || '').trim();
  const userPhone10 = (user?.phone || '').replace(/\D/g, '').slice(-10);

  const activeUserReseller = user
    ? resellers.find(r => {
        if (r.status === 'suspended') return false;
        const rEmail = (r.email || '').toLowerCase().trim();
        const rId = (r.userId || '').trim();
        const rPhone10 = (r.phone || '').replace(/\D/g, '').slice(-10);
        return (
          (userEmailLower && rEmail === userEmailLower) ||
          (userIdStr && rId === userIdStr) ||
          (userPhone10 && userPhone10.length === 10 && rPhone10 === userPhone10)
        );
      }) || null
    : null;
  const headerWalletBalance = activeUserReseller ? activeUserReseller.walletBalance : 0;
  const headerCashbackBalance = user
    ? computeCashbackBalance(walletTransactions, [
        activeUserReseller?.userId,
        userIdStr,
        userEmailLower
      ])
    : 0;

  const sessionTimeoutInProgressRef = useRef(false);

  const getJwtExpiryMs = (token: string | null | undefined): number | null => {
    if (!token || typeof token !== 'string') return null;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
      const payload = JSON.parse(atob(padded));
      const exp = Number(payload?.exp);
      if (!Number.isFinite(exp) || exp <= 0) return null;
      // Support both millisecond timestamps (server.ts signJwt) and standard Unix seconds
      return exp < 1e12 ? exp * 1000 : exp;
    } catch {
      return null;
    }
  };

  const performSignOut = useCallback((options: { expired?: boolean; notify?: boolean } = {}) => {
    const { expired = false, notify = true } = options;
    if (expired) {
      if (sessionTimeoutInProgressRef.current) return;
      sessionTimeoutInProgressRef.current = true;
      setTimeout(() => {
        sessionTimeoutInProgressRef.current = false;
      }, 2000);
    }

    // Clear all local auth tokens, user profile caches, and private session data
    setUser(null);
    setCart([]);
    setIsCartOpen(false);
    localStorage.removeItem('supabase_cart');
    localStorage.removeItem('supabase_orders');
    localStorage.removeItem('supabase_license_keys');
    localStorage.removeItem('supabase_license_history');
    localStorage.removeItem('supabase_b2b_resellers');
    localStorage.removeItem('supabase_b2b_transactions');
    localStorage.removeItem('supabase_user_session');
    localStorage.removeItem('customer_user');
    localStorage.removeItem('session_token');
    localStorage.removeItem('customer_session_token');
    localStorage.removeItem('admin_session_token');
    localStorage.removeItem('csrf_token');
    serverReadyRef.current = false;
    sessionExpiredNotifiedRef.current = '';

    // Clear server HttpOnly session cookies silently
    fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});

    setCurrentScreen('store');

    if (notify) {
      if (expired) {
        addNotification(
          'Session Timed Out',
          'Aapka session khatam ho gaya hai, aapko automatic sign out kar diya gaya hai. Kripya dobara login karein.',
          'warning'
        );
      } else {
        addNotification('Logged Out', 'You have been signed out successfully.', 'info');
      }
    }
  }, [addNotification]);

  const performSignOutRef = useRef(performSignOut);
  useEffect(() => {
    performSignOutRef.current = performSignOut;
  }, [performSignOut]);

  const refreshPrivateDataRef = useRef(refreshPrivateData);
  useEffect(() => {
    refreshPrivateDataRef.current = refreshPrivateData;
  }, [refreshPrivateData]);

  // Automatic Session Timeout Watchdog: checks active JWT expiry immediately, sets exact timer,
  // re-checks locally every 60s, and re-validates session with the server on focus / every 5m (no window.fetch mutation).
  useEffect(() => {
    if (!user) return;
    const getActiveToken = () =>
      user.role === 'admin'
        ? localStorage.getItem('admin_session_token') || localStorage.getItem('session_token') || ''
        : localStorage.getItem('customer_session_token') || localStorage.getItem('session_token') || '';

    const checkExpiry = () => {
      const activeToken = getActiveToken();
      if (!activeToken) return false;
      const expMs = getJwtExpiryMs(activeToken);
      if (expMs !== null && Date.now() >= expMs) {
        performSignOutRef.current({ expired: true, notify: true });
        return true;
      }
      return false;
    };

    checkExpiry();

    let exactTimer: ReturnType<typeof setTimeout> | null = null;
    const initialToken = getActiveToken();
    const expMs = getJwtExpiryMs(initialToken);
    if (expMs !== null) {
      const remainingMs = expMs - Date.now();
      // setTimeout overflows above ~24.8 days (2^31-1 ms), so cap timer and let the interval re-arm it
      if (remainingMs > 0 && remainingMs <= 2147000000) {
        exactTimer = setTimeout(() => {
          performSignOutRef.current({ expired: true, notify: true });
        }, remainingMs + 250);
      }
    }

    const intervalId = setInterval(checkExpiry, 60 * 1000);
    const serverCheckIntervalId = setInterval(() => {
      if (!checkExpiry()) {
        void refreshPrivateDataRef.current();
      }
    }, 5 * 60 * 1000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !checkExpiry()) {
        void refreshPrivateDataRef.current();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      if (exactTimer) clearTimeout(exactTimer);
      clearInterval(intervalId);
      clearInterval(serverCheckIntervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [user]);

  const handleLogoutAll = () => {
    performSignOut({ expired: false, notify: true });
  };

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen font-sans antialiased selection:bg-blue-600 selection:text-white flex flex-col justify-between" id="app-wrapper">
      
      {/* Dynamic Header */}
      <CustomerHeader
        currentScreen={currentScreen}
        setCurrentScreen={setCurrentScreen}
        cart={cart}
        setCart={setCart}
        isCartOpen={isCartOpen}
        setIsCartOpen={setIsCartOpen}
        toggleCart={() => {
          if (currentScreen === 'admin') return;
          setIsCartOpen(prev => !prev);
        }}
        user={user}
        setUser={setUser}
        addNotification={addNotification}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        isAuthOpen={isAuthOpen}
        setIsAuthOpen={handleSetIsAuthOpen}
        selectedSubcategory={selectedSubcategory}
        setSelectedSubcategory={setSelectedSubcategory}
        selectedProduct={selectedProduct}
        setSelectedProduct={setSelectedProduct}
        walletBalance={headerWalletBalance}
        cashbackBalance={headerCashbackBalance}
        isActiveReseller={!!activeUserReseller}
        onOpenAddMoney={() => {
          if (!user) {
            handleSetIsAuthOpen(true, false);
          } else {
            setIsWalletTopupOpen(true);
          }
        }}
        onOpenMyOrders={openMyOrdersHistory}
        onOpenProfile={openMyProfile}
        onRefreshAccount={() => {
          void refreshPrivateData();
        }}
      />

      {/* Screen Router */}
      <div className="flex-1" id="screen-renderer">
        {currentScreen !== 'admin' && (
          <CustomerWebsite
            products={products}
            coupons={coupons}
            banners={banners}
            cart={cart}
            setCart={setCart}
            isCartOpen={isCartOpen}
            setIsCartOpen={setIsCartOpen}
            user={user}
            setUser={setUser}
            addNotification={addNotification}
            onOrderPlaced={handleOrderPlaced}
            setCurrentScreen={setCurrentScreen}
            currentScreen={
              currentScreen === 'dashboard' ||
              currentScreen === 'b2b-signup' ||
              currentScreen === 'b2b-dashboard' ||
              currentScreen === 'prepaid-wallet' ||
              currentScreen === 'cashback-wallet'
                ? 'store'
                : currentScreen
            }
            cartDrawerOnly={
              currentScreen === 'dashboard' ||
              currentScreen === 'b2b-signup' ||
              currentScreen === 'b2b-dashboard' ||
              currentScreen === 'prepaid-wallet' ||
              currentScreen === 'cashback-wallet'
            }
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            isAuthOpen={isAuthOpen}
            setIsAuthOpen={handleSetIsAuthOpen}
            setPendingProduct={setPendingProduct}
            licenseKeys={licenseKeys}
            resellers={resellers}
            setResellers={setResellers}
            walletTransactions={walletTransactions}
            setWalletTransactions={setWalletTransactions}
            selectedSubcategory={selectedSubcategory}
            setSelectedSubcategory={setSelectedSubcategory}
            selectedProduct={selectedProduct}
            setSelectedProduct={setSelectedProduct}
            dealerSettings={dealerSettings}
            onOpenMyOrders={openMyOrdersHistory}
          />
        )}

        {currentScreen === 'b2b-dashboard' && (
          <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading B2B Dealer Dashboard...</div>}>
            <B2BDashboard
              user={user}
              products={products}
              orders={orders}
              resellers={resellers}
              walletTransactions={walletTransactions}
              addNotification={addNotification}
              setCurrentScreen={(screen) => setCurrentScreen(screen)}
              onAddToCart={(product, qty) => {
                setCart(prev => {
                  const existing = prev.find(i => i.product.id === product.id);
                  if (existing) {
                    return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + qty } : i);
                  }
                  return [...prev, { product, quantity: qty }];
                });
                setIsCartOpen(true);
                addNotification('Added to Cart', `${qty} × ${product.name} added at B2B rate.`, 'success');
              }}
              onOpenAddMoney={() => {
                if (!user) {
                  handleSetIsAuthOpen(true, false);
                } else {
                  setIsWalletTopupOpen(true);
                }
              }}
              onOpenLogin={() => handleSetIsAuthOpen(true, false)}
              dealerSettings={dealerSettings}
              onOpenMyOrders={openMyOrdersHistory}
            />
          </Suspense>
        )}

        {currentScreen === 'prepaid-wallet' && (
          <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading Prepaid Card Statement...</div>}>
            <PrepaidCardStatement
              user={user}
              activeReseller={activeUserReseller}
              walletTransactions={walletTransactions}
              onOpenAddMoney={() => {
                if (!user) {
                  handleSetIsAuthOpen(true, false);
                } else {
                  setIsWalletTopupOpen(true);
                }
              }}
              onOpenCashbackStatement={() => setCurrentScreen('cashback-wallet')}
              onOpenLogin={() => handleSetIsAuthOpen(true, false)}
            />
          </Suspense>
        )}

        {currentScreen === 'cashback-wallet' && (
          <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading Wallet Statement...</div>}>
            <CashbackWalletStatement
              user={user}
              activeReseller={activeUserReseller}
              walletTransactions={walletTransactions}
              orders={orders}
              dealerSettings={dealerSettings}
              onOpenPrepaidStatement={() => setCurrentScreen('prepaid-wallet')}
              onOpenLogin={() => handleSetIsAuthOpen(true, false)}
            />
          </Suspense>
        )}

        {currentScreen === 'b2b-signup' && (
          <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading B2B Partner Portal...</div>}>
            <B2bSignup
              onClose={() => setCurrentScreen('store')}
              setUser={setUser}
              addNotification={addNotification}
              resellers={resellers}
              setResellers={setResellers}
              setWalletTransactions={setWalletTransactions}
              dealerSettings={dealerSettings}
              onLoginSuccess={handleLoginSuccess}
              setIsAuthOpen={handleSetIsAuthOpen}
              setCurrentScreen={(screen) => setCurrentScreen(screen)}
            />
          </Suspense>
        )}

        {currentScreen === 'dashboard' && (
          (user && user.role !== 'admin') ? (
            <React.Fragment key={user.id || user.phone || user.email || 'guest'}>
              <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading dashboard...</div>}>
                <CustomerDashboard
                  orders={orders}
                  user={user}
                  addNotification={addNotification}
                  setCurrentScreen={setCurrentScreen}
                  setUser={setUser}
                  handleLogout={handleLogoutAll}
                  resellers={resellers}
                  setResellers={setResellers}
                  walletTransactions={walletTransactions}
                  setWalletTransactions={setWalletTransactions}
                  onOpenAddMoney={() => setIsWalletTopupOpen(true)}
                  dealerSettings={dealerSettings}
                  requestedTab={dashboardTabRequest}
                />
              </Suspense>
            </React.Fragment>
          ) : (
            <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-2xl border border-blue-100 shadow-sm text-center">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-slate-800 font-sans">Access Denied</h2>
              <p className="text-xs text-slate-500 mt-2">A verified customer login session is required to view assets and order history.</p>
              <button 
                onClick={() => {
                  setCurrentScreen('store');
                  handleSetIsAuthOpen(true, false);
                }} 
                className="mt-5 px-4 py-2 bg-blue-600 hover:bg-blue-750 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
              >
                Sign In as Customer
              </button>
            </div>
          )
        )}

        {currentScreen === 'admin' && (
          (user && user.role === 'admin') ? (
            <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading Admin Console...</div>}>
              <AdminPanel
                products={products}
                setProducts={setProducts}
                orders={orders}
                setOrders={setOrders}
                onReplaceOrdersFromServer={replaceOrdersFromServer}
                coupons={coupons}
                setCoupons={setCoupons}
                banners={banners}
                setBanners={setBanners}
                licenseKeys={licenseKeys}
                setLicenseKeys={setLicenseKeys}
                onBulkSaveLicenseKeys={persistLicenseKeysBatch}
                licenseHistory={licenseHistory}
                setLicenseHistory={setLicenseHistory}
                categories={categories}
                setCategories={setCategories}
                addNotification={addNotification}
                resellers={resellers}
                setResellers={setResellers}
                walletTransactions={walletTransactions}
                setWalletTransactions={setWalletTransactions}
                dealerSettings={dealerSettings}
                onDealerSettingsUpdated={handleDealerSettingsUpdated}
                onLogout={handleLogoutAll}
              />
            </Suspense>
          ) : (
            <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-2xl border border-red-100 shadow-sm text-center">
              <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-slate-800 font-sans">Access Denied</h2>
              <p className="text-xs text-slate-500 mt-2">You do not have administrative privileges to access this control center.</p>
              <button 
                onClick={() => {
                  setCurrentScreen('store');
                  handleSetIsAuthOpen(true, true);
                }} 
                className="mt-5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all animate-pulse"
              >
                Sign In as Administrator
              </button>
            </div>
          )
        )}

        {currentScreen === 'tracking' && (
          <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading Order Tracker...</div>}>
            <OrderTracking
              orders={orders}
              addNotification={addNotification}
            />
          </Suspense>
        )}
      </div>

      {/* Auth Modal Overlay */}
      <Suspense fallback={null}>
        {isAuthOpen && authModalIsAdmin ? (
          <AdminAuthModal
            isOpen={isAuthOpen}
            onClose={() => {
              handleSetIsAuthOpen(false);
              setPendingProduct(null);
            }}
            onLoginSuccess={(adminUser) => handleLoginSuccess(adminUser, [])}
            addNotification={addNotification}
          />
        ) : isAuthOpen ? (
          <AuthModal
            isOpen={isAuthOpen && !authModalIsAdmin}
            onClose={() => {
              handleSetIsAuthOpen(false);
              setPendingProduct(null);
            }}
            setUser={setUser}
            addNotification={addNotification}
            onLoginSuccess={handleLoginSuccess}
            resellers={resellers}
            setResellers={setResellers}
          />
        ) : null}
        {isWalletTopupOpen && (
          <PrepaidWalletModal
            isOpen={isWalletTopupOpen}
            onClose={() => setIsWalletTopupOpen(false)}
            user={user}
            activeReseller={activeUserReseller}
            walletTransactions={walletTransactions}
            setWalletTransactions={setWalletTransactions}
            addNotification={addNotification}
            onOpenB2BSignup={() => setCurrentScreen('b2b-signup')}
            dealerSettings={dealerSettings}
            onWalletBalanceUpdated={(updatedReseller, newTxs) => {
              setResellers((prev) => {
                const idx = prev.findIndex(
                  (r) =>
                    r.userId === updatedReseller.userId ||
                    (updatedReseller.email &&
                      r.email.toLowerCase() === updatedReseller.email.toLowerCase())
                );
                if (idx >= 0) {
                  const next = [...prev];
                  next[idx] = { ...next[idx], ...updatedReseller };
                  return next;
                }
                return [updatedReseller, ...prev];
              });
              if (newTxs.length > 0) {
                setWalletTransactions((prev) => {
                  const seen = new Set(prev.map((t) => t.id));
                  const fresh = newTxs.filter((t) => !seen.has(t.id));
                  return fresh.length > 0 ? [...fresh, ...prev] : prev;
                });
              }
            }}
          />
        )}
      </Suspense>

      {/* Footer Branding Area */}
      <footer className="bg-white border-t border-slate-200 text-slate-500 py-10" id="footer-branding">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <span className="font-sans font-semibold text-slate-900">Veera Computers</span>
          </div>
          <p className="text-xs max-w-md mx-auto leading-relaxed text-slate-500">
            A secure e-commerce environment featuring verified payment gateways, encrypted session authentication, automated WhatsApp &amp; email dispatch logs, and order tracking dashboards.
          </p>
          <div className="text-[10px] text-slate-400 font-mono flex items-center justify-center gap-1.5 pt-2 border-t border-slate-100 max-w-sm mx-auto">
            <span>Server Latency: 1.8ms</span>
            <span>•</span>
            <span>Version: 3.4.1 (Stable)</span>
          </div>
        </div>
      </footer>

      {/* Active Security Guard & Data Defense Badge */}
      <SecurityGuard
        user={user}
        onAutoLogout={() => setUser(null)}
        addNotification={addNotification}
      />

      {/* Floating Alerts & Toast Notification Stack */}
      <div className="fixed bottom-6 right-6 z-50 space-y-3.5 max-w-sm w-full" id="notification-stack">
        {notifications.map(notif => (
          <ToastItem
            key={notif.id}
            notif={notif}
            onClose={() => removeNotification(notif.id)}
          />
        ))}
      </div>

    </div>
  );
}
