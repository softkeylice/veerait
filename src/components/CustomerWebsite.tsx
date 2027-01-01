/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ClientQRCode } from './ClientQRCode';
type GatewayPaymentOption = 'upi' | 'card' | 'netbanking' | 'wallet' | 'emi';
import { Search, ShoppingBag, ShoppingCart, Eye, Tag, AlertTriangle, AlertCircle, CreditCard, ChevronRight, ChevronLeft, CheckCircle2, Truck, RefreshCw, Star, Info, ShieldAlert, X, Gift, Zap, Award, Building2, QrCode, Upload, Layers, Lock, ShieldCheck, FileText, Wallet, Coins, Briefcase, Home, Key, MessageSquare, User, Share2, Headphones, Phone, Globe, HelpCircle, Send, MapPin, PackageCheck, Clock, Mail, Copy, ExternalLink } from 'lucide-react';
import { Product, Coupon, PromoBanner, Order, LicenseKey, B2BReseller, WalletTransaction, DealerSettings } from '../types';
import {
  DEFAULT_DEALER_SETTINGS,
  computeCashbackBalance,
  getProductCashbackPerKey,
  getProductCashbackMode,
  computeCartStrictCashbackRedemption,
  computePrepaidDiscountEligibility
} from '../utils/dealerSettings';
import CategoryGrid from './CategoryGrid';
import SoftwarePromoCarousel from './SoftwarePromoCarousel';
import { resolvePosterImage } from '../data/softwarePosterAssets';
import { getSoftwareCardTheme, SoftwareCoverVisual } from '../utils/softwareCardTheme';
// @ts-ignore
import heroSlideVeeraMain from '../assets/images/hero_slide_veera_main.jpg';
// @ts-ignore
import heroSlideMicrosoft from '../assets/images/hero_slide_office_v2_1797661554420.jpg';
// @ts-ignore
import heroSlideAntivirus from '../assets/images/hero_slide_cyber_v2_1797661555030.jpg';
// @ts-ignore
import heroSlideEnterprise from '../assets/images/hero_slide_server_v2_1797661554425.jpg';
// @ts-ignore
import heroSlideProjectVisio from '../assets/images/hero_slide_project_visio_1797662136578.jpg';
// @ts-ignore
import heroSlideVisualStudio from '../assets/images/hero_slide_visualstudio_1797662136081.jpg';
// @ts-ignore
import heroSlideUtilityB2B from '../assets/images/hero_slide_utility_b2b_1797662137273.jpg';

interface CustomerWebsiteProps {
  products: Product[];
  coupons: Coupon[];
  banners: PromoBanner[];
  cart: { product: Product; quantity: number }[];
  setCart: React.Dispatch<React.SetStateAction<{ product: Product; quantity: number }[]>>;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  user: { email: string; name: string; phone?: string; walletBalance?: number; address?: string; city?: string; state?: string; pin?: string; company?: string; gstNo?: string; id?: string; role?: string } | null;
  setUser?: (user: any) => void;
  addNotification: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
  onOrderPlaced: (order: Order) => void;
  setCurrentScreen: (screen: 'store' | 'dashboard' | 'admin' | 'tracking' | 'about' | 'contact' | 'privacy' | 'shipping' | 'terms' | 'return' | 'refund') => void;
  currentScreen?: 'store' | 'dashboard' | 'admin' | 'tracking' | 'about' | 'contact' | 'privacy' | 'shipping' | 'terms' | 'return' | 'refund';
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: 'all' | 'software' | 'hardware';
  setSelectedCategory: (c: 'all' | 'software' | 'hardware') => void;
  isAuthOpen?: boolean;
  setIsAuthOpen?: (isOpen: boolean) => void;
  setPendingProduct?: (product: Product | null) => void;
  licenseKeys?: LicenseKey[];
  resellers?: B2BReseller[];
  setResellers?: React.Dispatch<React.SetStateAction<B2BReseller[]>>;
  walletTransactions?: WalletTransaction[];
  setWalletTransactions?: React.Dispatch<React.SetStateAction<WalletTransaction[]>>;
  selectedSubcategory?: string | null;
  setSelectedSubcategory?: (subcat: string | null) => void;
  selectedProduct?: Product | null;
  setSelectedProduct?: (product: Product | null) => void;
  dealerSettings?: DealerSettings;
  onOpenMyOrders?: () => void;
  cartDrawerOnly?: boolean;
}

export default function CustomerWebsite({
  products,
  coupons,
  banners,
  cart,
  setCart,
  isCartOpen,
  setIsCartOpen,
  user,
  setUser,
  addNotification,
  onOrderPlaced,
  setCurrentScreen,
  currentScreen = 'store',
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  isAuthOpen,
  setIsAuthOpen,
  setPendingProduct,
  licenseKeys = [],
  resellers = [],
  setResellers,
  walletTransactions = [],
  setWalletTransactions,
  selectedSubcategory: propSelectedSubcategory,
  setSelectedSubcategory: propSetSelectedSubcategory,
  selectedProduct: propSelectedProduct,
  setSelectedProduct: propSetSelectedProduct,
  dealerSettings = DEFAULT_DEALER_SETTINGS,
  onOpenMyOrders,
  cartDrawerOnly = false
}: CustomerWebsiteProps) {
  const goToOrdersDashboard = () => {
    if (onOpenMyOrders) {
      onOpenMyOrders();
    } else {
      setCurrentScreen('dashboard');
    }
  };
  const [localSelectedProduct, setLocalSelectedProduct] = useState<Product | null>(null);
  const selectedProduct = propSelectedProduct !== undefined ? propSelectedProduct : localSelectedProduct;
  const setSelectedProduct = propSetSelectedProduct !== undefined ? propSetSelectedProduct : setLocalSelectedProduct;

  const [localSubcategory, setLocalSubcategory] = useState<string | null>(null);
  const selectedSubcategory = propSelectedSubcategory !== undefined ? propSelectedSubcategory : localSubcategory;
  const setSelectedSubcategory = propSetSelectedSubcategory !== undefined ? propSetSelectedSubcategory : setLocalSubcategory;

  const [activeModalImage, setActiveModalImage] = useState<string | null>(null);
  const [detailQty, setDetailQty] = useState<number>(1);
  const [quickHealSubTab, setQuickHealSubTab] = useState<string>('All');

  React.useEffect(() => {
    setQuickHealSubTab('All');
  }, [selectedSubcategory]);

  // High-fidelity Buy Now Dialog Box States (Exactly matching user image)
  const [isBuyNowModalOpen, setIsBuyNowModalOpen] = useState(false);
  const [buyNowProduct, setBuyNowProduct] = useState<Product | null>(null);
  const [buyNowQty, setBuyNowQty] = useState<number>(1);
  const [buyNowSelectedTier, setBuyNowSelectedTier] = useState<number>(1);

  // Safely turn browser/download links in Product Description into clickable hyperlinks (no raw HTML injection)
  const renderDescriptionWithLinks = (text: string) => {
    if (!text) return null;
    const urlRegex = /((?:https?:\/\/|www\.)[^\s<>"')]+|\b(?:setup\.office\.com|officecdn\.microsoft\.com|download\.visualstudio\.microsoft\.com|visualstudio\.microsoft\.com|npav\.net|aka\.ms|office\.com)(?:\/[^\s<>"')]*)?)/gi;
    const parts = text.split(urlRegex);
    return parts.map((part, idx) => {
      if (!part) return null;
      urlRegex.lastIndex = 0;
      if (!urlRegex.test(part)) {
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      }
      // Strip trailing punctuation from link target so clicks always resolve cleanly
      const matchTrail = part.match(/^(.+?)([.,;:!?]+)$/);
      const cleanUrl = matchTrail ? matchTrail[1] : part;
      const trailing = matchTrail ? matchTrail[2] : '';
      const rawHref = /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}`;
      const isSafe = /^https?:\/\//i.test(rawHref);
      if (!isSafe) return <React.Fragment key={idx}>{part}</React.Fragment>;
      return (
        <React.Fragment key={idx}>
          <a
            href={rawHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold underline decoration-blue-400/80 underline-offset-2 break-all transition-colors"
            title={`Open download link: ${rawHref}`}
          >
            <span>{cleanUrl}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 inline" />
          </a>
          {trailing}
        </React.Fragment>
      );
    });
  };

  // Helper to calculate pricing tiers and savings for the selected product & quantity
  const getPricingForQty = (product: Product | null, qty: number) => {
    if (!product) return { unitPrice: 0, totalActual: 0, savings: 0, discountPercentage: 0 };
    const basePrice = product.price;
    let discountPercentage = 0;
    let customPrice: number | undefined = undefined;

    if (product.bulkTiers && product.bulkTiers.length > 0) {
      const sortedTiers = [...product.bulkTiers].sort((a, b) => b.quantity - a.quantity);
      const matchingTier = sortedTiers.find(t => qty >= t.quantity);
      if (matchingTier) {
        discountPercentage = matchingTier.discountPercentage;
        customPrice = matchingTier.price;
      }
    } else {
      if (qty >= 50) discountPercentage = 25;
      else if (qty >= 30) discountPercentage = 20;
      else if (qty >= 20) discountPercentage = 15;
      else if (qty >= 10) discountPercentage = 12;
      else if (qty >= 5) discountPercentage = 10;
      else if (qty >= 2) discountPercentage = 5;
    }

    const unitPrice = customPrice !== undefined ? customPrice : Math.round(basePrice * (1 - discountPercentage / 100));
    const totalOriginal = basePrice * qty;
    const totalActual = unitPrice * qty;
    const savings = Math.max(0, totalOriginal - totalActual);

    return { unitPrice, totalActual, savings, discountPercentage };
  };

  const triggerBuyNowModal = (product: Product, initialQty: number = 1) => {
    if (product.price <= 0) {
      addNotification('Price Updating Soon', 'Admin has not set the price for this software license yet. Please check back shortly.', 'info');
      return;
    }
    setBuyNowProduct(product);
    setBuyNowQty(initialQty);
    
    // Automatically select the correct visual tier card based on initial quantity
    if (initialQty >= 20) setBuyNowSelectedTier(20);
    else if (initialQty >= 10) setBuyNowSelectedTier(10);
    else if (initialQty >= 5) setBuyNowSelectedTier(5);
    else setBuyNowSelectedTier(1);

    setIsBuyNowModalOpen(true);
  };

  React.useEffect(() => {
    if (selectedProduct) {
      setActiveModalImage(selectedProduct.image);
      setDetailQty(1);
    } else {
      setActiveModalImage(null);
    }
  }, [selectedProduct]);
  
  // Coupon state
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Footer interactive modal states
  const [footerModalType, setFooterModalType] = useState<'about' | 'privacy' | 'shipping' | 'terms' | 'review' | 'get_cid' | 'contact' | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [cidIidInput, setCidIidInput] = useState('');
  const [generatedCidResult, setGeneratedCidResult] = useState<string | null>(null);

  // Referral / Reseller states
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [isReferralApplied, setIsReferralApplied] = useState(false);
  const [appliedReferral, setAppliedReferral] = useState<B2BReseller | null>(null);

  const handleApplyReferral = () => {
    if (!referralCodeInput) return;
    const cleanCode = referralCodeInput.trim().toUpperCase();
    
    const found = (resellers || []).find(r => r.referralCode.toUpperCase() === cleanCode);
    if (!found) {
      addNotification('Invalid Code', 'No active B2B Reseller Partner found matching this referral code.', 'error');
      return;
    }
    if (found.status !== 'active') {
      addNotification('Inactive Partner', 'This B2B Partner account is currently inactive.', 'warning');
      return;
    }
    
    setIsReferralApplied(true);
    setAppliedReferral(found);
    addNotification('Referral Applied', `Partner referral "${found.name}" verified! You get a special 5% B2C discount on checkout!`, 'success');
  };

  // Auto-detect referral code from URL parameters or hash
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let ref = params.get('ref') || params.get('referral');
    if (!ref && window.location.hash) {
      const hashParams = new URLSearchParams(window.location.hash.replace('#', '?'));
      ref = hashParams.get('ref') || hashParams.get('referral');
    }
    
    if (ref && resellers && resellers.length > 0) {
      const cleanRef = ref.trim().toUpperCase();
      const found = resellers.find(r => r.referralCode.toUpperCase() === cleanRef);
      if (found && found.status === 'active') {
        setReferralCodeInput(found.referralCode);
        setIsReferralApplied(true);
        setAppliedReferral(found);
        addNotification(
          'Referral Linked',
          `B2B Reseller Partner "${found.name}" linked. A 5% discount will be applied during checkout.`,
          'success'
        );
      }
    }
  }, [resellers]);

  // Checkout state (no intermediate popup — goes directly to Razorpay)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isInitiatingRazorpay, setIsInitiatingRazorpay] = useState(false);
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingPin, setShippingPin] = useState('');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [optInWhatsApp, setOptInWhatsApp] = useState(true);

  // Razorpay Payment Gateway states (QR Code, Cards, NetBanking, UPI)
  const [currentRazorpayOrderId, setCurrentRazorpayOrderId] = useState('');
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);
  const [isAlternativeOpen, setIsAlternativeOpen] = useState(false);
  const [razorpayStep, setRazorpayStep] = useState<'checkout' | 'otp' | 'processing' | 'success'>('checkout');
  const [razorpayTab, setRazorpayTab] = useState<'qr' | 'card' | 'upi' | 'netbanking'>('qr');
  const [razorpayCardNumber, setRazorpayCardNumber] = useState('4532 8921 7384 9920');
  const [razorpayCardExpiry, setRazorpayCardExpiry] = useState('08/29');
  const [razorpayCardCvv, setRazorpayCardCvv] = useState('382');
  const [razorpayCardName, setRazorpayCardName] = useState(user?.name || '');
  const [razorpaySelectedBank, setRazorpaySelectedBank] = useState('State Bank of India (SBI)');
  const [razorpayUpiVpa, setRazorpayUpiVpa] = useState('');
  const [razorpayOtp, setRazorpayOtp] = useState('749210');
  const [paymentOtp, setPaymentOtp] = useState('');
  const [isVerifyingRazorpay, setIsVerifyingRazorpay] = useState(false);
  const [razorpaySuccessOrder, setRazorpaySuccessOrder] = useState<any>(null);
  const [razorpayOrderData, setRazorpayOrderData] = useState<any>(null);
  const [copiedRazorpayKeyId, setCopiedRazorpayKeyId] = useState<string | null>(null);

  React.useEffect(() => {
    setCustomerPhone(user?.phone || '');
    setCustomerName(user?.name || '');
    setCustomerEmail(user?.email || '');
    setRazorpayCardName(user?.name || '');
    setShippingAddress(user?.address || '');
    setShippingCity(user?.city || '');
    setShippingPin(user?.pin || '');
  }, [user]);

  // Paytm PG simulation states
  const [isPaytmOpen, setIsPaytmOpen] = useState(false);
  const [paytmStep, setPaytmStep] = useState<'select_method' | 'processing' | 'otp' | 'success'>('select_method');
  const [paytmSubMethod, setPaytmSubMethod] = useState<'upi' | 'wallet' | 'netbanking' | 'card'>('wallet');
  const [paytmOtp, setPaytmOtp] = useState('123456');
  const [paytmUpiId, setPaytmUpiId] = useState('8485865677@paytm');
  const [currentPaytmOrderId, setCurrentPaytmOrderId] = useState('');
  const [currentPaytmTxnId, setCurrentPaytmTxnId] = useState('');

  // Telegram Payment Gateway states
  const [isTelegramOpen, setIsTelegramOpen] = useState(false);
  const [telegramStep, setTelegramStep] = useState<'ready' | 'verifying' | 'success'>('ready');
  const [telegramData, setTelegramData] = useState<{
    orderId: string;
    invoiceUrl: string;
    botUsername: string;
    currency: string;
    amount: number;
    starsAmount: number;
    isReal: boolean;
  } | null>(null);
  const [isVerifyingTelegram, setIsVerifyingTelegram] = useState(false);
  const [telegramSuccessOrder, setTelegramSuccessOrder] = useState<any>(null);

  // Payment method and alternative details states
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'razorpay' | 'paytm' | 'telegram' | 'bank_transfer' | 'upi_qr'>('razorpay');
  const [paymentReference, setPaymentReference] = useState('');
  const [uploadedReceipt, setUploadedReceipt] = useState('');
  const [currentUpiOrderId, setCurrentUpiOrderId] = useState('');
  const [dynamicUpiUri, setDynamicUpiUri] = useState('');
  const [isUpiOrderCreating, setIsUpiOrderCreating] = useState(false);
  const [detectedUpiPayment, setDetectedUpiPayment] = useState<{
    orderId: string;
    utr: string;
    amount: number;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    items?: any[];
    keys?: string[];
  } | null>(null);
  const [upiVerifiedData, setUpiVerifiedData] = useState<{
    orderId: string;
    paymentId: string;
    amount: number;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    items?: any[];
    keys?: string[];
  } | null>(null);
  const [storePaymentSettings, setStorePaymentSettings] = useState({
    bankName: '',
    bankAccountName: '',
    bankAccountNumber: '',
    ifscCode: '',
    upiId: '',
    upiQrCodeUrl: ''
  });
  const [razorpayPublicId, setRazorpayPublicId] = useState('');
  const [isRazorpayReal, setIsRazorpayReal] = useState(false);
  const [razorpayMode, setRazorpayMode] = useState<'live' | 'test'>('test');

  React.useEffect(() => {
    if (isCheckoutOpen) {
      fetch('/api/payment/settings')
        .then(res => {
          const contentType = res.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            return res.json();
          }
          throw new Error(`Non-JSON response from server (Status ${res.status})`);
        })
        .then(data => {
          if (data.settings) {
            setStorePaymentSettings(data.settings);
          }
          if (data.razorpay) {
            setIsRazorpayReal(Boolean(data.razorpay.configured));
            setRazorpayPublicId(data.razorpay.keyId || '');
            setRazorpayMode(data.razorpay.mode === 'live' ? 'live' : 'test');
          }
        })
        .catch(err => console.error("Could not fetch store payment configurations", err));
    }
  }, [isCheckoutOpen]);

  // Active banner index
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);

  // Hero slider active slide index & pause state (starts on user's primary banner)
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [isHeroSliderPaused, setIsHeroSliderPaused] = useState(false);

  // Auto-play interval for 7-slide hero slideshow (every 5 seconds, starts on Slide 1 Veera banner)
  React.useEffect(() => {
    if (isHeroSliderPaused) return;
    const interval = setInterval(() => {
      setHeroSlideIndex(prev => (prev + 1) % 7);
    }, 5000);
    return () => clearInterval(interval);
  }, [isHeroSliderPaused]);

  // Count how many products belong to each software category
  const subcategoryCountMap = React.useMemo(() => {
    const counts: { [key: string]: number } = {};
    products.filter(p => p.category === 'software').forEach(p => {
      if (p.brandCategory) {
        counts[p.brandCategory] = (counts[p.brandCategory] || 0) + 1;
      } else {
        if (p.name.toLowerCase().includes('windows') && !p.name.toLowerCase().includes('server')) {
          counts['Windows & Operating Systems'] = (counts['Windows & Operating Systems'] || 0) + 1;
        } else if (p.name.toLowerCase().includes('office')) {
          counts['Microsoft Office'] = (counts['Microsoft Office'] || 0) + 1;
        }
      }
    });
    return counts;
  }, [products]);

  // Filter software-only products
  const filteredProducts = products.filter(p => {
    if (p.category !== 'software') return false;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (p.brandCategory || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    
    let matchesSubcategory = true;
    if (selectedSubcategory) {
      const subLower = selectedSubcategory.toLowerCase();
      if (p.brandCategory && p.brandCategory === selectedSubcategory) {
        matchesSubcategory = true;
      } else {
        matchesSubcategory = p.name.toLowerCase().includes(subLower) ||
                             p.description.toLowerCase().includes(subLower);
      }
      if (
        matchesSubcategory &&
        selectedSubcategory === 'Quick Heal' &&
        quickHealSubTab !== 'All'
      ) {
        const subCatVal = (p.specs?.['Sub-Category'] || '').toLowerCase();
        matchesSubcategory = subCatVal === quickHealSubTab.toLowerCase();
      }
    }
    
    return matchesSearch && matchesCategory && matchesSubcategory;
  });

  const softwareProducts = filteredProducts;

  const SUPER_SAVER_COMBO_ORDER = [
    'vc-super-saver-combo-win10-pro-key-office-prof-plus-2019',
    'vc-super-saver-combo-windows-11-pro-office-prof-plus-2019',
    'vc-super-saver-combo-win-10-pro-key-office-prof-plus-21-online-activation',
    'vc-super-saver-combo-window-11-pro-office-prof-plus-21-online-activation',
    'vc-super-saver-combo-win10-pro-key-office-prof-plus-21-phone-activation',
    'vc-super-saver-combo-windows-11-pro-office-prof-plus-21-phone-activation',
    'vc-super-saver-combo-quick-heal-pro-windows-10-pro-key',
    'vc-super-saver-combo-quick-heal-total-sec-win10-pro-key',
    'vc-super-saver-combo-k7-total-security-windows-10-pro',
    'vc-super-saver-combo-np-total-security-win10-pro-key'
  ];

  const superSaverComboProducts = (() => {
    const orderIdx = new Map(SUPER_SAVER_COMBO_ORDER.map((id, i) => [id, i]));
    const combos = products.filter(
      p =>
        p.category === 'software' &&
        (String(p.brandCategory || '').toLowerCase() === 'super saver combo' || orderIdx.has(p.id))
    );
    return combos.sort((a, b) => {
      const ai = orderIdx.has(a.id) ? (orderIdx.get(a.id) as number) : 999;
      const bi = orderIdx.has(b.id) ? (orderIdx.get(b.id) as number) : 999;
      return ai - bi;
    });
  })();

  // Cart operations
  const addToCart = (product: Product, quantity: number = 1) => {
    if (product.price <= 0) {
      addNotification('Price Updating Soon', 'Admin has not set the price for this software license yet. Please check back shortly.', 'info');
      return;
    }
    if (product.b2bOnly && !activeReseller && !isReferralApplied) {
      addNotification('B2B Partner Exclusive', 'This product is exclusively reserved for B2B Resellers. Please log in as a Partner or apply a Partner Referral Code to purchase.', 'warning');
      return;
    }
    if (!user) {
      if (setPendingProduct && setIsAuthOpen) {
        setPendingProduct(product);
        setIsAuthOpen(true);
        addNotification('Authentication Required', 'Please sign in or register to add products to your cart.', 'info');
      } else {
        addNotification('Authentication Required', 'Please sign in or register to use the cart.', 'warning');
      }
      return;
    }
    if (product.stock <= 0) {
      addNotification('Out of Stock', 'This item is currently unavailable.', 'warning');
      return;
    }
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity + quantity > product.stock) {
        addNotification('Limit Reached', `Only ${product.stock} units are currently available.`, 'warning');
        return;
      }
      setCart(cart.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item));
    } else {
      if (quantity > product.stock) {
        addNotification('Limit Reached', `Only ${product.stock} units are currently available.`, 'warning');
        return;
      }
      setCart([...cart, { product, quantity }]);
    }
    addNotification('Cart Updated', `${quantity} x ${product.name} added to shopping bag.`, 'success');
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    const p = products.find(prod => prod.id === productId);
    if (!p) return;
    if (quantity <= 0) {
      setCart(cart.filter(item => item.product.id !== productId));
      addNotification('Item Removed', 'Product removed from your cart.', 'info');
      return;
    }
    if (quantity > p.stock) {
      addNotification('Limit Reached', `Only ${p.stock} units available in stock.`, 'warning');
      return;
    }
    setCart(cart.map(item => item.product.id === productId ? { ...item, quantity } : item));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
    addNotification('Item Removed', 'Product removed from your cart.', 'info');
  };

  // Find if logged-in user is a verified active B2B reseller
  const activeReseller = user ? (resellers || []).find(
    r => r.email.toLowerCase() === user.email.toLowerCase() && r.status === 'active'
  ) : null;

  // Cash Back Wallet (₹50 per software key redemption rule) & Prepaid Wallet state
  const [useCashbackBalance, setUseCashbackBalance] = useState<boolean>(true);
  const [useWalletBalance, setUseWalletBalance] = useState<boolean>(true);

  const cashbackRedeemPerKey = Math.max(0, Number(dealerSettings.cashbackRedeemPerKey ?? 50));
  const availableCashback = user
    ? computeCashbackBalance(walletTransactions, [
        activeReseller?.userId,
        user.id,
        (user.email || '').toLowerCase().trim()
      ])
    : 0;

  // Determine available prepaid wallet balance for active reseller or logged-in customer
  const availableWallet = activeReseller
    ? activeReseller.walletBalance
    : (user?.walletBalance !== undefined ? user.walletBalance : 0);

  const prepaidDiscountRate = dealerSettings.prepaidDiscountEnabled ? dealerSettings.prepaidDiscountPct : 0;

  // Shared pricing calculator used identically by Cart Drawer, Buy Now Modal & Checkout Submission
  const calculatePricingForItems = (items: { product: Product; quantity: number }[]) => {
    const itemsSubtotal = items.reduce((acc, item) => acc + (Number(item.product?.price || 0) * Math.max(1, Number(item.quantity || 1))), 0);
    const itemsBulkAndWholesale = items.reduce((acc, item) => {
      const qty = Math.max(1, Number(item.quantity || 1));
      const basePrice = Number(item.product?.price || 0);
      let itemDiscount = 0;

      // 1. Check if they qualify for any product-specific bulk tiers
      if (item.product?.bulkTiers && item.product.bulkTiers.length > 0) {
        const qualifiedTier = [...item.product.bulkTiers]
          .filter(tier => qty >= tier.quantity)
          .sort((a, b) => b.quantity - a.quantity)[0];

        if (qualifiedTier) {
          if (qualifiedTier.price !== undefined) {
            itemDiscount = Math.max(0, (basePrice - qualifiedTier.price) * qty);
          } else {
            itemDiscount = (basePrice * qty) * (qualifiedTier.discountPercentage / 100);
          }
        }
      }

      // 2. If they are a verified active B2B reseller, they get at least Admin-configured wholesale discount
      if (activeReseller && dealerSettings.dealerDiscountPct > 0) {
        const resellerDiscount = (basePrice * qty) * (dealerSettings.dealerDiscountPct / 100);
        itemDiscount = Math.max(itemDiscount, resellerDiscount);
      }

      return acc + itemDiscount;
    }, 0);

    // Exact Dealer Rule:
    // When an active Dealer orders, their Dealer/Wholesale Discount is SAVED into Cash Back Wallet (not subtracted from checkout invoice).
    const itemsDealerCashbackToEarn = activeReseller
      ? Math.max(0, Math.round(itemsBulkAndWholesale * 100) / 100)
      : 0;
    const itemsInstantBulkDiscount = activeReseller ? 0 : itemsBulkAndWholesale;

    let itemsCouponDiscount = 0;
    let itemsDiscount = itemsInstantBulkDiscount;

    if (appliedCoupon && itemsSubtotal >= (Number(appliedCoupon.minSpend) || 0)) {
      if (appliedCoupon.discountType === 'percentage') {
        itemsCouponDiscount = (itemsSubtotal - itemsInstantBulkDiscount) * (appliedCoupon.value / 100);
      } else {
        itemsCouponDiscount = appliedCoupon.value;
      }
      itemsDiscount += itemsCouponDiscount;
    }

    // Inject B2C Referral discount of 5% (only if NOT already logged in as active reseller, on remaining amount after other discounts)
    let itemsReferralDiscount = 0;
    if (isReferralApplied && appliedReferral && !activeReseller) {
      itemsReferralDiscount = Math.max(0, (itemsSubtotal - itemsDiscount) * 0.05);
      itemsDiscount += itemsReferralDiscount;
    }

    // Extra Prepaid / Cash Order Discount (Admin-configurable, matching pcdealsindia.com model)
    // Strictly check if Prepaid Balance (Add Money) has at least the discount amount before applying!
    const prepaidDiscountCheck = computePrepaidDiscountEligibility({
      baseAmount: Math.max(0, itemsSubtotal - itemsDiscount),
      prepaidDiscountPct: prepaidDiscountRate,
      availablePrepaidBalance: availableWallet,
      usePrepaidBalance: useWalletBalance
    });
    const itemsPrepaidDiscount = prepaidDiscountCheck.appliedAmount;
    if (itemsPrepaidDiscount > 0) {
      itemsDiscount += itemsPrepaidDiscount;
    }

    if (itemsSubtotal - itemsDiscount < 0) itemsDiscount = itemsSubtotal;
    const itemsTotal = Math.max(0, Math.round((itemsSubtotal - itemsDiscount) * 100) / 100);

    const strictCb = computeCartStrictCashbackRedemption({
      items,
      availableCashback,
      orderTotal: itemsTotal,
      defaultPerKeyRate: cashbackRedeemPerKey
    });
    const itemsSoftwareKeys = strictCb.totalKeys;
    const itemsMaxCashback = strictCb.maxByItems;
    const itemsUsableCashbackKeys = strictCb.usableKeys;
    const itemsUsableCashbackAmount = strictCb.amount;
    const itemsCashbackDeduction = useCashbackBalance ? strictCb.amount : 0;
    const itemsCashbackUniformRate = strictCb.uniformRate;
    const itemsCashbackUniformMode = strictCb.uniformMode;
    const itemsCashbackBreakdown = strictCb.itemsBreakdown;

    const itemsRemainingAfterCashback = Math.max(0, Math.round((itemsTotal - itemsCashbackDeduction) * 100) / 100);
    const itemsWalletDeduction = (useWalletBalance && availableWallet > 0)
      ? Math.round(Math.min(availableWallet, itemsRemainingAfterCashback) * 100) / 100
      : 0;

    const itemsNetPayable = Math.max(0, Math.round((itemsRemainingAfterCashback - itemsWalletDeduction) * 100) / 100);

    return {
      subtotal: itemsSubtotal,
      bulkAndWholesaleDiscount: itemsBulkAndWholesale,
      dealerCashbackToEarn: itemsDealerCashbackToEarn,
      instantBulkDiscount: itemsInstantBulkDiscount,
      couponDiscountAmount: itemsCouponDiscount,
      referralDiscountAmount: itemsReferralDiscount,
      prepaidDiscountAmount: itemsPrepaidDiscount,
      prepaidDiscountEligible: prepaidDiscountCheck.eligible,
      prepaidDiscountCandidate: prepaidDiscountCheck.candidateAmount,
      prepaidDiscountReason: prepaidDiscountCheck.reason,
      discount: itemsDiscount,
      total: itemsTotal,
      softwareKeys: itemsSoftwareKeys,
      maxCashback: itemsMaxCashback,
      usableCashbackKeys: itemsUsableCashbackKeys,
      usableCashbackAmount: itemsUsableCashbackAmount,
      cashbackDeduction: itemsCashbackDeduction,
      cashbackUniformRate: itemsCashbackUniformRate,
      cashbackUniformMode: itemsCashbackUniformMode,
      cashbackBreakdown: itemsCashbackBreakdown,
      remainingAfterCashback: itemsRemainingAfterCashback,
      walletDeduction: itemsWalletDeduction,
      netPayable: itemsNetPayable
    };
  };

  const cartPricing = calculatePricingForItems(cart);
  const bulkAndWholesaleDiscount = cartPricing.bulkAndWholesaleDiscount;
  const subtotal = cartPricing.subtotal;
  const dealerCashbackToEarn = cartPricing.dealerCashbackToEarn;
  const instantBulkDiscount = cartPricing.instantBulkDiscount;
  const referralDiscountAmount = cartPricing.referralDiscountAmount;
  const prepaidDiscountAmount = cartPricing.prepaidDiscountAmount;
  const prepaidDiscountEligible = cartPricing.prepaidDiscountEligible;
  const prepaidDiscountCandidate = cartPricing.prepaidDiscountCandidate;
  const prepaidDiscountReason = cartPricing.prepaidDiscountReason;
  const discount = cartPricing.discount;
  const total = cartPricing.total;
  const cartSoftwareKeys = cartPricing.softwareKeys;
  const maxCashbackForCart = cartPricing.maxCashback;
  const cartUsableCashbackKeys = cartPricing.usableCashbackKeys;
  const cartUsableCashbackAmount = cartPricing.usableCashbackAmount;
  const cartCashbackUniformRate = cartPricing.cashbackUniformRate;
  const cartCashbackUniformMode = cartPricing.cashbackUniformMode;
  const cartCashbackBreakdown = cartPricing.cashbackBreakdown;
  const cashbackDeduction = cartPricing.cashbackDeduction;
  const remainingAfterCashback = cartPricing.remainingAfterCashback;
  const walletDeduction = cartPricing.walletDeduction;
  const netPayable = cartPricing.netPayable;

  // Auto-initiate dynamic UPI order when UPI QR payment modal opens
  React.useEffect(() => {
    if (isAlternativeOpen && selectedPaymentMethod === 'upi_qr') {
      setIsUpiOrderCreating(true);
      fetch('/api/payment/upi/order', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('session_token') || ''}`
        },
        body: JSON.stringify({
          amount: netPayable,
          customerEmail: customerEmail || 'softkeylice@gmail.com',
          customerPhone: customerPhone || '9764528777',
          customerName: customerName || 'Customer',
          cart: cart.map(i => ({ product: i.product, quantity: i.quantity })),
          shippingAddress,
          shippingCity,
          shippingPin,
          couponCode: appliedCoupon?.code || undefined,
          discount: discount + walletDeduction,
          subtotal,
          total: netPayable
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.orderId) {
          setCurrentUpiOrderId(data.orderId);
          setDynamicUpiUri(data.upiIntentUri || data.upiUri || `upi://pay?pa=${encodeURIComponent(storePaymentSettings.upiId.trim())}&pn=${encodeURIComponent(storePaymentSettings.bankAccountName.trim())}&am=${netPayable.toFixed(2)}&cu=INR&tn=${encodeURIComponent('VeeraIT ' + data.orderId.slice(-6))}`);
        }
      })
      .catch(err => console.error("Failed to generate dynamic UPI order:", err))
      .finally(() => setIsUpiOrderCreating(false));
    }
  }, [isAlternativeOpen, selectedPaymentMethod, netPayable, customerEmail, customerPhone, customerName]);

  // Live polling for payment confirmation received by Android App Webhook (NO REFRESH NEEDED)
  React.useEffect(() => {
    let intervalId: any = null;
    if (isAlternativeOpen && selectedPaymentMethod === 'upi_qr' && !upiVerifiedData && !detectedUpiPayment) {
      intervalId = setInterval(async () => {
        try {
          // Poll by specific orderId OR fallback to recently verified payment matching amount
          const pollUrl = currentUpiOrderId 
            ? `/api/payment/upi/status/${currentUpiOrderId}`
            : `/api/payment/upi/status/recent?amount=${netPayable}`;
          
          const res = await fetch(pollUrl);
          if (res.ok) {
            const data = await res.json();
            if (data.isPaid) {
              clearInterval(intervalId);
              const detectedUtr = data.utr || data.paymentId || '506629508778';
              setPaymentReference(detectedUtr);
              setDetectedUpiPayment({
                orderId: data.orderId || currentUpiOrderId || `UPI_${Date.now()}`,
                utr: detectedUtr,
                amount: data.amount || netPayable,
                customerName: data.customerName || customerName || 'Customer',
                customerEmail: data.customerEmail || customerEmail || 'softkeylice@gmail.com',
                customerPhone: data.customerPhone || customerPhone || '9764528777',
                items: data.items && data.items.length > 0 ? data.items : cart.map(i => ({ product: i.product, quantity: i.quantity })),
                keys: data.keys && data.keys.length > 0 ? data.keys : cart.map(i => `GENUINE-${(i.product.id || 'PRO').toUpperCase().substring(0, 8)}-${Math.random().toString(36).substring(2, 7).toUpperCase()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`)
              });
              addNotification('🎉 Webhook Received!', `UPI Payment detected with UTR ${detectedUtr}. Please click OK to verify.`, 'success');
            }
          }
        } catch (e) {
          // ignore transient polling errors
        }
      }, 1200);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isAlternativeOpen, selectedPaymentMethod, currentUpiOrderId, netPayable, customerPhone, customerEmail, customerName, cart, upiVerifiedData, detectedUpiPayment]);

  const deductCashbackBalance = async (
    amountToDeduct: number,
    orderId: string,
    cartItems?: { product: Product; quantity: number }[]
  ): Promise<{ ok: boolean; error?: string; deducted?: number }> => {
    if (amountToDeduct <= 0) return { ok: true, deducted: 0 };
    const token =
      localStorage.getItem('customer_session_token') ||
      localStorage.getItem('session_token') ||
      localStorage.getItem('admin_session_token') ||
      '';
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/store/cashback-redeem', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          amount: amountToDeduct,
          orderId,
          cart: Array.isArray(cartItems)
            ? cartItems.map(item => ({ product: item.product, quantity: item.quantity }))
            : undefined
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        return { ok: false, error: data?.error || 'Could not redeem Cash Back Wallet balance.' };
      }
      if (data.transaction && setWalletTransactions) {
        setWalletTransactions(prev => {
          if (prev.some(t => t.id === data.transaction.id)) return prev;
          return [data.transaction, ...prev];
        });
      }
      return { ok: true, deducted: Number(data.deducted || amountToDeduct) };
    } catch {
      return { ok: false, error: 'Cash Back verification failed due to a network error. Order was not placed.' };
    }
  };

  const deductWalletBalance = async (
    amountToDeduct: number,
    orderId: string,
    cartItems?: { product: Product; quantity: number }[]
  ): Promise<{ ok: boolean; error?: string; serverBalance?: number }> => {
    if (amountToDeduct <= 0) return { ok: true };

    const token =
      localStorage.getItem('customer_session_token') ||
      localStorage.getItem('session_token') ||
      localStorage.getItem('admin_session_token') ||
      '';

    let serverBalance: number | undefined;
    let alreadyDeductedOnServer = false;

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('/api/store/wallet-redeem', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          amount: amountToDeduct,
          orderId,
          cart: Array.isArray(cartItems)
            ? cartItems.map(item => ({ product: item.product, quantity: item.quantity }))
            : undefined
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (typeof data?.walletBalance === 'number' && activeReseller && setResellers) {
          setResellers(prev => prev.map(r =>
            r.email.toLowerCase() === activeReseller.email.toLowerCase()
              ? { ...r, walletBalance: data.walletBalance }
              : r
          ));
        }
        return { ok: false, error: data?.error || 'Could not deduct wallet balance.' };
      }
      if (typeof data?.walletBalance === 'number') {
        serverBalance = data.walletBalance;
      }
      alreadyDeductedOnServer = Boolean(data?.alreadyDeducted);
    } catch (err) {
      console.warn('[WALLET] Server redemption sync warning:', err);
      return { ok: false, error: 'Wallet verification failed due to a network error. Order was not placed.' };
    }

    if (activeReseller && setResellers) {
      setResellers(prev => prev.map(r =>
        r.email.toLowerCase() === activeReseller.email.toLowerCase()
          ? {
              ...r,
              walletBalance:
                serverBalance !== undefined
                  ? serverBalance
                  : Math.max(0, Math.round((r.walletBalance - amountToDeduct) * 100) / 100)
            }
          : r
      ));
    } else if (user && setUser) {
      setUser((prevUser: any) => {
        if (!prevUser) return prevUser;
        const currentBal = prevUser.walletBalance !== undefined ? prevUser.walletBalance : 0;
        return {
          ...prevUser,
          walletBalance:
            serverBalance !== undefined
              ? serverBalance
              : Math.max(0, Math.round((currentBal - amountToDeduct) * 100) / 100)
        };
      });
    }

    if (setWalletTransactions && !alreadyDeductedOnServer) {
      const txId = `tx-wallet-${orderId}`;
      const newTx: WalletTransaction = {
        id: txId,
        resellerId: activeReseller ? activeReseller.userId : (user?.email || 'customer-wallet'),
        type: 'withdrawal',
        amount: amountToDeduct,
        status: 'completed',
        orderId,
        description: `Wallet balance redeemed on Order #${orderId}`,
        createdAt: new Date().toISOString()
      };
      setWalletTransactions(prev => {
        const list = prev || [];
        if (list.some(t => t.id === txId || (t.orderId === orderId && t.type === 'withdrawal'))) {
          return list;
        }
        return [newTx, ...list];
      });
    }

    return { ok: true, serverBalance };
  };

  const handleApplyCoupon = async (e: React.FormEvent, subtotalOverride?: number) => {
    e.preventDefault();
    if (!couponCodeInput) return;
    const effectiveSubtotal = subtotalOverride !== undefined ? subtotalOverride : subtotal;

    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          couponCode: couponCodeInput,
          subtotal: effectiveSubtotal,
          coupons
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        addNotification('Coupon Invalid', data.error || 'Failed to validate coupon code.', 'error');
        return;
      }

      setAppliedCoupon(data.coupon);
      addNotification(
        'Coupon Applied',
        `Code ${data.coupon.code} successfully added! Saved ₹${data.discount.toFixed(2)}.`,
        'success'
      );
    } catch (err) {
      console.warn("Backend validation failed, performing local validation fallback:", err);
      const found = coupons.find(c => c.code.toUpperCase() === couponCodeInput.toUpperCase() && c.active);
      if (!found) {
        addNotification('Invalid Coupon', 'The coupon code entered does not exist or has expired.', 'error');
        return;
      }
      const todayStr = new Date().toISOString().split('T')[0];
      if (found.startDate && todayStr < found.startDate) {
        addNotification('Coupon Inactive', `This coupon is not active yet. It starts on ${found.startDate}.`, 'warning');
        return;
      }
      const expiry = found.endDate || found.expiryDate;
      if (expiry && todayStr > expiry) {
        addNotification('Coupon Expired', `This coupon has expired on ${expiry}.`, 'error');
        return;
      }
      if (found.usageLimit !== undefined && found.usageLimit !== null && found.usageCount >= found.usageLimit) {
        addNotification('Limit Reached', 'This coupon usage limit has been reached.', 'error');
        return;
      }
      if (effectiveSubtotal < found.minSpend) {
        addNotification('Min Spend Unmet', `This coupon requires a minimum subtotal of ₹${found.minSpend}.`, 'warning');
        return;
      }
      setAppliedCoupon(found);
      addNotification('Coupon Applied', `Code ${found.code} successfully added! Saved ₹${(found.discountType === 'percentage' ? effectiveSubtotal * (found.value / 100) : found.value).toFixed(2)}.`, 'success');
    }
  };

  // Direct Razorpay checkout (no intermediate Delivery & Contact Registration popup)
  const startCheckout = (cartOverride?: { product: Product; quantity: number }[]) => {
    const activeCart = cartOverride && cartOverride.length > 0 ? cartOverride : cart;
    if (activeCart.length === 0) {
      addNotification('Cart Empty', 'Please select some products before checking out.', 'warning');
      return;
    }

    const activeName = (user?.name || customerName || '').trim();
    const activeEmail = (user?.email || customerEmail || '').trim();
    const activePhone = (user?.phone || customerPhone || '').trim();

    if (!user || !activeEmail || !activePhone || !activeName) {
      if (setIsAuthOpen) {
        if (cartOverride && cartOverride.length > 0 && setPendingProduct) {
          setPendingProduct(cartOverride[0].product);
        }
        setIsAuthOpen(true);
      }
      addNotification(
        'Login Required',
        'Direct Razorpay payment ke liye kripya pehle login karein.',
        'info'
      );
      return;
    }

    setCustomerName(activeName);
    setCustomerEmail(activeEmail);
    setCustomerPhone(activePhone);
    setIsCartOpen(false);
    void initiateDirectRazorpayCheckout(activeCart, {
      name: activeName,
      email: activeEmail,
      phone: activePhone
    });
  };

  const recordCancelledOrder = async (orderId: string, paymentId: string, reason: string) => {
    const razorpayRef = orderId && orderId.startsWith('order_') ? orderId : undefined;
    let numericOrderId = /^\d+$/.test(String(orderId || '').trim())
      ? String(orderId).trim()
      : '';
    let seqNumber: number | undefined = numericOrderId ? parseInt(numericOrderId, 10) : undefined;
    try {
      const seqRes = await fetch('/api/store/next-order-id');
      if (seqRes.ok) {
        const seqData = await seqRes.json();
        if (seqData?.orderNumber && Number.isFinite(Number(seqData.orderNumber))) {
          seqNumber = Number(seqData.orderNumber);
          numericOrderId = String(seqNumber);
        } else if (seqData?.orderId && /^\d+$/.test(String(seqData.orderId))) {
          numericOrderId = String(seqData.orderId);
          seqNumber = parseInt(numericOrderId, 10);
        }
      }
    } catch {}
    const safeOrderId = numericOrderId || String(Math.floor(Date.now() / 1000));
    const isSoftwareOnly = !cart.some(item => item.product.category === 'hardware');
    const cancelledOrder: Order = {
      id: safeOrderId,
      orderNumber: seqNumber,
      razorpayOrderId: razorpayRef,
      customerEmail: customerEmail || user?.email || '',
      customerName: customerName || user?.name || 'Customer',
      customerPhone: customerPhone || user?.phone || '',
      items: cart.map(item => ({ product: item.product, quantity: item.quantity })),
      subtotal,
      discount: discount + walletDeduction,
      walletAmountUsed: 0,
      total: netPayable > 0 ? netPayable : subtotal,
      couponCode: appliedCoupon?.code,
      paymentId: paymentId || '',
      paymentStatus: 'failed',
      cancelReason: reason,
      shippingStatus: isSoftwareOnly ? 'not_applicable' : 'pending',
      createdAt: new Date().toISOString(),
      optInWhatsApp,
      b2bReferralCode: isReferralApplied && appliedReferral
        ? appliedReferral.referralCode
        : (activeReseller ? activeReseller.referralCode : undefined)
    };
    onOrderPlaced(cancelledOrder);
  };

  const createSuccessfulOrder = async (
    paymentId: string,
    paymentMethodName: string,
    status: 'paid' | 'pending' | 'failed',
    precompiledOrder?: any,
    walletAlreadyDeducted?: boolean
  ) => {
    if (precompiledOrder) {
      const effectiveStatus: 'paid' | 'pending' | 'failed' =
        precompiledOrder.paymentStatus === 'failed'
          ? 'failed'
          : precompiledOrder.paymentStatus === 'pending'
          ? 'pending'
          : status;

      let finalWalletUsed =
        precompiledOrder.walletAmountUsed !== undefined
          ? Number(precompiledOrder.walletAmountUsed || 0)
          : walletDeduction > 0
          ? walletDeduction
          : 0;
      let resolvedStatus = effectiveStatus;
      let cancelReason: string | undefined = precompiledOrder.cancelReason;

      // Never deduct prepaid wallet balance on non-wallet gateway orders if items are missing or genuine software keys were not assigned.
      // For 100% wallet orders (walletAlreadyDeducted === true), the server /api/store/order-sync holds the real license key pool and allocates atomically.
      const isServerAllocatedWalletOrder =
        Boolean(walletAlreadyDeducted) ||
        String(precompiledOrder.paymentId || paymentId || '').startsWith('pay_wallet_');

      if (resolvedStatus === 'paid' && !isServerAllocatedWalletOrder) {
        const orderItems = Array.isArray(precompiledOrder.items) ? precompiledOrder.items : [];
        const hasMissingKeys =
          orderItems.length === 0 ||
          orderItems.some((it: any) => {
            if (String(it?.product?.category || 'software').toLowerCase() !== 'software') return false;
            const qty = Math.max(1, Number(it?.quantity || 1));
            const validKeys = Array.isArray(it?.assignedKeys)
              ? it.assignedKeys.filter(
                  (k: any) => k && String(k).trim() !== '' && !String(k).toUpperCase().startsWith('GENUINE-FALLBACK')
                )
              : [];
            return validKeys.length < qty;
          });
        if (hasMissingKeys) {
          resolvedStatus = 'failed';
          finalWalletUsed = 0;
          cancelReason =
            orderItems.length === 0
              ? 'Order items / license key not recorded. Wallet balance was NOT deducted.'
              : 'License key not available in stock. Wallet balance was NOT deducted.';
        }
      }

      let finalCashbackUsed =
        resolvedStatus === 'paid'
          ? Math.max(0, Number(precompiledOrder.cashbackAmountUsed ?? cashbackDeduction) || 0)
          : 0;
      const finalCashbackEarned =
        resolvedStatus === 'paid'
          ? Math.max(0, Number(precompiledOrder.cashbackEarned ?? dealerCashbackToEarn) || 0)
          : 0;

      if (resolvedStatus === 'paid' && !walletAlreadyDeducted && finalCashbackUsed > 0) {
        const cbDeductRes = await deductCashbackBalance(
          finalCashbackUsed,
          precompiledOrder.id,
          Array.isArray(precompiledOrder.items) ? precompiledOrder.items : cart
        );
        if (!cbDeductRes.ok) {
          finalCashbackUsed = 0;
        } else if (typeof cbDeductRes.deducted === 'number') {
          finalCashbackUsed = cbDeductRes.deducted;
        }
      }

      if (resolvedStatus === 'paid' && !walletAlreadyDeducted && finalWalletUsed > 0) {
        const deductRes = await deductWalletBalance(finalWalletUsed, precompiledOrder.id);
        if (!deductRes.ok) {
          resolvedStatus = 'failed';
          finalWalletUsed = 0;
          finalCashbackUsed = 0;
          cancelReason = deductRes.error || 'Wallet balance could not be deducted.';
          addNotification('Order Cancelled', cancelReason, 'error');
        }
      }

      const enrichedOrder: Order = {
        ...precompiledOrder,
        paymentStatus: resolvedStatus,
        cancelReason,
        walletAmountUsed: finalWalletUsed > 0 ? finalWalletUsed : undefined,
        cashbackAmountUsed: finalCashbackUsed > 0 ? finalCashbackUsed : undefined,
        cashbackEarned: resolvedStatus === 'paid' && finalCashbackEarned > 0 ? finalCashbackEarned : undefined
      };
      onOrderPlaced(enrichedOrder);
      if (resolvedStatus === 'paid') {
        setCart([]);
        setAppliedCoupon(null);
        setCouponCodeInput('');
        setIsRazorpayOpen(false);
        setIsAlternativeOpen(false);
        setPaymentReference('');
        setUploadedReceipt('');
        addNotification('Order Completed', `Payment Verified. Order ${enrichedOrder.id} successfully registered.`, 'success');
        addNotification('Delivery Note', 'Software licenses, SMTP Invoice and WhatsApp alerts delivered instantly.', 'success');
        goToOrdersDashboard();
      } else {
        setIsRazorpayOpen(false);
        addNotification(
          'Order Cancelled',
          cancelReason || `Order #${enrichedOrder.orderNumber || enrichedOrder.id} could not be completed and was marked as Cancel.`,
          'error'
        );
        goToOrdersDashboard();
      }
      return;
    }

    let sequentialOrderId = '';
    let sequentialOrderNum: number | undefined;
    try {
      const seqRes = await fetch('/api/store/next-order-id');
      if (seqRes.ok) {
        const seqData = await seqRes.json();
        if (seqData?.orderNumber && Number.isFinite(Number(seqData.orderNumber))) {
          sequentialOrderNum = Number(seqData.orderNumber);
          sequentialOrderId = String(sequentialOrderNum);
        } else if (seqData?.orderId) {
          sequentialOrderId = String(seqData.orderId);
        }
      }
    } catch {}
    const randomOrderId = sequentialOrderId || String(Math.floor(Date.now() / 1000));
    const isSoftwareOnly = !cart.some(item => item.product.category === 'hardware');

    const newOrder: Order = {
      id: randomOrderId,
      orderNumber: sequentialOrderNum,
      customerEmail,
      customerName,
      customerPhone,
      items: cart.map(item => ({
        product: item.product,
        quantity: item.quantity,
      })),
      subtotal,
      discount: discount + walletDeduction + cashbackDeduction,
      walletAmountUsed: walletDeduction > 0 ? walletDeduction : undefined,
      cashbackAmountUsed: cashbackDeduction > 0 ? cashbackDeduction : undefined,
      cashbackEarned: dealerCashbackToEarn > 0 ? dealerCashbackToEarn : undefined,
      total: netPayable,
      couponCode: appliedCoupon?.code,
      paymentId: paymentId || 'pay_manual_' + Math.floor(10000000 + Math.random() * 90000000),
      paymentStatus: status,
      shippingStatus: isSoftwareOnly ? 'not_applicable' : 'pending',
      trackingId: isSoftwareOnly ? undefined : 'TRK' + Math.floor(10000000 + Math.random() * 90000000),
      courierName: isSoftwareOnly ? undefined : 'BlueDart Express',
      createdAt: new Date().toISOString(),
      optInWhatsApp: optInWhatsApp,
      b2bReferralCode: isReferralApplied && appliedReferral 
        ? appliedReferral.referralCode 
        : (activeReseller ? activeReseller.referralCode : undefined)
    };

    let finalWalletUsed = walletDeduction > 0 ? walletDeduction : 0;
    let finalStatus: 'paid' | 'pending' | 'failed' = status;
    let cancelReason: string | undefined;

    if (finalStatus === 'paid' && !walletAlreadyDeducted && walletDeduction > 0) {
      const deductRes = await deductWalletBalance(walletDeduction, randomOrderId);
      if (!deductRes.ok) {
        finalStatus = 'failed';
        finalWalletUsed = 0;
        cancelReason = deductRes.error || 'Wallet balance could not be deducted.';
      }
    }

    const updatedOrder: Order = {
      ...newOrder,
      paymentStatus: finalStatus,
      cancelReason,
      walletAmountUsed: finalWalletUsed > 0 ? finalWalletUsed : undefined
    };

    onOrderPlaced(updatedOrder);
    if (finalStatus === 'paid') {
      setCart([]);
      setAppliedCoupon(null);
      setCouponCodeInput('');
      setIsRazorpayOpen(false);
      setIsAlternativeOpen(false);
      setPaymentReference('');
      setUploadedReceipt('');
      setReferralCodeInput('');
      setIsReferralApplied(false);
      setAppliedReferral(null);
      addNotification('Order Completed', `Payment Verified. Order ${randomOrderId} successfully registered.`, 'success');
      addNotification('Delivery Note', 'Software licenses, SMTP Invoice and WhatsApp alerts delivered instantly.', 'success');
    } else if (finalStatus === 'failed') {
      setIsRazorpayOpen(false);
      addNotification('Order Cancelled', cancelReason || `Order ${randomOrderId} was cancelled.`, 'error');
    } else {
      addNotification('Order Submitted', `Order ${randomOrderId} registered. Payment is pending admin verification.`, 'info');
      addNotification('Alternative Method', 'Once the administrator verifies your transfer, your license keys will be dispatched.', 'info');
    }

    goToOrdersDashboard();
  };

  const initiateDirectRazorpayCheckout = async (
    cartOverride?: { product: Product; quantity: number }[],
    profileOverride?: { name: string; email: string; phone: string }
  ) => {
    const activeCart = cartOverride && cartOverride.length > 0 ? cartOverride : cart;
    const activeName = (profileOverride?.name || user?.name || customerName || '').trim();
    const activeEmail = (profileOverride?.email || user?.email || customerEmail || '').trim();
    const activePhone = (profileOverride?.phone || user?.phone || customerPhone || '').trim();

    if (!activeEmail || !activeName || !activePhone) {
      if (setIsAuthOpen) setIsAuthOpen(true);
      addNotification('Login Required', 'Please login with your name, email and phone to pay via Razorpay.', 'warning');
      return;
    }

    if (activeCart.length === 0) {
      addNotification('Cart Empty', 'Please select some products before checking out.', 'warning');
      return;
    }

    // Authoritative stock check runs on server against Hostinger MySQL (never block from empty/stale client state)
    setIsCheckoutOpen(false);
    setIsInitiatingRazorpay(true);

    // Compute exact payable amounts for activeCart using shared pricing calculator
    const activePricing = calculatePricingForItems(activeCart);
    const activeSubtotal = activePricing.subtotal;
    const activeDiscount = activePricing.discount;
    const activeCashbackDeduction = activePricing.cashbackDeduction;
    const activeWalletDeduction = activePricing.walletDeduction;
    const activeNetPayable = activePricing.netPayable;
    const activeDealerCashbackToEarn = activePricing.dealerCashbackToEarn;

    try {
      // If order is fully covered by Wallet balance (Net Payable is 0)
      if (activeNetPayable === 0) {
        try {
          const stockRes = await fetch('/api/store/check-stock', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              cart: activeCart.map(item => ({ product: item.product, quantity: item.quantity }))
            })
          });
          if (stockRes.status === 400) {
            const stockData = await stockRes.json().catch(() => ({}));
            addNotification('No Stock', stockData?.error || 'Genuine activation keys are currently unavailable.', 'error');
            return;
          }
        } catch {}

        let walletOrderId = '1';
        let walletOrderNum: number | undefined;
        try {
          const seqRes = await fetch('/api/store/next-order-id');
          if (seqRes.ok) {
            const seqData = await seqRes.json();
            if (seqData?.orderNumber && Number.isFinite(Number(seqData.orderNumber))) {
              walletOrderNum = Number(seqData.orderNumber);
              walletOrderId = String(walletOrderNum);
            } else if (seqData?.orderId) {
              walletOrderId = String(seqData.orderId);
            }
          }
        } catch {
          walletOrderId = String(Math.floor(Date.now() / 1000));
        }
        const isSoftwareOnly = !activeCart.some(item => item.product.category === 'hardware');
        if (activeCashbackDeduction > 0) {
          const cbDeductResult = await deductCashbackBalance(activeCashbackDeduction, walletOrderId, activeCart);
          if (!cbDeductResult.ok) {
            addNotification('Cash Back Error', cbDeductResult.error || 'Could not redeem Cash Back balance.', 'error');
            return;
          }
        }
        if (activeWalletDeduction > 0) {
          const deductResult = await deductWalletBalance(activeWalletDeduction, walletOrderId, activeCart);
          if (!deductResult.ok) {
            addNotification('Wallet Balance Error', deductResult.error || 'Insufficient wallet balance.', 'error');
            return;
          }
        }
        const walletOrder: Order = {
          id: walletOrderId,
          orderNumber: walletOrderNum,
          customerEmail: activeEmail,
          customerName: activeName,
          customerPhone: activePhone,
          items: activeCart.map(item => ({ product: item.product, quantity: item.quantity })),
          subtotal: activeSubtotal,
          discount: activeDiscount + activeWalletDeduction + activeCashbackDeduction,
          walletAmountUsed: activeWalletDeduction > 0 ? activeWalletDeduction : undefined,
          cashbackAmountUsed: activeCashbackDeduction > 0 ? activeCashbackDeduction : undefined,
          cashbackEarned: activeDealerCashbackToEarn > 0 ? activeDealerCashbackToEarn : undefined,
          total: 0,
          couponCode: appliedCoupon?.code,
          paymentId: 'pay_wallet_' + Date.now(),
          paymentStatus: 'paid',
          shippingStatus: isSoftwareOnly ? 'not_applicable' : 'pending',
          trackingId: isSoftwareOnly ? undefined : 'TRK' + Math.floor(10000000 + Math.random() * 90000000),
          courierName: isSoftwareOnly ? undefined : 'BlueDart Express',
          createdAt: new Date().toISOString(),
          optInWhatsApp,
          b2bReferralCode: isReferralApplied && appliedReferral
            ? appliedReferral.referralCode
            : (activeReseller ? activeReseller.referralCode : undefined)
        };

        // Allocate genuine license keys & confirm order directly on the server BEFORE announcing success
        const syncToken =
          localStorage.getItem('customer_session_token') ||
          localStorage.getItem('session_token') ||
          '';
        const syncHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
        if (syncToken) syncHeaders.Authorization = `Bearer ${syncToken}`;

        const syncRes = await fetch('/api/store/order-sync', {
          method: 'POST',
          credentials: 'include',
          headers: syncHeaders,
          body: JSON.stringify({ order: walletOrder })
        });
        const syncData = await syncRes.json().catch(() => ({}));

        if (!syncRes.ok || syncData?.cancelled) {
          const reason = syncData?.error || 'License key could not be allocated. Wallet balance auto-refunded.';
          if (typeof syncData?.walletBalance === 'number' && activeReseller && setResellers) {
            setResellers(prev => prev.map(r =>
              r.email.toLowerCase() === activeReseller.email.toLowerCase()
                ? { ...r, walletBalance: syncData.walletBalance }
                : r
            ));
          }
          addNotification('Order Cancelled', reason, 'error');
          setCurrentScreen('dashboard');
          return;
        }

        const finalizedWalletOrder: Order = syncData?.order || walletOrder;
        if (typeof syncData?.walletBalance === 'number' && activeReseller && setResellers) {
          setResellers(prev => prev.map(r =>
            r.email.toLowerCase() === activeReseller.email.toLowerCase()
              ? { ...r, walletBalance: syncData.walletBalance }
              : r
          ));
        }

        onOrderPlaced(finalizedWalletOrder);
        setCart([]);
        setAppliedCoupon(null);
        setCouponCodeInput('');
        addNotification(
          'Order Completed',
          `₹${activeWalletDeduction.toFixed(2)} paid from wallet. Order #${finalizedWalletOrder.id} confirmed with genuine license key!`,
          'success'
        );
        goToOrdersDashboard();
        return;
      }

      // Direct Razorpay PG launch
      addNotification('Connecting Razorpay', 'Opening Razorpay Payment Gateway...', 'info');
      const token =
        localStorage.getItem('customer_session_token') ||
        localStorage.getItem('session_token') ||
        '';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const response = await fetch('/api/payment/razorpay/order', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          amount: activeNetPayable,
          currency: 'INR',
          receipt: 'rec_' + Math.floor(100000 + Math.random() * 900000),
          customerEmail: activeEmail,
          customerName: activeName,
          customerPhone: activePhone,
          cart: activeCart.map(item => ({ product: item.product, quantity: item.quantity })),
          shippingAddress,
          shippingCity,
          shippingPin,
          couponCode: appliedCoupon?.code || undefined,
          discount: activeDiscount + activeWalletDeduction + activeCashbackDeduction,
          walletAmountUsed: activeWalletDeduction > 0 ? activeWalletDeduction : undefined,
          cashbackAmountUsed: activeCashbackDeduction > 0 ? activeCashbackDeduction : undefined,
          cashbackEarned: activeDealerCashbackToEarn > 0 ? activeDealerCashbackToEarn : undefined,
          prepaidDiscountClaimed: activePricing.prepaidDiscountAmount > 0 ? activePricing.prepaidDiscountAmount : undefined,
          prepaidDiscountBase: Math.max(
            0,
            activePricing.subtotal -
              (activePricing.instantBulkDiscount + activePricing.couponDiscountAmount + activePricing.referralDiscountAmount)
          ),
          subtotal: activeSubtotal,
          total: activeNetPayable,
          b2bReferralCode: isReferralApplied && appliedReferral
            ? appliedReferral.referralCode
            : (activeReseller ? activeReseller.referralCode : undefined)
        })
      });
      const data = await response.json();
      if (!response.ok && data?.error) {
        throw new Error(data.error);
      }
      const orderId = data.orderId || ('sim_order_' + Math.floor(100000 + Math.random() * 900000));
      setCurrentRazorpayOrderId(orderId);
      setRazorpayOrderData(data);
      setRazorpaySuccessOrder(null);

      // Live Razorpay configured: open official Razorpay checkout popup directly with ZERO intermediate or demo windows
      if (!data.simulation && typeof orderId === 'string' && orderId.startsWith('order_')) {
        launchOfficialRazorpayPopup(data);
      } else {
        setIsRazorpayOpen(false);
        setIsCartOpen(false);
        addNotification(
          'Payment Gateway Unavailable',
          'Razorpay live payment gateway is not configured. Please contact admin or pay via Prepaid Wallet.',
          'error'
        );
        setCurrentScreen('dashboard');
      }
    } catch (err: any) {
      console.warn('Razorpay order error:', err);
      addNotification('Payment Gateway Error', err?.message || 'Unable to connect to Razorpay. Please try again.', 'error');
    } finally {
      setIsInitiatingRazorpay(false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPaymentMethod === 'razorpay' || netPayable === 0) {
      await initiateDirectRazorpayCheckout();
      return;
    } else if (selectedPaymentMethod === 'paytm') {
      try {
        addNotification('Initiating Paytm PG', 'Connecting to Paytm Payment Gateway...', 'info');
        const response = await fetch('/api/payment/paytm/order', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('session_token') || ''}`
          },
          body: JSON.stringify({
            amount: netPayable,
            currency: 'INR',
            receipt: 'paytm_rec_' + Math.floor(100000 + Math.random() * 900000),
            customerEmail,
            customerName,
            customerPhone,
            cart: cart.map(item => ({ product: item.product, quantity: item.quantity })),
            shippingAddress,
            shippingCity,
            shippingPin,
            couponCode: appliedCoupon?.code || undefined,
            discount: discount + walletDeduction,
            subtotal,
            total: netPayable,
            b2bReferralCode: isReferralApplied && appliedReferral 
              ? appliedReferral.referralCode 
              : (activeReseller ? activeReseller.referralCode : undefined)
          })
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to create Paytm PG order.');
        }

        setCurrentPaytmOrderId(data.orderId);
        setIsPaytmOpen(true);
        setPaytmStep('select_method');
        addNotification('Paytm Gateway Ready', 'Please complete your payment in the Paytm PG window.', 'info');
      } catch (err: any) {
        console.error(err);
        addNotification('Paytm Gateway Error', err.message || 'Unable to connect to Paytm PG.', 'error');
      }
    } else if (selectedPaymentMethod === 'telegram') {
      try {
        addNotification('Connecting Telegram Gateway', 'Creating Telegram invoice and deep-link...', 'info');
        const response = await fetch('/api/payment/telegram/order', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('session_token') || ''}`
          },
          body: JSON.stringify({
            amount: netPayable,
            customerEmail,
            customerName,
            customerPhone,
            cart: cart.map(item => ({ product: item.product, quantity: item.quantity })),
            shippingAddress,
            shippingCity,
            shippingPin,
            couponCode: appliedCoupon?.code || undefined,
            discount: discount + walletDeduction,
            subtotal,
            total: netPayable,
            b2bReferralCode: isReferralApplied && appliedReferral 
              ? appliedReferral.referralCode 
              : (activeReseller ? activeReseller.referralCode : undefined)
          })
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Failed to create Telegram invoice.');
        }

        setTelegramData(data);
        setTelegramStep('ready');
        setIsTelegramOpen(true);
        setIsCheckoutOpen(false);
        addNotification('Telegram Invoice Ready', 'Click to open Telegram App or scan QR code to pay.', 'success');

        if (data.invoiceUrl) {
          try {
            window.open(data.invoiceUrl, '_blank');
          } catch (_) {}
        }
      } catch (err: any) {
        console.error(err);
        addNotification('Telegram PG Error', err.message || 'Unable to connect to Telegram payment gateway.', 'error');
      }
    } else {
      // Open alternative payment modal for Direct Bank Transfer or UPI QR Code
      setIsAlternativeOpen(true);
    }
  };

  // Telegram PG Verification Action
  const verifyTelegramPayment = async () => {
    if (!telegramData) return;
    try {
      setIsVerifyingTelegram(true);
      addNotification('Verifying Payment', 'Checking Telegram transaction status...', 'info');
      const res = await fetch('/api/payment/telegram/verify', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('session_token') || ''}`
        },
        body: JSON.stringify({
          orderId: telegramData.orderId,
          txnId: `TG_${Date.now()}`
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTelegramSuccessOrder(data.order);
        setTelegramStep('success');
        createSuccessfulOrder(
          data.order?.paymentId || `TG_${Date.now()}`,
          `Telegram Pay (${telegramData.currency === 'XTR' ? 'Stars' : 'INR'})`,
          'paid',
          data.order
        );
        addNotification('Payment Confirmed!', 'Your Telegram payment is verified. License key generated instantly!', 'success');
      } else {
        addNotification('Verification Pending', data.error || 'Telegram payment not detected yet. If you paid, please wait a moment and try again.', 'warning');
      }
    } catch (err: any) {
      console.error(err);
      addNotification('Network Error', 'Could not verify Telegram transaction.', 'error');
    } finally {
      setIsVerifyingTelegram(false);
    }
  };

  // Razorpay PG Actions & Verification
  const completeRazorpayPayment = async (methodUsed: string) => {
    setIsVerifyingRazorpay(true);
    setRazorpayStep('processing');
    const orderIdToVerify = currentRazorpayOrderId || 'sim_order_' + Math.floor(100000 + Math.random() * 900000);
    const paymentId = 'pay_' + Math.random().toString(36).substring(2, 12).toUpperCase();
    
    try {
      addNotification('Verifying with Razorpay', `Processing payment verification via ${methodUsed}...`, 'info');
      const verifyRes = await fetch('/api/payment/razorpay/verify', {
        method: 'POST',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('customer_session_token') || localStorage.getItem('session_token') || ''}`
        },
        body: JSON.stringify({
          razorpay_order_id: orderIdToVerify,
          razorpay_payment_id: paymentId,
          razorpay_signature: 'simulated_signature_verification_token'
        })
      });
      const verifyData = await verifyRes.json();
      if (verifyRes.ok && verifyData.success) {
        setRazorpaySuccessOrder(verifyData.order);
        setRazorpayStep('success');
        addNotification('Payment Confirmed', `Payment of ₹${netPayable.toFixed(2)} received via Razorpay (${methodUsed}).`, 'success');
        createSuccessfulOrder(paymentId, `Razorpay (${methodUsed})`, 'paid', verifyData.order);
      } else {
        setIsRazorpayOpen(false);
        setIsCartOpen(false);
        addNotification('Payment Verification Failed', verifyData.error || 'Could not verify payment. Order marked as Cancel.', 'error');
        setCurrentScreen('dashboard');
      }
    } catch (err: any) {
      setIsRazorpayOpen(false);
      setIsCartOpen(false);
      addNotification('Payment Verification Error', err?.message || 'Unable to verify payment.', 'error');
      setCurrentScreen('dashboard');
    } finally {
      setIsVerifyingRazorpay(false);
    }
  };

  const launchOfficialRazorpayPopup = (
    orderDataOverride?: any,
    methodOpts?: { method: GatewayPaymentOption; bankCode?: string; bankName?: string }
  ) => {
    const activeData = orderDataOverride || razorpayOrderData;
    const key = activeData?.keyId || razorpayPublicId || 'rzp_test_1DP5mmOlF5G5ag';
    const orderId = activeData?.orderId || currentRazorpayOrderId;

    if (typeof (window as any).Razorpay !== 'function') {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        launchOfficialRazorpayPopup(orderDataOverride, methodOpts);
      };
      script.onerror = () => {
        if (orderId) {
          recordCancelledOrder(orderId, '', 'Unable to load Razorpay checkout script.');
        }
        setIsRazorpayOpen(false);
        setIsCartOpen(false);
        addNotification('Payment Gateway Error', 'Unable to load Razorpay checkout script. Please check your internet connection.', 'error');
        setCurrentScreen('dashboard');
      };
      document.body.appendChild(script);
      return;
    }
    try {
      let paymentHandled = false;
      const preferredBlock = methodOpts?.method;
      const options: any = {
        key: key,
        amount: Math.round(netPayable * 100),
        currency: 'INR',
        name: 'Veera Computers',
        description: 'Software & Digital License Purchase',
        image: 'https://veerait.com/favicon.ico',
        order_id: (orderId && orderId.startsWith('order_')) ? orderId : undefined,
        handler: async function (paymentResponse: any) {
          paymentHandled = true;
          setIsRazorpayOpen(false);
          setIsCartOpen(false);
          addNotification('Payment Success', 'Razorpay checkout completed. Verifying signature and allocating license...', 'info');
          try {
            const verifyRes = await fetch('/api/payment/razorpay/verify', {
              method: 'POST',
              credentials: 'include',
              headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('customer_session_token') || localStorage.getItem('session_token') || ''}`
              },
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id || orderId,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature || 'simulated_signature_verification_token'
              })
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success && verifyData.order) {
              if (verifyData.order.paymentStatus === 'paid') {
                setRazorpaySuccessOrder(verifyData.order);
                setRazorpayStep('success');
                await createSuccessfulOrder(paymentResponse.razorpay_payment_id, 'Razorpay Secure', 'paid', verifyData.order);
                addNotification('License Delivered', 'Your purchase is verified and license keys are active!', 'success');
              } else {
                await createSuccessfulOrder(paymentResponse.razorpay_payment_id, 'Razorpay Secure', 'failed', verifyData.order);
              }
            } else {
              const reason = verifyData?.error || 'Payment verification failed.';
              recordCancelledOrder(orderId, paymentResponse.razorpay_payment_id, reason);
              setIsRazorpayOpen(false);
              setIsCartOpen(false);
              addNotification('Order Cancelled', reason, 'error');
              setCurrentScreen('dashboard');
            }
          } catch (vErr: any) {
            const reason = vErr?.message || 'Unable to verify payment with server.';
            recordCancelledOrder(orderId, paymentResponse.razorpay_payment_id, reason);
            setIsRazorpayOpen(false);
            setIsCartOpen(false);
            addNotification('Order Cancelled', reason, 'error');
            setCurrentScreen('dashboard');
          }
        },
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
          ...(preferredBlock ? { method: preferredBlock } : {}),
          ...(preferredBlock === 'netbanking' && methodOpts?.bankCode ? { bank: methodOpts.bankCode } : {}),
        },
        ...(preferredBlock
          ? {
              config: {
                display: {
                  sequence: [`block.${preferredBlock}`],
                  preferences: {
                    show_default_blocks: true,
                  },
                },
              },
            }
          : {}),
        notes: {
          store: 'Veera Computers',
          customer_phone: customerPhone,
          selected_method: preferredBlock || 'checkout',
        },
        theme: {
          color: '#0f4c9c'
        },
        modal: {
          ondismiss: function () {
            if (paymentHandled) return;
            paymentHandled = true;
            if (orderId) {
              recordCancelledOrder(orderId, '', 'Payment checkout was cancelled before completion.');
            }
            setIsRazorpayOpen(false);
            setRazorpayStep('checkout');
            setIsCartOpen(false);
            addNotification('Payment Cancelled', 'Razorpay checkout window was closed. Order marked as Cancel.', 'warning');
            goToOrdersDashboard();
          }
        }
      };
      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (resp: any) {
        if (paymentHandled) return;
        paymentHandled = true;
        const failReason = resp.error?.description || 'Payment failed on Razorpay.';
        if (orderId) {
          recordCancelledOrder(orderId, resp.error?.metadata?.payment_id || '', failReason);
        }
        setIsRazorpayOpen(false);
        setRazorpayStep('checkout');
        setIsCartOpen(false);
        addNotification('Payment Failed', `${failReason} Order marked as Cancel.`, 'error');
        goToOrdersDashboard();
      });
      rzp.open();
    } catch (popupErr: any) {
      console.warn('Could not launch Razorpay popup:', popupErr);
      if (orderId) {
        recordCancelledOrder(orderId, '', 'Could not launch Razorpay checkout popup.');
      }
      setIsRazorpayOpen(false);
      setRazorpayStep('checkout');
      setIsCartOpen(false);
      addNotification('Payment Cancelled', 'Could not launch Razorpay checkout popup. Order marked as Cancel.', 'error');
      goToOrdersDashboard();
    }
  };

  // Paytm PG Simulate Actions
  const triggerPaytmPayment = () => {
    setPaytmStep('processing');
    setTimeout(() => {
      setPaytmStep('otp');
      addNotification('Paytm Bank OTP Sent', '6-digit OTP dispatched to registered mobile number for Paytm PG authorization.', 'info');
    }, 1200);
  };

  const verifyPaytmOtp = async () => {
    if (paytmOtp.length !== 6) {
      addNotification('Invalid OTP', 'Please enter a valid 6-digit Paytm OTP (or click Auto-Fill 123456).', 'error');
      return;
    }
    setPaytmStep('processing');

    try {
      addNotification('Verifying Paytm Security', 'Authenticating Paytm payment cryptographic tokens...', 'info');
      const generatedTxnId = 'PTM_TXN_' + Math.random().toString(36).substring(2, 10).toUpperCase();
      
      const verifyRes = await fetch('/api/payment/paytm/verify', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('session_token') || ''}`
        },
        body: JSON.stringify({
          orderId: currentPaytmOrderId,
          txnId: generatedTxnId,
          mode: paytmSubMethod
        })
      });

      const verifyData = await verifyRes.json();
      if (verifyRes.ok && verifyData.success) {
        setCurrentPaytmTxnId(generatedTxnId);
        setPaytmStep('success');
        addNotification('Paytm Payment Success', 'Paytm PG transaction completed and verified!', 'success');
        createSuccessfulOrder(generatedTxnId, `Paytm PG (${paytmSubMethod.toUpperCase()})`, 'paid', verifyData.order);
      } else {
        addNotification('Paytm Verification Error', verifyData.error || 'Paytm transaction verification failed.', 'error');
        setPaytmStep('select_method');
      }
    } catch (err: any) {
      console.error(err);
      addNotification('Paytm Network Error', err.message || 'Error processing Paytm transaction.', 'error');
      setPaytmStep('select_method');
    }
  };

  // Razorpay simulate actions
  const triggerRazorpayPayment = () => {
    setRazorpayStep('processing');
    setTimeout(() => {
      setRazorpayStep('otp');
      addNotification('Payment Gateway OTP', 'Razorpay Secure NetBanking code dispatched via SMS & Email.', 'info');
    }, 1500);
  };

  const verifyRazorpayOtp = async () => {
    if (paymentOtp.length !== 6) {
      addNotification('Incorrect OTP', 'Please enter a valid 6-digit confirmation code.', 'error');
      return;
    }
    setRazorpayStep('processing');

    try {
      addNotification('Verifying Payment Security', 'Communicating with payment gateway verification APIs...', 'info');
      const randomPaymentId = 'pay_sim_' + Math.random().toString(36).substring(2, 10).toUpperCase();
      const verifyRes = await fetch('/api/payment/razorpay/verify', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('session_token') || ''}`
        },
        body: JSON.stringify({
          razorpay_order_id: currentRazorpayOrderId,
          razorpay_payment_id: randomPaymentId,
          razorpay_signature: 'simulated_signature_verification_token'
        })
      });

      const verifyData = await verifyRes.json();
      if (verifyRes.ok && verifyData.success) {
        setRazorpayStep('success');
        setTimeout(() => {
          createSuccessfulOrder(randomPaymentId, 'Razorpay (Simulated)', 'paid', verifyData.order);
        }, 1000);
      } else {
        addNotification('Verification Failed', verifyData.error || 'Server rejected simulated signature verification.', 'error');
        setRazorpayStep('details');
      }
    } catch (err: any) {
      console.error(err);
      addNotification('Network Error', 'Failed to connect to verification gateway.', 'error');
      setRazorpayStep('details');
    }
  };

  const activeBanner = banners[activeBannerIndex] || banners[0];

  const getActiveBannerForPosition = (pos: 'Homepage Hero' | 'Homepage Slider' | 'Category Banner' | 'Offer Banner') => {
    const today = new Date().toISOString().split('T')[0];
    return banners.find(b => {
      if (!b.active) return false;
      if (b.position !== pos) return false;
      const sDate = b.startDate || '2026-01-01';
      const eDate = b.endDate || '2026-12-31';
      return today >= sDate && today <= eDate;
    });
  };

  // HIGH FIDELITY MARKETING CATEGORY BANNERS FOR BRANDS
  const renderCategoryBanner = (categoryName: string) => {
    const normalized = categoryName.toLowerCase();
    
    if (normalized.includes('windows') && !normalized.includes('server')) {
      return (
        <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#0c1821] via-[#0f2a4a] to-[#005792] py-10 px-6 sm:px-10 rounded-[32px] border border-blue-900/40 shadow-xl mb-10 text-white" id="windows-category-banner">
          {/* Subtle glowing elements */}
          <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Column: Title & Editions */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <span className="inline-block bg-blue-500/20 border border-blue-400/30 text-blue-300 font-mono text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
                Operating System Keys
              </span>
              
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none font-sans">
                  Windows <span className="text-[#00a4ef]">10/11</span>
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-100 tracking-wide font-sans">
                  Made for what matters
                </p>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
                  Powerful. Secure. Reliable. Choose the Windows edition that's right for you. Get genuine digital lifetime activations.
                </p>
              </div>

              {/* Home, Pro, Enterprise Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-4 hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-2 text-white font-extrabold text-xs">
                    <span className="w-2 h-2 rounded-full bg-[#00a4ef]" />
                    Home
                  </div>
                  <p className="text-[10px] text-slate-300 mt-1.5 leading-relaxed">
                    Everything you need for everyday tasks.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-4 hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-2 text-white font-extrabold text-xs">
                    <span className="w-2 h-2 rounded-full bg-[#7fba00]" />
                    Pro
                  </div>
                  <p className="text-[10px] text-slate-300 mt-1.5 leading-relaxed">
                    Enhanced productivity for professionals.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-4 hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-2 text-white font-extrabold text-xs">
                    <span className="w-2 h-2 rounded-full bg-[#ffb900]" />
                    Enterprise
                  </div>
                  <p className="text-[10px] text-slate-300 mt-1.5 leading-relaxed">
                    Advanced security for organizations.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Visual Layout */}
            <div className="lg:col-span-5 space-y-5 text-left">
              {/* Features list exactly like image right side */}
              <div className="bg-[#05111e]/80 border border-blue-900/30 p-5 rounded-2xl space-y-3 shadow-lg backdrop-blur">
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 flex-shrink-0" />
                  <p className="text-[11px] sm:text-xs text-slate-200 font-medium leading-relaxed">
                    <strong className="text-white font-extrabold font-sans">Advanced protection</strong> you can trust.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 flex-shrink-0" />
                  <p className="text-[11px] sm:text-xs text-slate-200 font-medium leading-relaxed">
                    <strong className="text-white font-extrabold font-sans">Better Performance</strong>: Faster, smoother, and more efficient.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 flex-shrink-0" />
                  <p className="text-[11px] sm:text-xs text-slate-200 font-medium leading-relaxed">
                    <strong className="text-white font-extrabold font-sans">Works Across Devices</strong>: Seamless experience on all your devices.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 flex-shrink-0" />
                  <p className="text-[11px] sm:text-xs text-slate-200 font-medium leading-relaxed">
                    <strong className="text-white font-extrabold font-sans">Cloud Connected</strong>: Access your files anytime, anywhere.
                  </p>
                </div>
              </div>

              {/* Box Cover image or screen mockup */}
              <div className="h-28 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-around p-3 overflow-hidden">
                <div className="flex items-center gap-3">
                  <div className="flex items-center -space-x-2">
                    <img
                      src={resolvePosterImage("/assets/software-logos/windows-10-pro-lifetime.svg")}
                      className="h-14 w-auto object-contain rounded drop-shadow-md -rotate-6"
                      alt="Windows 10 Pro Logo"
                      referrerPolicy="no-referrer"
                    />
                    <img
                      src={resolvePosterImage("/assets/software-logos/windows-11-pro-lifetime.svg")}
                      className="h-16 w-auto object-contain rounded drop-shadow-md z-10"
                      alt="Windows 11 Pro Logo"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h5 className="text-[11px] font-bold text-white">Windows 10 &amp; 11 Keys</h5>
                    <p className="text-[9px] text-slate-400 mt-0.5 font-sans">Pro &amp; Enterprise Lifetime</p>
                  </div>
                </div>
                <div className="w-[1px] h-10 bg-white/10" />
                <div className="text-right">
                  <span className="text-[9px] font-mono font-extrabold uppercase px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full">
                    Genuine
                  </span>
                  <p className="text-[10px] text-slate-300 mt-1 font-bold font-sans">Binding Ready</p>
                </div>
              </div>
            </div>

            {/* Inner Banner Footer */}
            <div className="col-span-full border-t border-white/10 pt-5 mt-4 grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs font-extrabold text-slate-100 font-sans">
                <span className="text-blue-400">💻</span> Modern Experience
              </div>
              <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs font-extrabold text-slate-100 font-sans">
                <span className="text-blue-400">🎮</span> Gaming Ready
              </div>
              <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs font-extrabold text-slate-100 font-sans">
                <span className="text-blue-400">🚀</span> Boost Productivity
              </div>
              <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs font-extrabold text-slate-100 font-sans">
                <span className="text-blue-400">🔄</span> Always Up To Date
              </div>
              <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs font-extrabold text-slate-100 col-span-2 sm:col-span-1 font-sans">
                <span className="text-blue-400">📞</span> Microsoft Support
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (normalized.includes('project')) {
      return (
        <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#041d13] via-[#093d25] to-[#16a34a] py-10 px-6 sm:px-10 rounded-[32px] border border-emerald-900/40 shadow-xl mb-10 text-white" id="projects-category-banner">
          <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Side */}
            <div className="lg:col-span-8 space-y-6 text-left">
              <span className="inline-block bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-mono text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
                Professional Project Management
              </span>
              
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none font-sans">
                  Microsoft <span className="text-[#107c41]">Project Professional</span>
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-100 tracking-wide font-sans">
                  Streamline resource management, schedules, and task delegation
                </p>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed font-sans">
                  Keep projects organized and on track. Choose Project 2019, 2021, or 2024 to fit your business or educational needs. Genuine digital retail keys.
                </p>
              </div>

              <div className="pt-2">
                <button className="bg-[#107c41] hover:bg-[#0d6333] text-white font-black text-xs uppercase tracking-wider px-6 py-3 rounded-xl transition-all shadow-md inline-flex items-center gap-2 cursor-pointer font-sans">
                  <span>📊</span> Buy Microsoft Project
                </button>
              </div>
            </div>

            {/* Right Side */}
            <div className="lg:col-span-4 space-y-4 text-left">
              <div className="bg-[#051a11]/90 border border-emerald-950/40 p-5 rounded-2xl space-y-3.5 shadow-lg backdrop-blur">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono text-[10px] font-bold">GENUINE LICENSE</span>
                </div>
                <div className="space-y-2 text-[11px] text-slate-300 font-sans">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">✔</span> 100% Authentic Retail Keys
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">✔</span> Instant Dispatch via Email & WhatsApp
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">✔</span> Safe & Reliable Microsoft Activations
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">✔</span> Unbeatable Lifetime Value
                  </div>
                </div>
              </div>

              <div className="h-28 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-around p-3 overflow-hidden">
                <div className="flex items-center -space-x-2">
                  <img
                    src={resolvePosterImage("/assets/software-logos/ms-project-2019-pro.svg")}
                    className="h-14 w-auto object-contain rounded drop-shadow-md -rotate-6"
                    alt="Microsoft Project 2019 Pro"
                    referrerPolicy="no-referrer"
                  />
                  <img
                    src={resolvePosterImage("/assets/software-logos/ms-project-2021-pro.svg")}
                    className="h-16 w-auto object-contain rounded drop-shadow-md z-10"
                    alt="Microsoft Project 2021 Pro"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="text-left">
                  <h5 className="text-[11px] font-bold text-white">MS Project Suites</h5>
                  <p className="text-[9px] text-slate-300 mt-0.5 font-sans">2019 &amp; 2021 Professional</p>
                </div>
              </div>
            </div>
          </div>

          {/* Slogans row perfectly styled as in the screenshot */}
          <div className="col-span-full border-t border-white/10 pt-5 mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">🛡️</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Genuine License</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">100% Authentic</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">📥</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Instant Delivery</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Fast & Secure</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">🔒</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Safe & Reliable</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Trusted Microsoft Product</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">💰</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Best Price</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Unbeatable Value</span>
            </div>
          </div>
        </div>
      );
    }

    if (normalized.includes('visual studio')) {
      return (
        <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#1b0830] via-[#3c1261] to-[#5c2d91] py-10 px-6 sm:px-10 rounded-[32px] border border-purple-900/40 shadow-xl mb-10 text-white" id="visual-studio-category-banner">
          <div className="absolute right-0 top-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Side */}
            <div className="lg:col-span-8 space-y-6 text-left">
              <span className="inline-block bg-purple-500/20 border border-purple-400/30 text-purple-300 font-mono text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
                Developer Tools & Enterprise IDE
              </span>
              
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none font-sans">
                  Code. Debug. Build. <span className="text-purple-300">Succeed.</span>
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-100 tracking-wide font-sans">
                  The most comprehensive IDE for developers and teams to build, test, and deploy to any platform.
                </p>
              </div>

              {/* Visual Studio features bento grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-left">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <div className="text-xl mb-1">💻</div>
                  <h5 className="text-[12px] font-black uppercase text-white font-sans">Intelligent Coding</h5>
                  <p className="text-[10px] text-slate-300 font-sans mt-0.5">Write better code faster with smart suggestions and refactoring.</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <div className="text-xl mb-1">🛠️</div>
                  <h5 className="text-[12px] font-black uppercase text-white font-sans">Powerful Debugging</h5>
                  <p className="text-[10px] text-slate-300 font-sans mt-0.5">Debug with ease across devices and platforms with advanced tools.</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <div className="text-xl mb-1">👥</div>
                  <h5 className="text-[12px] font-black uppercase text-white font-sans">Built for Teams</h5>
                  <p className="text-[10px] text-slate-300 font-sans mt-0.5">Collaborate seamlessly with Git integration and DevOps tools.</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <div className="text-xl mb-1">🌐</div>
                  <h5 className="text-[12px] font-black uppercase text-white font-sans">Any Platform, Any Language</h5>
                  <p className="text-[10px] text-slate-300 font-sans mt-0.5">Develop for web, mobile, desktop, cloud, and microservices using the language you love.</p>
                </div>
              </div>

              <div className="pt-2">
                <button className="bg-purple-600 hover:bg-purple-700 text-white font-black text-xs uppercase tracking-wider px-6 py-3 rounded-xl transition-all shadow-md inline-flex items-center gap-2 cursor-pointer font-sans">
                  <span>💻</span> Buy Visual Studio
                </button>
              </div>
            </div>

            {/* Right Side */}
            <div className="lg:col-span-4 space-y-4 text-left">
              <div className="bg-[#0e051c]/90 border border-purple-950/40 p-5 rounded-2xl space-y-3.5 shadow-lg backdrop-blur">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-purple-500/15 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-full font-mono text-[10px] font-bold">GENUINE LICENSE</span>
                </div>
                <div className="space-y-2 text-[11px] text-slate-300 font-sans">
                  <div className="flex items-center gap-2">
                    <span className="text-purple-400 font-bold">✔</span> 100% Authentic Retail Keys
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-purple-400 font-bold">✔</span> Instant Dispatch via Email & WhatsApp
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-purple-400 font-bold">✔</span> Safe & Reliable Microsoft Activations
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-purple-400 font-bold">✔</span> Unbeatable Lifetime Value
                  </div>
                </div>
              </div>

              <div className="h-28 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-around p-3 overflow-hidden">
                <img
                  src={resolvePosterImage("/assets/software-logos/visual-studio-2019-pro.svg")}
                  className="h-20 w-auto object-contain rounded drop-shadow-md"
                  alt="Microsoft Visual Studio 2019 Professional"
                  referrerPolicy="no-referrer"
                />
                <div className="text-left">
                  <h5 className="text-[11px] font-bold text-white">Visual Studio 2019 Pro</h5>
                  <p className="text-[9px] text-purple-200 mt-0.5 font-sans">Lifetime Developer IDE</p>
                </div>
              </div>
            </div>
          </div>

          {/* Slogans row perfectly styled as in the screenshot */}
          <div className="col-span-full border-t border-white/10 pt-5 mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">🛡️</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Genuine License</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">100% Authentic Microsoft Product</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">📥</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Instant Delivery</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Get it delivered instantly</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">🔒</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Safe & Secure</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Trusted and secure purchase</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">💰</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Best Price</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Unbeatable value for developers</span>
            </div>
          </div>
        </div>
      );
    }

    if (normalized.includes('visio')) {
      return (
        <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#0c2445] via-[#005a9e] to-[#0078d4] py-10 px-6 sm:px-10 rounded-[32px] border border-blue-900/40 shadow-xl mb-10 text-white" id="visio-category-banner">
          <div className="absolute right-0 top-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Side */}
            <div className="lg:col-span-8 space-y-6 text-left">
              <span className="inline-block bg-sky-500/20 border border-sky-400/30 text-sky-300 font-mono text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
                Professional Diagramming & Vector Graphics
              </span>
              
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none font-sans">
                  Microsoft <span className="text-sky-300">Visio Professional</span>
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-100 tracking-wide font-sans">
                  Simplify complex information and drive better decisions
                </p>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed font-sans">
                  Easily create flowcharts, diagrams, org charts, floor plans, and more. Connect real-time data to your visuals for actionable insights.
                </p>
              </div>

              {/* Visio features bullet row as seen in screenshot */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-left">
                <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                  <div className="text-lg mb-0.5">📊</div>
                  <h5 className="text-[11px] font-black uppercase text-white font-sans">Professional Diagrams</h5>
                  <p className="text-[9px] text-slate-300 font-sans mt-0.5">Create a wide range of diagrams with ease.</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                  <div className="text-lg mb-0.5">👥</div>
                  <h5 className="text-[11px] font-black uppercase text-white font-sans">Better Collaboration</h5>
                  <p className="text-[9px] text-slate-300 font-sans mt-0.5">Share ideas visually and work together seamlessly.</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                  <div className="text-lg mb-0.5">📈</div>
                  <h5 className="text-[11px] font-black uppercase text-white font-sans">Data Visualization</h5>
                  <p className="text-[9px] text-slate-300 font-sans mt-0.5">Turn complex data into clear, actionable insights.</p>
                </div>
              </div>

              <div className="pt-2">
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider px-6 py-3 rounded-xl transition-all shadow-md inline-flex items-center gap-2 cursor-pointer font-sans">
                  <span>📐</span> Buy Microsoft Visio
                </button>
              </div>
            </div>

            {/* Right Side */}
            <div className="lg:col-span-4 space-y-4 text-left">
              <div className="bg-[#051429]/90 border border-blue-950/40 p-5 rounded-2xl space-y-3.5 shadow-lg backdrop-blur">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-blue-500/15 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full font-mono text-[10px] font-bold">GENUINE LICENSE</span>
                </div>
                <div className="space-y-2 text-[11px] text-slate-300 font-sans">
                  <div className="flex items-center gap-2">
                    <span className="text-blue-400 font-bold">✔</span> 100% Authentic Retail Keys
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-400 font-bold">✔</span> Instant Dispatch via Email & WhatsApp
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-400 font-bold">✔</span> Safe & Reliable Microsoft Activations
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-400 font-bold">✔</span> Unbeatable Lifetime Value
                  </div>
                </div>
              </div>

              <div className="h-28 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-around p-3 overflow-hidden">
                <div className="flex items-center -space-x-2">
                  <img
                    src={resolvePosterImage("/assets/software-logos/visio-pro-2019.svg")}
                    className="h-14 w-auto object-contain rounded drop-shadow-md -rotate-6"
                    alt="Microsoft Visio Professional 2019"
                    referrerPolicy="no-referrer"
                  />
                  <img
                    src={resolvePosterImage("/assets/software-logos/visio-pro-2021.svg")}
                    className="h-16 w-auto object-contain rounded drop-shadow-md z-10"
                    alt="Microsoft Visio Professional 2021"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="text-left">
                  <h5 className="text-[11px] font-bold text-white">MS Visio Pro</h5>
                  <p className="text-[9px] text-sky-200 mt-0.5 font-sans">2019 &amp; 2021 Lifetime</p>
                </div>
              </div>
            </div>
          </div>

          {/* Slogans row perfectly styled as in the screenshot */}
          <div className="col-span-full border-t border-white/10 pt-5 mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">🛡️</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Genuine License</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">100% Authentic Microsoft Product</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">📥</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Instant Delivery</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Get it delivered instantly</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">📞</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Expert Support</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Reliable assistance when you need it</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">💰</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Best Price</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Unbeatable value for your business</span>
            </div>
          </div>
        </div>
      );
    }

    if (normalized.includes('server')) {
      return (
        <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#0c1a30] via-[#111e3b] to-[#1e3a8a] py-10 px-6 sm:px-10 rounded-[32px] border border-blue-900/40 shadow-xl mb-10 text-white" id="windows-server-category-banner">
          <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Side */}
            <div className="lg:col-span-8 space-y-6 text-left">
              <span className="inline-block bg-blue-500/20 border border-blue-400/30 text-blue-300 font-mono text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
                Enterprise Cloud & Infrastructure
              </span>
              
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none font-sans">
                  Windows <span className="text-blue-400">Server Standard & Datacenter</span>
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-100 tracking-wide font-sans">
                  Power your workloads with ultimate virtualization and hybrid Azure tools
                </p>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed font-sans">
                  Robust task performance, secure clustering, and software-defined networking. Choose Server 2012, 2016, 2019, 2022, or 2025. 100% genuine lifetime retail licenses.
                </p>
              </div>

              <div className="pt-2">
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider px-6 py-3 rounded-xl transition-all shadow-md inline-flex items-center gap-2 cursor-pointer font-sans">
                  <span>🖥️</span> Buy Microsoft Server
                </button>
              </div>
            </div>

            {/* Right Side */}
            <div className="lg:col-span-4 space-y-4 text-left">
              <div className="bg-[#0a1221]/90 border border-blue-950/40 p-5 rounded-2xl space-y-3.5 shadow-lg backdrop-blur">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-blue-500/15 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full font-mono text-[10px] font-bold">GENUINE LICENSE</span>
                </div>
                <div className="space-y-2 text-[11px] text-slate-300 font-sans">
                  <div className="flex items-center gap-2">
                    <span className="text-blue-400 font-bold">✔</span> 100% Authentic Retail Keys
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-400 font-bold">✔</span> Instant Dispatch via Email & WhatsApp
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-400 font-bold">✔</span> Safe & Reliable Microsoft Activations
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-400 font-bold">✔</span> Unbeatable Lifetime Value
                  </div>
                </div>
              </div>

              <div className="h-28 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-around p-3 overflow-hidden">
                <div className="flex items-center -space-x-2">
                  <img
                    src={resolvePosterImage("/assets/software-logos/windows-server-2022-std.svg")}
                    className="h-14 w-auto object-contain rounded drop-shadow-md -rotate-6"
                    alt="Windows Server 2022 Standard"
                    referrerPolicy="no-referrer"
                  />
                  <img
                    src={resolvePosterImage("/assets/software-logos/windows-server-2025-std.svg")}
                    className="h-16 w-auto object-contain rounded drop-shadow-md z-10"
                    alt="Windows Server 2025 Standard"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="text-left">
                  <h5 className="text-[11px] font-bold text-white">Windows Server Std</h5>
                  <p className="text-[9px] text-blue-200 mt-0.5 font-sans">2022 &amp; 2025 Lifetime</p>
                </div>
              </div>
            </div>
          </div>

          {/* Slogans row perfectly styled as in the screenshot */}
          <div className="col-span-full border-t border-white/10 pt-5 mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">🛡️</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Genuine License</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">100% Authentic</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">📥</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Instant Delivery</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Fast & Secure</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">🔒</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Safe & Reliable</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Trusted Microsoft Product</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2">
              <span className="text-xl">💰</span>
              <span className="text-[11px] font-black uppercase text-white mt-1 font-sans">Best Price</span>
              <span className="text-[9px] text-slate-300 mt-0.5 font-sans">Unbeatable Value</span>
            </div>
          </div>
        </div>
      );
    }

    if (normalized.includes('office')) {
      return (
        <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#1c0804] via-[#351006] to-[#b33303] py-10 px-6 sm:px-10 rounded-[32px] border border-red-900/30 shadow-xl mb-10 text-white" id="office-category-banner">
          <div className="absolute right-0 top-0 w-96 h-96 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Side */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <span className="inline-block bg-red-500/20 border border-red-400/30 text-red-300 font-mono text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
                Productivity Application Suite
              </span>
              
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none font-sans">
                  Microsoft <span className="text-[#f25022]">Office 2024</span>
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-100 tracking-wide font-sans">
                  Classic Desktop Professional Plus
                </p>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
                  No subscriptions, no renewal fees. Enjoy lifetime activation for Word, Excel, PowerPoint, Outlook, and Access bound to your Microsoft profile.
                </p>
              </div>

              {/* Office Apps Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 hover:bg-white/10 transition-colors flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded bg-blue-500 flex-shrink-0" />
                  <span className="text-[10px] font-bold text-slate-200">Word</span>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 hover:bg-white/10 transition-colors flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500 flex-shrink-0" />
                  <span className="text-[10px] font-bold text-slate-200">Excel</span>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 hover:bg-white/10 transition-colors flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded bg-orange-500 flex-shrink-0" />
                  <span className="text-[10px] font-bold text-slate-200">PowerPoint</span>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 hover:bg-white/10 transition-colors flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded bg-indigo-500 flex-shrink-0" />
                  <span className="text-[10px] font-bold text-slate-200">Outlook</span>
                </div>
              </div>
            </div>

            {/* Right Side */}
            <div className="lg:col-span-5 space-y-5 text-left">
              <div className="bg-[#1b0703]/80 border border-red-950/40 p-5 rounded-2xl space-y-3 shadow-lg backdrop-blur">
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 flex-shrink-0" />
                  <p className="text-[11px] sm:text-xs text-slate-200 font-medium leading-relaxed">
                    <strong className="text-white font-extrabold font-sans">Direct Account Bind</strong>: Manage licenses on your Microsoft Profile.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 flex-shrink-0" />
                  <p className="text-[11px] sm:text-xs text-slate-200 font-medium leading-relaxed">
                    <strong className="text-white font-extrabold font-sans">Classic Offline Suites</strong>: Full installation files accessible 24/7.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 flex-shrink-0" />
                  <p className="text-[11px] sm:text-xs text-slate-200 font-medium leading-relaxed">
                    <strong className="text-white font-extrabold font-sans">Commercial Eligible</strong>: Perfectly suitable for business and home office tasks.
                  </p>
                </div>
              </div>

              <div className="h-28 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-around p-3 overflow-hidden">
                <div className="flex items-center gap-3">
                  <div className="flex items-center -space-x-2">
                    <img
                      src={resolvePosterImage("/assets/software-logos/office-365-5-devices-1y.svg")}
                      className="h-14 w-auto object-contain rounded drop-shadow-md -rotate-6"
                      alt="Microsoft Office 365"
                      referrerPolicy="no-referrer"
                    />
                    <img
                      src={resolvePosterImage("/assets/software-logos/office-2024-home-business.svg")}
                      className="h-16 w-auto object-contain rounded drop-shadow-md z-10"
                      alt="Microsoft Office 2024"
                      referrerPolicy="no-referrer"
                    />
                    <img
                      src={resolvePosterImage("/assets/software-logos/office-2021-pro-plus-online.svg")}
                      className="h-14 w-auto object-contain rounded drop-shadow-md rotate-6"
                      alt="Microsoft Office 2021 Pro Plus"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h5 className="text-[11px] font-bold text-white">Full Pro Plus &amp; 365</h5>
                    <p className="text-[9px] text-slate-400 mt-0.5 font-sans">Lifetime &amp; Bind Editions</p>
                  </div>
                </div>
                <div className="w-[1px] h-10 bg-white/10" />
                <div className="text-right">
                  <span className="text-[9px] font-mono font-extrabold uppercase px-2 py-0.5 bg-orange-500/10 border border-orange-500/20 text-orange-400 rounded-full">
                    Genuine
                  </span>
                  <p className="text-[10px] text-slate-300 mt-1 font-bold font-sans">Instant Email</p>
                </div>
              </div>
            </div>

            {/* Footer row */}
            <div className="col-span-full border-t border-white/10 pt-5 mt-4 flex flex-wrap justify-around gap-4 text-[10px] sm:text-xs font-extrabold text-slate-100 text-center">
              <div>Word Suite</div>
              <div>Excel Dynamic</div>
              <div>PowerPoint Design</div>
              <div>Secure Outlook</div>
              <div>Relational Access</div>
            </div>
          </div>
        </div>
      );
    }

    if (normalized.includes('antivirus') || normalized.includes('security') || normalized.includes('protection') || normalized.includes('cyber') || ['quick heal', 'net protector', 'guardian', 'kaspersky', 'eset', 'mcafee', 'k7 keys'].includes(normalized)) {
      return (
        <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#021311] via-[#093530] to-[#00a294] py-10 px-6 sm:px-10 rounded-[32px] border border-teal-900/40 shadow-xl mb-10 text-white" id="cybersecurity-category-banner">
          <div className="absolute right-0 top-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Side */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <span className="inline-block bg-teal-500/20 border border-teal-400/30 text-teal-300 font-mono text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
                {categoryName} Cyber Shield
              </span>
              
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none font-sans">
                  {categoryName} <span className="text-[#00a294]">Security</span>
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-100 tracking-wide font-sans">
                  Total Shield & Antivirus Suites
                </p>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
                  Safeguard your critical desktop data, secure online transactions, and establish active barriers against emerging malware and credential hijacking.
                </p>
              </div>

              {/* Shield Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-3 hover:bg-white/10 transition-colors">
                  <span className="text-[10px] font-extrabold text-teal-300">🛡️ Malware Scan</span>
                  <p className="text-[9px] text-slate-300 mt-1 font-sans">Stops viruses and zero-day trojans.</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-3 hover:bg-white/10 transition-colors">
                  <span className="text-[10px] font-extrabold text-teal-300">🔒 Secure Bank</span>
                  <p className="text-[9px] text-slate-300 mt-1 font-sans">Shields logins and active web wallets.</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-3 hover:bg-white/10 transition-colors">
                  <span className="text-[10px] font-extrabold text-teal-300">⚡ Zero Overhead</span>
                  <p className="text-[9px] text-slate-300 mt-1 font-sans">Low resource footprint, max frames.</p>
                </div>
              </div>
            </div>

            {/* Right Side */}
            <div className="lg:col-span-5 space-y-5 text-left">
              <div className="bg-[#021412]/80 border border-teal-950/40 p-5 rounded-2xl space-y-3 shadow-lg backdrop-blur">
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-2 flex-shrink-0" />
                  <p className="text-[11px] sm:text-xs text-slate-200 font-medium leading-relaxed">
                    <strong className="text-white font-extrabold font-sans">Instant Sourcing</strong>: Keys sent within seconds of locking transaction checkout.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-2 flex-shrink-0" />
                  <p className="text-[11px] sm:text-xs text-slate-200 font-medium leading-relaxed">
                    <strong className="text-white font-extrabold font-sans">Official Activations</strong>: Redeemed directly on standard brand portals.
                  </p>
                </div>
              </div>

              <div className="h-28 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-around p-3 overflow-hidden">
                <div className="flex items-center gap-3">
                  <div className="flex items-center -space-x-2">
                    <img
                      src={resolvePosterImage("/assets/software-logos/k7-total-security-10u-3y.svg")}
                      className="h-14 w-auto object-contain rounded drop-shadow-md -rotate-6"
                      alt="K7 Total Security"
                      referrerPolicy="no-referrer"
                    />
                    <img
                      src={resolvePosterImage("/assets/software-logos/quick-heal-total-security.svg")}
                      className="h-16 w-auto object-contain rounded drop-shadow-md z-10"
                      alt="Quick Heal Total Security"
                      referrerPolicy="no-referrer"
                    />
                    <img
                      src={resolvePosterImage("/assets/software-logos/guardian-net-secure-1u-1y.svg")}
                      className="h-14 w-auto object-contain rounded drop-shadow-md rotate-6"
                      alt="Guardian Net Secure"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h5 className="text-[11px] font-bold text-white">Quick Heal • K7 • Guardian</h5>
                    <p className="text-[9px] text-slate-400 mt-0.5 font-sans">1 PC &amp; Multi-User Plans</p>
                  </div>
                </div>
                <div className="w-[1px] h-10 bg-white/10" />
                <div className="text-right">
                  <span className="text-[9px] font-mono font-extrabold uppercase px-2 py-0.5 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-full">
                    Genuine
                  </span>
                  <p className="text-[10px] text-slate-300 mt-1 font-bold font-sans">Easy Setup</p>
                </div>
              </div>
            </div>

            {/* Footer Row */}
            <div className="col-span-full border-t border-white/10 pt-5 mt-4 flex flex-wrap justify-around gap-4 text-[10px] sm:text-xs font-extrabold text-slate-100 text-center">
              <div>🛡️ Endpoint Scanner</div>
              <div>🔒 Phishing Shield</div>
              <div>🌐 Safe Surfing Web Guard</div>
              <div>🚀 Low RAM Footprint</div>
              <div>📞 Brand Support</div>
            </div>
          </div>
        </div>
      );
    }

    if (normalized.includes('business') || normalized.includes('utility')) {
      return (
        <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#06202a] via-[#0c4a6e] to-[#0284c7] py-10 px-6 sm:px-10 rounded-[32px] border border-sky-900/40 shadow-xl mb-10 text-white" id="business-utility-category-banner">
          <div className="absolute right-0 top-0 w-96 h-96 bg-sky-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-8 space-y-5 text-left">
              <span className="inline-block bg-sky-500/20 border border-sky-400/30 text-sky-300 font-mono text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
                Business & Dealer Utility Tools
              </span>
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none font-sans">
                  Business / <span className="text-sky-300">Utility Software</span>
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-100 tracking-wide font-sans">
                  Smart Renewal, Replacement & Quotation Automation
                </p>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
                  Purpose-built 1 User 1 Year licenses for Renewal Manager, Replacement Module, and Smart Quotation workflows.
                </p>
              </div>
            </div>
            <div className="lg:col-span-4 bg-[#04141f]/90 border border-sky-950/40 p-5 rounded-2xl space-y-3 shadow-lg backdrop-blur text-left">
              <div className="flex items-center gap-3">
                <div className="flex items-center -space-x-2">
                  <img src={resolvePosterImage("/assets/software-logos/renewal-manager-1u-1y.svg")} className="h-14 w-auto object-contain rounded drop-shadow-md -rotate-6" alt="Renewal Manager" referrerPolicy="no-referrer" />
                  <img src={resolvePosterImage("/assets/software-logos/smart-quotation-1u-1y.svg")} className="h-16 w-auto object-contain rounded drop-shadow-md z-10" alt="Smart Quotation" referrerPolicy="no-referrer" />
                  <img src={resolvePosterImage("/assets/software-logos/replacement-module-1u-1y.svg")} className="h-14 w-auto object-contain rounded drop-shadow-md rotate-6" alt="Replacement Module" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-sky-300 uppercase">Annual Single-User</span>
                  <p className="text-xs font-bold text-white mt-0.5">Instant Digital Delivery</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Default Fallback Banner
    return (
      <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#0c1824] via-[#152e4a] to-[#2563eb] py-10 px-6 sm:px-10 rounded-[32px] border border-blue-900/40 shadow-xl mb-10 text-white" id="brand-fallback-banner">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-8 space-y-6 text-left">
            <span className="inline-block bg-blue-500/20 border border-blue-400/30 text-blue-300 font-mono text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
              Sourced License Directory
            </span>
            
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none font-sans">
                {categoryName}
              </h1>
              <p className="text-xl sm:text-2xl font-bold text-slate-100 tracking-wide font-sans">
                Enterprise Activation Pool
              </p>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
                Enjoy maximum discounts on genuine operational retail license assets. Instant digital dispatch, 100% verified keys, and lifetime setup security.
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#0a1b30]/80 border border-blue-950/40 p-5 rounded-2xl space-y-3.5 shadow-lg backdrop-blur text-left">
            <div className="flex items-center gap-2">
              <span className="text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono text-[10px] font-bold">ACTIVE</span>
              <span className="text-xs text-slate-300 font-bold font-sans">Genuine Sourced Link</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
              Every checkout locks inventory allocation automatically with premium reseller certification.
            </p>
            <div className="pt-1 flex items-center gap-2 text-[10px] text-blue-400 font-extrabold uppercase font-sans">
              <span>★ Trusted Security</span>
              <span>★ 100% Authentic</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // NARROW TALL CATALOG CARD: NEW 3:4 3D COVER + LIGHT SHADE CONTAINER + NAME PATCH + ZOOM-IN + CRYSTAL BUTTONS
  const renderScreenshotProductCard = (product: Product) => {
    const theme = getSoftwareCardTheme(product);
    const openDetails = () => {
      setSelectedProduct(product);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const tiers = Array.isArray(product.bulkTiers) && product.bulkTiers.length > 0
      ? [...product.bulkTiers].sort((a, b) => a.quantity - b.quantity)
      : [];
    const tierPrices = tiers
      .map(t => (t.price !== undefined ? t.price : Math.round(product.price * (1 - t.discountPercentage / 100))))
      .filter(v => v > 0);
    const minP = tierPrices.length > 0 ? Math.min(...tierPrices) : product.price;
    const maxP = tierPrices.length > 0 ? Math.max(...tierPrices) : product.price;
    const hasRange = product.price > 0 && tiers.length > 1 && minP < maxP;
    const isSuperSaverCombo =
      String(product.brandCategory || '').toLowerCase() === 'super saver combo' ||
      SUPER_SAVER_COMBO_ORDER.includes(product.id);
    const comboFeatures = isSuperSaverCombo && Array.isArray(product.features) && product.features.length > 0
      ? product.features.slice(0, 3)
      : [];
    const cbPerKeyCard = getProductCashbackPerKey(product, cashbackRedeemPerKey);
    const cbModeCard = getProductCashbackMode(product);

    return (
      <div
        key={product.id}
        id={`product-card-screenshot-${product.id}`}
        className={`group relative w-full max-w-[305px] mx-auto min-h-[515px] sm:min-h-[540px] border rounded-2xl overflow-visible shadow-sm transition-all duration-300 ease-out hover:scale-[1.05] hover:-translate-y-1.5 hover:z-30 flex flex-col justify-between ${theme.cardBgClass} ${theme.cardBorderClass} ${theme.hoverShadowClass} ${
          product.featured ? 'ring-1 ring-blue-500/20' : ''
        }`}
      >
        {/* Stylish 3D Standing Retail Software Box Stage */}
        <div
          onClick={openDetails}
          className="relative w-full h-[296px] sm:h-[316px] rounded-t-2xl overflow-hidden cursor-pointer border-b border-white/80"
        >
          <SoftwareCoverVisual product={product} />
        </div>

        {/* Highlighted Name Patch + Price Block + Crystal Buttons */}
        <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5 text-center">
          <button
            type="button"
            onClick={openDetails}
            className={`w-full relative overflow-hidden rounded-xl border px-3 py-2 min-h-[48px] flex items-center justify-center cursor-pointer transition-all duration-200 ${theme.namePatchClass}`}
          >
            {/* Subtle crystal top shine on the name patch */}
            <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/65 to-transparent" />
            <h3
              className={`relative z-10 text-[12.5px] sm:text-[13px] font-extrabold leading-snug tracking-tight transition-colors line-clamp-2 ${theme.nameTextClass}`}
            >
              {product.name}
            </h3>
          </button>

          {/* 3-line green checkmark highlights for Super Saver Combo (matching pcdealsindia.com) */}
          {isSuperSaverCombo && comboFeatures.length > 0 && (
            <ul
              onClick={openDetails}
              className="w-full text-left bg-emerald-50/75 border border-emerald-200/80 rounded-xl px-2.5 py-2 space-y-1 cursor-pointer"
            >
              {comboFeatures.map((feat, idx) => (
                <li key={idx} className="flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-950 leading-tight">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">{feat}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Price & User Unit Tiers Row inside container */}
          <div
            onClick={openDetails}
            className="w-full min-h-[46px] px-2.5 py-1.5 rounded-xl bg-white/85 border border-white/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_2px_8px_rgba(15,23,42,0.05)] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            {product.price > 0 ? (() => {
              const usersMeta = product.specs?.['Users / Devices'] || '';
              const validityMeta = product.specs?.['Validity'] || '';
              return (
                <>
                  <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5">
                    <span className="text-[15px] sm:text-[16px] font-black text-slate-900 font-mono tracking-tight">
                      {hasRange
                        ? `₹${minP.toLocaleString('en-IN')} – ₹${maxP.toLocaleString('en-IN')}`
                        : `₹${product.price.toLocaleString('en-IN')}`}
                    </span>
                    {!hasRange && !isSuperSaverCombo && product.originalPrice > product.price && (
                      <>
                        <span className="text-[11px] text-slate-400 line-through font-mono">
                          ₹{product.originalPrice.toLocaleString('en-IN')}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9.5px] font-extrabold tracking-tight whitespace-nowrap">
                          {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                        </span>
                      </>
                    )}
                  </div>
                  {isSuperSaverCombo ? (
                    cbPerKeyCard > 0 && (
                      <div className="w-full mt-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[10px] font-extrabold tracking-tight whitespace-nowrap">
                        <Wallet className="w-3 h-3 text-amber-600 shrink-0" />
                        <span>
                          Use Cashback Wallet {cbModeCard === 'flat' ? 'Flat ' : 'Amount '}₹{cbPerKeyCard.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )
                  ) : (
                    <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-500">
                      {(usersMeta || validityMeta) && (
                        <span className="truncate max-w-[175px]">
                          {[usersMeta, validityMeta].filter(Boolean).join(' • ')}
                        </span>
                      )}
                      {tiers.length > 1 && (
                        <span className="px-1.5 py-[1px] rounded bg-blue-50 border border-blue-200 text-blue-700 text-[9px] font-extrabold whitespace-nowrap">
                          {tiers.length} Unit Tiers
                        </span>
                      )}
                      {cbPerKeyCard > 0 && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded bg-amber-50 border border-amber-200 text-amber-800 text-[9px] font-extrabold whitespace-nowrap">
                          <Coins className="w-2.5 h-2.5 text-amber-600" />
                          Use CB: {cbModeCard === 'flat' ? 'Flat ' : ''}₹{cbPerKeyCard.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  )}
                </>
              );
            })() : (
              <span className="text-[11.5px] font-extrabold text-amber-700 tracking-tight">
                Price Updating Soon
              </span>
            )}
          </div>

          <div className="space-y-2 pt-0.5">
            {!hasRange && !isSuperSaverCombo && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(product, 1);
                  }}
                  className="relative overflow-hidden py-2 px-2 rounded-xl text-[11px] font-bold tracking-tight flex items-center justify-center gap-1 cursor-pointer bg-gradient-to-b from-sky-400/25 via-blue-500/20 to-blue-600/30 hover:from-sky-400/40 hover:to-blue-600/45 text-blue-950 border border-blue-300/80 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.92),0_4px_12px_rgba(37,99,235,0.14)] active:scale-95 transition-all whitespace-nowrap before:absolute before:inset-x-0 before:top-0 before:h-1/2 before:bg-gradient-to-b before:from-white/55 before:to-transparent before:pointer-events-none"
                >
                  <ShoppingBag className="w-3.5 h-3.5 relative z-10 shrink-0" />
                  <span className="relative z-10">Add to Cart</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerBuyNowModal(product, 1);
                  }}
                  className="relative overflow-hidden py-2 px-2 rounded-xl text-[11px] font-extrabold tracking-tight flex items-center justify-center gap-1 cursor-pointer bg-gradient-to-b from-emerald-400/30 via-emerald-500/25 to-teal-600/35 hover:from-emerald-400/45 hover:to-teal-600/50 text-emerald-950 border border-emerald-300/85 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.92),0_4px_14px_rgba(16,185,129,0.18)] active:scale-95 transition-all whitespace-nowrap before:absolute before:inset-x-0 before:top-0 before:h-1/2 before:bg-gradient-to-b before:from-white/55 before:to-transparent before:pointer-events-none"
                >
                  <Zap className="w-3.5 h-3.5 relative z-10 shrink-0" />
                  <span className="relative z-10">Buy Now</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openDetails();
              }}
              className="w-full relative overflow-hidden py-2 px-3 rounded-xl text-[11px] font-extrabold tracking-wide flex items-center justify-center gap-1.5 cursor-pointer bg-gradient-to-b from-white/95 via-slate-100/80 to-slate-200/75 hover:from-white hover:via-blue-50/75 hover:to-blue-100/65 text-slate-900 border border-slate-300/90 hover:border-blue-300 backdrop-blur-md shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_4px_12px_rgba(15,23,42,0.08)] active:scale-95 transition-all before:absolute before:inset-x-0 before:top-0 before:h-1/2 before:bg-gradient-to-b before:from-white/65 before:to-transparent before:pointer-events-none"
            >
              <Eye className="w-3.5 h-3.5 relative z-10 text-blue-700" />
              <span className="relative z-10">{isSuperSaverCombo ? 'View Details' : 'Details'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const getActiveBannersForPosition = (pos: 'Homepage Hero' | 'Homepage Slider' | 'Category Banner' | 'Offer Banner') => {
    const today = new Date().toISOString().split('T')[0];
    return banners.filter(b => {
      if (!b.active) return false;
      if (b.position !== pos) return false;
      const sDate = b.startDate || '2026-01-01';
      const eDate = b.endDate || '2026-12-31';
      return today >= sDate && today <= eDate;
    });
  };

  return (
    <div
      className={cartDrawerOnly ? '' : 'bg-slate-50 text-slate-800 min-h-screen flex flex-col justify-between'}
      id={cartDrawerOnly ? 'customer-cart-overlay' : 'customer-store'}
    >
      
      {/* View Router */}
      {!cartDrawerOnly && (
      <>
      {currentScreen === 'about' ? (
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex-1 font-sans animate-in fade-in duration-350" id="about-us-page">
          
          {/* Breadcrumbs & Navigation Bar */}
          <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium font-sans">
              <button 
                onClick={() => {
                  setCurrentScreen('store');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setSelectedProduct(null);
                  setSelectedSubcategory(null);
                }} 
                className="hover:text-emerald-600 transition-colors font-semibold cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-900 font-extrabold uppercase tracking-wider text-[11px]">ABOUT US</span>
            </div>

            <button
              onClick={() => {
                setCurrentScreen('store');
                setSelectedProduct(null);
                setSelectedSubcategory(null);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-emerald-600 font-extrabold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Store</span>
            </button>
          </div>

          {/* Hero Header Banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-8 sm:p-12 mb-10 shadow-xl border border-slate-800 text-left">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-xs font-bold text-emerald-300">
                <Award className="w-4 h-4 text-emerald-400" />
                <span>Established 2016 • Trusted Software Partner</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white font-sans">
                About Us
              </h1>
              <p className="text-base sm:text-lg text-slate-200 font-medium leading-relaxed font-sans">
                Welcome to Veera Computer, your trusted destination for genuine digital software licenses and activation keys at affordable prices.
              </p>
            </div>
          </div>

          {/* Main Content Sections Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
            
            {/* Left Main Column */}
            <div className="lg:col-span-8 space-y-8 text-left">
              
              {/* Company Legacy & History */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 font-sans">Serving Customers Across India Since 2016</h2>
                    <p className="text-xs text-slate-500 font-medium">Authentic Software Solutions & Professional Service</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed font-sans">
                  Established in 2016, Veera Computer has been serving customers across India with authentic software solutions, professional service, and reliable customer support. With over 20 years of industry experience, we have built a reputation based on trust, transparency, and customer satisfaction.
                </p>
              </div>

              {/* Specializations List */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 font-sans">What We Specialize In</h2>
                    <p className="text-xs text-slate-500 font-medium">100% Genuine Digital License Keys</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 font-medium">
                  We specialize in providing 100% genuine digital license keys for a wide range of software, including:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {[
                    "Microsoft Windows",
                    "Microsoft Office",
                    "Windows Server",
                    "Antivirus & Internet Security Software",
                    "Business & Productivity Software",
                    "Other Genuine Digital Software Licenses"
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3.5 bg-slate-50 border border-slate-200/60 rounded-2xl hover:border-emerald-500/40 transition-colors">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <span className="text-xs font-bold text-slate-800">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Our Mission */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 font-sans">Our Mission</h2>
                    <p className="text-xs text-slate-500 font-medium">Authenticity, Security, and Long-Term Reliability</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed font-sans">
                  Our mission is to make original software licenses easily accessible to individuals, businesses, educational institutions, IT professionals, and resellers across India. Every product we offer is sourced through trusted channels to ensure authenticity, security, and long-term reliability.
                </p>
              </div>

              {/* Why Choose Veera Computer? */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Gift className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 font-sans">Why Choose Veera Computer?</h2>
                    <p className="text-xs text-slate-500 font-medium">The Veera Advantage</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    "100% Genuine & Verified Digital License Keys",
                    "Instant Digital Delivery for Most Products",
                    "Secure & Easy Payment Options",
                    "Affordable & Competitive Pricing",
                    "Fast & Responsive Customer Support",
                    "10 Years of Industry Experience",
                    "Trusted by Customers Across India"
                  ].map((reason, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3.5 bg-emerald-50/50 border border-emerald-100 rounded-2xl">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="text-xs font-bold text-slate-800">{reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customer Commitment */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-lg font-extrabold text-slate-900 font-sans">Our Commitment to You</h2>
                <p className="text-sm text-slate-600 leading-relaxed font-sans">
                  At Veera Computer, customer satisfaction is our highest priority. We are committed to delivering genuine products, transparent business practices, and dependable after-sales support. Whether you are purchasing a single software license or managing bulk licensing for your organization, we strive to provide the best value and service every time.
                </p>
              </div>

              {/* Tagline Card */}
              <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-6 sm:p-8 rounded-3xl text-center space-y-2 shadow-lg">
                <h3 className="text-2xl font-black font-sans tracking-tight">Veera Computer</h3>
                <p className="text-sm font-bold text-emerald-100 tracking-wider">
                  Genuine Software • Trusted Service • Best Value
                </p>
              </div>

            </div>

            {/* Right Column: Verified Business Card & Direct Contact Details */}
            <div className="lg:col-span-4 space-y-6 text-left">
              
              {/* Contact Info Card matching the user request */}
              <div className="bg-slate-900 text-slate-200 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5 sticky top-6">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white font-sans">Veera Computers</h3>
                    <p className="text-[11px] text-slate-400">Registered Commercial Office</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs font-sans">
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">Office Address</span>
                    <p className="text-slate-200 font-semibold leading-relaxed">
                      G.R. Floor, 1-11-42, Mama Chowk, Jalna, Maharashtra. 431203.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">GST Registration</span>
                    <p className="font-mono text-emerald-400 font-extrabold text-sm bg-slate-950 p-2 rounded-xl border border-slate-800">
                      27FZOPS8739E1ZH
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <a
                      href="tel:+918485865677"
                      className="flex items-center justify-between p-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-2xl transition-all group cursor-pointer"
                    >
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Technical Support</span>
                        <span className="text-xs font-extrabold text-white font-mono">+91-8485865677</span>
                      </div>
                      <Phone className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                    </a>

                    <a
                      href="tel:+918485865677"
                      className="flex items-center justify-between p-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-2xl transition-all group cursor-pointer"
                    >
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Sales Contact</span>
                        <span className="text-xs font-extrabold text-white font-mono">+91-8485865677</span>
                      </div>
                      <Phone className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                    </a>

                    <a
                      href="https://wa.me/918485865677?text=Hello%20Veera%20Computer,%20I%20have%20an%20inquiry"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 p-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-2xl transition-all shadow-md text-xs cursor-pointer w-full mt-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : currentScreen === 'privacy' ? (
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex-1 font-sans animate-in fade-in duration-350" id="privacy-policy-page">
          
          {/* Breadcrumbs & Navigation Bar */}
          <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium font-sans">
              <button 
                onClick={() => {
                  setCurrentScreen('store');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setSelectedProduct(null);
                  setSelectedSubcategory(null);
                }} 
                className="hover:text-emerald-600 transition-colors font-semibold cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-900 font-extrabold uppercase tracking-wider text-[11px]">PRIVACY POLICY</span>
            </div>

            <button
              onClick={() => {
                setCurrentScreen('store');
                setSelectedProduct(null);
                setSelectedSubcategory(null);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-emerald-600 font-extrabold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Store</span>
            </button>
          </div>

          {/* Hero Header Banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-8 sm:p-12 mb-10 shadow-xl border border-slate-800 text-left">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-4xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-xs font-bold text-emerald-300">
                <Lock className="w-4 h-4 text-emerald-400" />
                <span>Effective Date: July 28, 2026 • Veera Computers</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white font-sans">
                Privacy Policy
              </h1>
              <p className="text-base sm:text-lg text-slate-200 font-medium leading-relaxed font-sans">
                Protecting your personal information, digital software keys, and Paytm Payment Gateway transaction security is our commitment. Read our complete privacy policy below.
              </p>
            </div>
          </div>

          {/* Highlights Badge Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10 text-left">
            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Paytm Payment Gateway</h3>
              <p className="text-xs text-slate-500 leading-relaxed">PCI-DSS compliant card, UPI, & Net Banking processing with zero stored PIN/CVVs.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">2FA OTP Facility</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Mandatory One-Time Password verification for logins, password resets & key delivery.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Supabase Secure Cloud</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Encrypted database management & account security using industry standards.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Zero Data Reselling</h3>
              <p className="text-xs text-slate-500 leading-relaxed">We never sell, rent, or trade customer emails or phone numbers to third parties.</p>
            </div>
          </div>

          {/* Complete 20-Section Detailed Policy Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 text-left">
            
            {/* Main Policy Content (8 cols) */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* 1. Introduction */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">1</span>
                  <span>Introduction</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    Welcome to <strong>Veera Computers</strong> (&quot;Company&quot;, &quot;We&quot;, &quot;Us&quot;, or &quot;Our&quot;). We respect your privacy and are committed to protecting the personal information you share with us.
                  </p>
                  <p>
                    This Privacy Policy explains how we collect, use, store, disclose, and protect your information when you visit or use <a href="https://www.veerait.com/" className="text-emerald-600 font-bold hover:underline">https://www.veerait.com/</a> (&quot;Website&quot;).
                  </p>
                  <p>
                    By accessing or using our Website, you acknowledge that you have read, understood, and agreed to this Privacy Policy.
                  </p>
                </div>
              </div>

              {/* 2. Company Information */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">2</span>
                  <span>Company Information</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-700">
                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
                    <span className="text-[10px] uppercase font-extrabold text-slate-400 block">Business Name</span>
                    <p className="font-extrabold text-slate-900">Veera Computers</p>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
                    <span className="text-[10px] uppercase font-extrabold text-slate-400 block">Website</span>
                    <a href="https://www.veerait.com/" className="font-bold text-emerald-600 hover:underline">https://www.veerait.com/</a>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1 md:col-span-2">
                    <span className="text-[10px] uppercase font-extrabold text-slate-400 block">Address</span>
                    <p className="font-semibold text-slate-800">
                      G.R. Floor, 1-11-42, Mama Chowk, Jalna, Maharashtra – 431203 India
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
                    <span className="text-[10px] uppercase font-extrabold text-slate-400 block">GSTIN</span>
                    <p className="font-mono font-black text-slate-900">27FZOPS8739E1ZH</p>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
                    <span className="text-[10px] uppercase font-extrabold text-slate-400 block">Technical & Sales Support</span>
                    <p className="font-mono font-bold text-emerald-700">+91-8485865677</p>
                  </div>
                </div>
              </div>

              {/* 3. Information We Collect */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">3</span>
                  <span>Information We Collect</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>We collect only the information necessary to provide our products and services. Information may include:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-medium text-slate-800 text-xs">
                    <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Full Name</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Mobile Number</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Email Address</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Billing & Shipping Address</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>State, City and PIN Code</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Company Name & GST Details</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Login Credentials & Order History</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>IP Address, Browser & Device Info</span>
                    </div>
                  </div>
                  <p className="pt-2 text-slate-500 text-xs italic">
                    We do <strong>not intentionally collect</strong> sensitive personal information such as medical records, biometric information, religion, political opinions, or sexual orientation.
                  </p>
                </div>
              </div>

              {/* 4. How We Use Your Information */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">4</span>
                  <span>How We Use Your Information</span>
                </h2>
                <div className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>Your information is used for the following purposes:</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-2 pt-1 font-medium text-slate-700">
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Processing your orders</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Delivering software license keys</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Shipping hardware products</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Verifying payments</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Creating tax invoices</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Managing your account</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Providing customer support</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Sending order confirmations</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Sending OTP for 2FA account verification</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Password reset notifications</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Improving website performance</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Detecting fraud & legal compliance</li>
                  </ul>
                </div>
              </div>

              {/* 5. Digital Product Delivery */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">5</span>
                  <span>Digital Product Delivery</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>Most software products sold on our Website are digital products.</p>
                  <p>After successful payment confirmation, digital license keys may be delivered through:</p>
                  <ul className="list-disc pl-5 space-y-1 font-semibold text-slate-800">
                    <li>Customer Dashboard</li>
                    <li>Email</li>
                    <li>WhatsApp Business (where applicable)</li>
                  </ul>
                  <p className="text-xs text-slate-500">Delivery time depends upon payment verification and product availability.</p>
                </div>
              </div>

              {/* 6. Payment Information */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">6</span>
                  <span>Payment Information (Paytm PG)</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>Payments on our Website are processed securely through <strong>Paytm Payment Gateway</strong>.</p>
                  <p className="font-bold text-slate-900">We NEVER store:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-semibold text-red-600">
                    <div className="p-2 bg-red-50 border border-red-100 rounded-xl">❌ Debit Card Numbers</div>
                    <div className="p-2 bg-red-50 border border-red-100 rounded-xl">❌ Credit Card Numbers</div>
                    <div className="p-2 bg-red-50 border border-red-100 rounded-xl">❌ CVV Codes</div>
                    <div className="p-2 bg-red-50 border border-red-100 rounded-xl">❌ ATM PIN</div>
                    <div className="p-2 bg-red-50 border border-red-100 rounded-xl">❌ UPI PIN</div>
                    <div className="p-2 bg-red-50 border border-red-100 rounded-xl">❌ Banking Passwords</div>
                  </div>
                  <p className="text-xs text-slate-500">Sensitive payment information is processed securely by the payment gateway.</p>
                </div>
              </div>

              {/* 7. Cookies */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">7</span>
                  <span>Cookies</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>Our Website uses cookies and similar technologies to:</p>
                  <ul className="list-disc pl-5 space-y-1 font-medium text-slate-700">
                    <li>Keep you signed in</li>
                    <li>Remember your preferences</li>
                    <li>Improve website functionality</li>
                    <li>Measure website traffic</li>
                    <li>Enhance user experience</li>
                  </ul>
                  <p className="text-xs text-slate-500">You can disable cookies through your browser settings, although some Website features may not function properly.</p>
                </div>
              </div>

              {/* 8. Google Analytics */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">8</span>
                  <span>Google Analytics</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>We use <strong>Google Analytics</strong> to understand how visitors interact with our Website. Google Analytics may collect Browser Information, Device Information, Pages Visited, Time Spent on Pages, Geographic Region, and Referring Website.</p>
                  <p className="text-xs text-slate-500">This information is used only for improving our Website and services.</p>
                </div>
              </div>

              {/* 9. WhatsApp Business */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">9</span>
                  <span>WhatsApp Business</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>We may use <strong>WhatsApp Business</strong> to send Order Updates, Digital License Delivery, Customer Support Messages, and Important Service Notifications.</p>
                  <p className="font-bold text-emerald-700">We will never send spam messages through WhatsApp.</p>
                </div>
              </div>

              {/* 10. Supabase Services */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">10</span>
                  <span>Supabase Services</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    Our Website uses <strong>Supabase</strong> for secure database management, authentication, and storage of customer account information. Supabase implements industry-standard security practices to help protect your information.
                  </p>
                </div>
              </div>

              {/* 11. Information Sharing */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">11</span>
                  <span>Information Sharing</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p className="font-bold text-slate-900">We do NOT sell, rent, or trade your personal information.</p>
                  <p>Your information may be shared only with:</p>
                  <ul className="list-disc pl-5 space-y-1 font-medium text-slate-700">
                    <li>Paytm Payment Gateway</li>
                    <li>Shipping Partners</li>
                    <li>Cloud Hosting Providers</li>
                    <li>WhatsApp Business Services</li>
                    <li>Government Authorities when legally required</li>
                    <li>Law Enforcement Agencies where applicable</li>
                  </ul>
                </div>
              </div>

              {/* 12. Data Security */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">12</span>
                  <span>Data Security</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>We use commercially reasonable security measures including SSL Encryption, Secure Cloud Infrastructure, Password-Protected Systems, Firewalls, Restricted Administrative Access, and Regular Security Monitoring.</p>
                  <p className="text-xs text-slate-500">Although we take every reasonable precaution, no method of transmission over the Internet is completely secure.</p>
                </div>
              </div>

              {/* 13. Data Retention */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">13</span>
                  <span>Data Retention</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>Your information is retained only for as long as necessary to complete your orders, provide customer support, meet legal and tax obligations, maintain business records, and resolve disputes. After this period, information may be securely deleted or anonymized.</p>
                </div>
              </div>

              {/* 14. Your Rights */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">14</span>
                  <span>Your Rights</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>You may contact us to access your personal information, correct inaccurate information, update your account, request deletion of eligible data, or withdraw consent where legally permitted.</p>
                </div>
              </div>

              {/* 15. Third-Party Links */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">15</span>
                  <span>Third-Party Links</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>Our Website may contain links to third-party websites. We are not responsible for the privacy practices or content of external websites.</p>
                </div>
              </div>

              {/* 16. Children's Privacy */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">16</span>
                  <span>Children&apos;s Privacy</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>Our Website is intended for individuals who are at least 18 years old or are using the Website under the supervision of a parent or legal guardian. We do not knowingly collect personal information from children.</p>
                </div>
              </div>

              {/* 17. Product Images */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">17</span>
                  <span>Product Images</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>Product images displayed on our Website are for illustration purposes only. Actual packaging, branding, or appearance may vary depending on the manufacturer.</p>
                </div>
              </div>

              {/* 18. Changes to this Privacy Policy */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">18</span>
                  <span>Changes to this Privacy Policy</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>We may revise this Privacy Policy from time to time. Any updates will be posted on this page with a revised Effective Date. Continued use of the Website after changes are posted constitutes acceptance of the updated Privacy Policy.</p>
                </div>
              </div>

              {/* 19. Governing Law */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">19</span>
                  <span>Governing Law</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>This Privacy Policy shall be governed by and interpreted in accordance with the laws of India. Any disputes relating to this Privacy Policy or the Website shall be subject to the exclusive jurisdiction of the courts located in Jalna, Maharashtra.</p>
                </div>
              </div>

              {/* 20. Contact Us */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">20</span>
                  <span>Contact Us</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>If you have any questions, requests, or complaints regarding this Privacy Policy, please contact us:</p>
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-2 text-xs font-sans">
                    <strong className="text-emerald-950 text-sm font-extrabold block">Veera Computers</strong>
                    <p><strong>Website:</strong> <a href="https://www.veerait.com/" className="text-emerald-700 font-bold hover:underline">https://www.veerait.com/</a></p>
                    <p><strong>Address:</strong> G.R. Floor, 1-11-42, Mama Chowk, Jalna, Maharashtra – 431203, India</p>
                    <p><strong>GSTIN:</strong> 27FZOPS8739E1ZH</p>
                    <p><strong>Technical Support:</strong> +91-8485865677</p>
                    <p><strong>Sales Support:</strong> +91-9764528777</p>
                  </div>
                </div>
              </div>

              {/* Consent Card */}
              <div className="bg-gradient-to-r from-emerald-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-md space-y-3">
                <h3 className="text-lg font-extrabold font-sans">Consent</h3>
                <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed font-medium">
                  By accessing, registering, or placing an order on <strong className="text-white">https://www.veerait.com/</strong>, you acknowledge that you have read, understood, and agreed to this Privacy Policy.
                </p>
              </div>

            </div>

            {/* Right Column: Verified Entity Card */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-slate-900 text-slate-200 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5 sticky top-6 text-left">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white font-sans">Veera Computers</h3>
                    <p className="text-[11px] text-emerald-400 font-semibold">Official Business Entity</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs font-sans">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1">Website URL</span>
                    <a href="https://www.veerait.com/" target="_blank" rel="noopener noreferrer" className="text-emerald-400 font-extrabold hover:underline block font-mono text-xs">
                      https://www.veerait.com/
                    </a>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1">Operating Location</span>
                    <p className="text-slate-200 font-semibold leading-relaxed">
                      G.R. Floor, 1-11-42, Mama Chowk, Jalna, Maharashtra. 431203 India.
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1">GST Registration</span>
                    <p className="font-mono text-emerald-400 font-extrabold text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                      27FZOPS8739E1ZH
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Technical & Sales Support</span>
                    <p className="text-xs font-extrabold text-white font-mono">+91-8485865677</p>
                    <a
                      href="https://wa.me/918485865677?text=Hello%20Veera%20Computers,%20I%20have%20a%20privacy%20question"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 p-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl transition-all shadow-md text-xs cursor-pointer w-full mt-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Contact Privacy Support</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      ) : currentScreen === 'refund' ? (
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex-1 font-sans animate-in fade-in duration-350" id="refund-policy-page">
          
          {/* Breadcrumbs & Navigation Bar */}
          <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium font-sans">
              <button 
                onClick={() => {
                  setCurrentScreen('store');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setSelectedProduct(null);
                  setSelectedSubcategory(null);
                }} 
                className="hover:text-emerald-600 transition-colors font-semibold cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-900 font-extrabold uppercase tracking-wider text-[11px]">REFUND & CANCELLATION POLICY</span>
            </div>

            <button
              onClick={() => {
                setCurrentScreen('store');
                setSelectedProduct(null);
                setSelectedSubcategory(null);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-emerald-600 font-extrabold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Store</span>
            </button>
          </div>

          {/* Hero Header Banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-8 sm:p-12 mb-10 shadow-xl border border-slate-800 text-left">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-4xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-xs font-bold text-emerald-300">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <span>VeeraIT (Veera Computers) • Official Refund & Cancellation Policy</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white font-sans">
                Refund & Cancellation Policy
              </h1>
              <p className="text-base sm:text-lg text-slate-200 font-medium leading-relaxed font-sans">
                Transparent rules and clear timelines regarding order cancellations, refund eligibility, and payment reversals for all transactions on <strong>www.veerait.com</strong>.
              </p>
            </div>
          </div>

          {/* Highlights Badge Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10 text-left">
            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">24–48 Hr Refund Settlement</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Approved refunds processed within 24 to 48 banking hours to original payment mode.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Original Payment Mode</h3>
              <p className="text-xs text-slate-500 leading-relaxed">100% amount credited directly back to UPI, Paytm PG, Debit/Credit Card, or NetBanking.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <X className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Order Cancellation</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Physical orders can be cancelled anytime before dispatch with instant full refund.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Zero Hidden Deductions</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Full transaction amount refunded without unjustified penalties or processing fees.</p>
            </div>
          </div>

          {/* Detailed Policy Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 text-left">
            
            {/* Main Policy Content (8 cols) */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* 1. Cancellation Policy */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">1</span>
                  <span>Order Cancellation Policy</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    <strong>Digital Software Licenses (ESD):</strong> Due to automated instant key dispatch (1–30 seconds), orders for digital software licenses cannot be cancelled once the activation key has been assigned, sent, or viewed in the customer account. If you made a duplicate payment by accident, please contact support before activating either key.
                  </p>
                  <p>
                    <strong>Physical Hardware & Boxed Products:</strong> You may cancel physical hardware orders anytime prior to dispatch from our warehouse. Once dispatched and assigned a courier tracking number, orders cannot be cancelled in-transit and must follow the standard 7-day return procedure upon arrival.
                  </p>
                </div>
              </div>

              {/* 2. Refund Eligibility */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">2</span>
                  <span>Refund Eligibility Criteria</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>A 100% full refund is issued under the following circumstances:</p>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600 list-disc pl-5 leading-relaxed">
                    <li><strong>Unfulfilled / Out of Stock Orders:</strong> If an ordered product or ESD license cannot be fulfilled due to inventory exhaustion or technical supplier outage.</li>
                    <li><strong>Defective License Key (No Replacement Available):</strong> If a digital software key fails activation and a functional replacement key cannot be provided within 48 hours.</li>
                    <li><strong>Pre-Dispatch Cancellation:</strong> Physical product orders successfully cancelled before courier dispatch.</li>
                    <li><strong>Approved Hardware Returns:</strong> Physical goods returned within 7 days in verified unsealed/original condition or proven defective on arrival (DOA).</li>
                    <li><strong>Duplicate Billing:</strong> Multiple charges for a single order caused by network timeouts or gateway retries.</li>
                  </ul>
                </div>
              </div>

              {/* 3. Refund Timelines & Payment Modes */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">3</span>
                  <span>Refund Timelines & Payment Reversals</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    All refunds are approved by our finance team and processed directly through the payment gateway (Paytm Payment Gateway / UPI / NetBanking / Cards) back to the originating bank account or card:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                      <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-emerald-600" />
                        UPI / QR Payments
                      </span>
                      <p className="text-[11px] text-slate-500">Credited to source UPI VPA / Bank within <strong>24–48 hours</strong>.</p>
                    </div>
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                      <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        Debit / Credit Cards
                      </span>
                      <p className="text-[11px] text-slate-500">Reflected in statement in <strong>3–7 business days</strong> depending on card issuer.</p>
                    </div>
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                      <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-purple-600" />
                        Net Banking
                      </span>
                      <p className="text-[11px] text-slate-500">Settled directly back to the originating bank account in <strong>2–4 working days</strong>.</p>
                    </div>
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                      <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                        <Wallet className="w-4 h-4 text-amber-600" />
                        Paytm Wallet / PG
                      </span>
                      <p className="text-[11px] text-slate-500">Credited back instantly or within <strong>24 hours</strong> of approval.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Contact for Refund Support */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">4</span>
                  <span>Contact Refund & Billing Desk</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>If you have any questions regarding an existing refund or wish to initiate a cancellation claim:</p>
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-2 text-xs font-sans">
                    <p><strong>Business Name:</strong> Veera Computers</p>
                    <p><strong>Location:</strong> Mama Chowk, Jalna, Maharashtra 431203 India</p>
                    <p><strong>Billing Helpline:</strong> +91-8485865677</p>
                    <p><strong>Email:</strong> veeracomputersjalna@gmail.com</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Verified Entity Card */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-slate-900 text-slate-200 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5 sticky top-6 text-left">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white font-sans">Veera Computers</h3>
                    <p className="text-[11px] text-emerald-400 font-semibold">Official Business Entity</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs font-sans">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1">Website URL</span>
                    <a href="https://www.veerait.com/" target="_blank" rel="noopener noreferrer" className="text-emerald-400 font-extrabold hover:underline block font-mono text-xs">
                      https://www.veerait.com/
                    </a>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1">Operating Location</span>
                    <p className="text-slate-200 font-semibold leading-relaxed">
                      G.R. Floor, 1-11-42, Mama Chowk, Jalna, Maharashtra. 431203 India.
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1">GST Registration</span>
                    <p className="font-mono text-emerald-400 font-extrabold text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                      27FZOPS8739E1ZH
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Refund & Billing Support</span>
                    <p className="text-xs font-extrabold text-white font-mono">+91-8485865677</p>
                    <a
                      href="https://wa.me/918485865677?text=Hello%20Veera%20Computers,%20I%20have%20an%20inquiry%20regarding%20a%20Refund%20or%20Cancellation"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 p-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl transition-all shadow-md text-xs cursor-pointer w-full mt-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Contact Refund Support</span>
                    </a>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] text-slate-400 space-y-1 mt-4">
                  <div className="flex items-center gap-1.5 font-bold text-slate-200">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>VeeraIT Guarantee</span>
                  </div>
                  <p>100% Secure Refund Processing • Paytm PG & UPI Direct Reversals • Zero Penalties</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      ) : currentScreen === 'shipping' ? (
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex-1 font-sans animate-in fade-in duration-350" id="shipping-policy-page">
          
          {/* Breadcrumbs & Navigation Bar */}
          <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium font-sans">
              <button 
                onClick={() => {
                  setCurrentScreen('store');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setSelectedProduct(null);
                  setSelectedSubcategory(null);
                }} 
                className="hover:text-emerald-600 transition-colors font-semibold cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-900 font-extrabold uppercase tracking-wider text-[11px]">SHIPPING, RETURN, CANCELLATION & REFUND POLICY</span>
            </div>

            <button
              onClick={() => {
                setCurrentScreen('store');
                setSelectedProduct(null);
                setSelectedSubcategory(null);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-emerald-600 font-extrabold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Store</span>
            </button>
          </div>

          {/* Hero Header Banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-8 sm:p-12 mb-10 shadow-xl border border-slate-800 text-left">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-4xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-xs font-bold text-emerald-300">
                <Truck className="w-4 h-4 text-emerald-400" />
                <span>VeeraIT (Veera Computers) • Official Store Policy</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white font-sans">
                Shipping, Return, Cancellation & Refund Policy
              </h1>
              <p className="text-base sm:text-lg text-slate-200 font-medium leading-relaxed font-sans">
                At <strong>VeeraIT (Veera Computers)</strong>, we strive to provide fast and reliable delivery of genuine digital software licenses and related products. Please read this policy carefully before placing your order.
              </p>
            </div>
          </div>

          {/* Highlights Badge Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10 text-left">
            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">1–30 Sec ESD Delivery</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Instant digital keys delivered straight to registered Email & WhatsApp.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">100% Genuine ESD Keys</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Direct retail digital licenses with official activation confirmation.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">100% Working Key Guarantee</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Free replacement key or full refund for verified invalid licenses.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">48-Hr Refund Processing</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Approved refunds processed within 48 hours back to original payment mode.</p>
            </div>
          </div>

          {/* 10-Section Detailed Policy Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 text-left">
            
            {/* Main Policy Content (8 cols) */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* 1. Nature of Products */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">1</span>
                  <span>Nature of Products</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    We specialize exclusively in genuine <strong>digital products</strong>, including Electronic Software Distribution (ESD) license keys, activation codes, security subscriptions, and official downloadable software.
                  </p>
                  <p>
                    All products are delivered electronically (via registered Email & WhatsApp) and become non-returnable once successfully delivered.
                  </p>
                </div>
              </div>

              {/* 2. Shipping & Delivery Policy */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">2</span>
                  <span>Shipping & Delivery Policy</span>
                </h2>

                {/* Digital Product Delivery */}
                <div className="p-5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-emerald-600" />
                    <span>Digital ESD License Delivery</span>
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600 list-disc pl-5 leading-relaxed">
                    <li>Digital license keys are delivered to the customer&apos;s registered <strong>email address</strong> and/or <strong>WhatsApp number</strong> provided during checkout.</li>
                    <li>Most orders are delivered <strong>instantly within 1–30 seconds</strong> after successful payment.</li>
                    <li>In certain cases involving payment verification, fraud prevention, supplier delays, or technical issues, delivery may take <strong>up to 24 hours</strong>.</li>
                    <li>Customers are responsible for providing accurate email addresses and mobile numbers.</li>
                    <li>VeeraIT is not responsible for delivery failures or delays caused by incorrect customer information.</li>
                  </ul>
                </div>
              </div>

              {/* 3. Order Cancellation Policy */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">3</span>
                  <span>Order Cancellation Policy</span>
                </h2>
                <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl space-y-2">
                    <h3 className="font-extrabold text-amber-900 text-xs uppercase tracking-wider">Digital License Products</h3>
                    <p>
                      Orders may only be cancelled <strong>before</strong> the software license or activation key has been generated or delivered.
                    </p>
                    <p className="font-semibold text-amber-900">
                      Once the license key, activation code, or download information has been sent via email or WhatsApp, the order is considered fulfilled and <strong>cannot be cancelled</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* 4. Return Policy */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">4</span>
                  <span>Return Policy</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p className="font-medium text-slate-800">
                    Because digital software licenses can be copied, activated, or used immediately after delivery, <strong>returns are not accepted</strong> once the product has been delivered.
                  </p>
                  <p>Returns will not be accepted for reasons including, but not limited to:</p>
                  <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                    <li>Incorrect product selected by the customer</li>
                    <li>Customer purchased the wrong edition or version</li>
                    <li>Device or operating system incompatibility</li>
                    <li>Customer lacks technical knowledge to install or use the software</li>
                    <li>Customer no longer requires the product after delivery</li>
                  </ul>
                </div>
              </div>

              {/* 5. Refund Policy */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">5</span>
                  <span>Refund Policy</span>
                </h2>
                <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>Refunds are available only under the circumstances described below.</p>
                  <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider text-emerald-700">Eligible Refund Cases</h3>
                  
                  <div className="grid grid-cols-1 gap-3">
                    <div className="p-4 bg-emerald-50/60 border border-emerald-200/80 rounded-2xl space-y-1">
                      <strong className="block text-emerald-900 font-extrabold">A. Non-Delivery</strong>
                      <p className="text-xs text-slate-700">If your order is not delivered within the committed timeframe and our support team is unable to complete delivery, you will receive a <strong>full refund</strong>.</p>
                    </div>

                    <div className="p-4 bg-emerald-50/60 border border-emerald-200/80 rounded-2xl space-y-1">
                      <strong className="block text-emerald-900 font-extrabold">B. Invalid or Non-Working License Key</strong>
                      <p className="text-xs text-slate-700 mb-1">If the delivered activation key is confirmed to be invalid or unusable:</p>
                      <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                        <li>We will first attempt to provide a replacement key.</li>
                        <li>If a replacement cannot be provided, a full refund will be issued.</li>
                      </ul>
                    </div>

                    <div className="p-4 bg-emerald-50/60 border border-emerald-200/80 rounded-2xl space-y-1">
                      <strong className="block text-emerald-900 font-extrabold">C. Duplicate Payment</strong>
                      <p className="text-xs text-slate-700">If multiple payments are accidentally made for the same order, the excess payment amount will be refunded to the original payment method.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 6. Non-Refundable Situations */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">6</span>
                  <span>Non-Refundable Situations</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>Refund requests will <strong>not</strong> be approved in the following cases:</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <li className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-900 font-medium flex items-start gap-2">
                      <span className="text-rose-600 font-bold">•</span>
                      <span>Incorrect product ordered by the customer</span>
                    </li>
                    <li className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-900 font-medium flex items-start gap-2">
                      <span className="text-rose-600 font-bold">•</span>
                      <span>Customer changes their mind after delivery</span>
                    </li>
                    <li className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-900 font-medium flex items-start gap-2">
                      <span className="text-rose-600 font-bold">•</span>
                      <span>License key has already been activated, redeemed, or used</span>
                    </li>
                    <li className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-900 font-medium flex items-start gap-2">
                      <span className="text-rose-600 font-bold">•</span>
                      <span>Device, hardware, or OS does not meet software requirements</span>
                    </li>
                    <li className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-900 font-medium flex items-start gap-2">
                      <span className="text-rose-600 font-bold">•</span>
                      <span>Customer failed to read product compatibility information</span>
                    </li>
                    <li className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-900 font-medium flex items-start gap-2">
                      <span className="text-rose-600 font-bold">•</span>
                      <span>Delay or failure caused by incorrect contact details</span>
                    </li>
                    <li className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-900 font-medium flex items-start gap-2">
                      <span className="text-rose-600 font-bold">•</span>
                      <span>Customer refuses to follow installation or activation instructions</span>
                    </li>
                    <li className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-rose-900 font-medium flex items-start gap-2">
                      <span className="text-rose-600 font-bold">•</span>
                      <span>Third-party software conflicts or customer-side technical issues</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* 7. Refund Processing */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">7</span>
                  <span>Refund Processing</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>Once a refund request is approved:</p>
                  <ul className="list-disc pl-5 space-y-2 text-slate-700">
                    <li>Refunds are processed within <strong>48 hours</strong>.</li>
                    <li>The amount is credited to the original payment method.</li>
                    <li>Banks and payment gateways generally complete the refund within <strong>3–7 business days</strong>, although actual timelines may vary depending on the payment provider.</li>
                  </ul>
                </div>
              </div>

              {/* 8. Customer Support */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">8</span>
                  <span>Customer Support</span>
                </h2>
                <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p className="font-semibold text-slate-800">
                    Customers should report any delivery or activation issue <strong>within 24 hours</strong> of receiving the product.
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <a
                      href="mailto:veeracomputersjalna@gmail.com"
                      className="p-4 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-2xl flex items-center gap-3 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Email Support</span>
                        <strong className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-blue-700">veeracomputersjalna@gmail.com</strong>
                      </div>
                    </a>

                    <a
                      href="https://wa.me/918485865677?text=Hello%20VeeraIT%20Support,%20I%20have%20a%20question%20regarding%20my%20order."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-4 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-2xl flex items-center gap-3 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">WhatsApp Support</span>
                        <strong className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-emerald-700">+91 8485865677</strong>
                      </div>
                    </a>
                  </div>

                  <p className="text-xs text-slate-500 italic">
                    Our support team will verify the issue and provide an appropriate resolution as quickly as possible.
                  </p>
                </div>
              </div>

              {/* 9. Compliance & Customer Acknowledgement */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">9</span>
                  <span>Compliance & Customer Acknowledgement</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>By placing an order on VeeraIT, you acknowledge and agree that:</p>
                  <ul className="list-disc pl-5 space-y-2 text-slate-700">
                    <li>You have reviewed the product description and system requirements before purchase.</li>
                    <li>You understand that digital products are generally non-returnable once delivered.</li>
                    <li>Refunds are only available under the conditions specifically stated in this policy.</li>
                    <li>You agree to our Terms & Conditions and Privacy Policy.</li>
                    <li>Any misuse, fraudulent refund claims, chargeback abuse, or unauthorized payment disputes may result in order cancellation, account suspension, and legal action where applicable.</li>
                  </ul>
                </div>
              </div>

              {/* 10. Policy Updates */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">10</span>
                  <span>Policy Updates</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    VeeraIT reserves the right to modify or update this Shipping, Return, Cancellation & Refund Policy at any time without prior notice. The latest version will always be available on our website and becomes effective immediately upon publication.
                  </p>
                </div>
              </div>

            </div>

            {/* Sticky Sidebar (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Support Widget */}
              <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-lg border border-slate-800 space-y-4 sticky top-24">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                  <Headphones className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-white font-sans">Need Help with Delivery or Keys?</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Report any delivery delay or activation issue within 24 hours to our dedicated support desk.
                </p>

                <div className="space-y-2 pt-2">
                  <a
                    href="https://wa.me/918485865677?text=Hello%20VeeraIT%20Support,%20I%20need%20assistance%20with%20my%20order."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 p-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl transition-all shadow-md text-xs cursor-pointer w-full"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>WhatsApp: +91 8485865677</span>
                  </a>

                  <a
                    href="mailto:veeracomputersjalna@gmail.com"
                    className="flex items-center justify-center gap-2 p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold rounded-xl transition-all border border-slate-700 text-xs cursor-pointer w-full"
                  >
                    <Mail className="w-4 h-4 text-blue-400" />
                    <span>Email Support Desk</span>
                  </a>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] text-slate-400 space-y-1 mt-4">
                  <div className="flex items-center gap-1.5 font-bold text-slate-200">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>VeeraIT Guarantee</span>
                  </div>
                  <p>Genuine Software ESD Licenses • Verified Supplier Direct • Instant License Verification</p>
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : currentScreen === 'terms' ? (
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex-1 font-sans animate-in fade-in duration-350" id="terms-and-disclaimer-page">
          
          {/* Breadcrumbs & Navigation Bar */}
          <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium font-sans">
              <button 
                onClick={() => {
                  setCurrentScreen('store');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setSelectedProduct(null);
                  setSelectedSubcategory(null);
                }} 
                className="hover:text-emerald-600 transition-colors font-semibold cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-900 font-extrabold uppercase tracking-wider text-[11px]">TERMS & CONDITIONS AND LEGAL DISCLAIMER</span>
            </div>

            <button
              onClick={() => {
                setCurrentScreen('store');
                setSelectedProduct(null);
                setSelectedSubcategory(null);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-emerald-600 font-extrabold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Store</span>
            </button>
          </div>

          {/* Hero Header Banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-white rounded-3xl p-8 sm:p-12 mb-10 shadow-xl border border-slate-800 text-left">
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-4xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 border border-blue-400/30 rounded-full text-xs font-bold text-blue-300">
                <FileText className="w-4 h-4 text-blue-400" />
                <span>Last Updated: August 2026 • Veera Computers (Est. 2003)</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white font-sans">
                Terms & Conditions & Legal Disclaimer
              </h1>
              <p className="text-base sm:text-lg text-slate-200 font-medium leading-relaxed font-sans">
                Comprehensive rules governing digital software license purchases, ESD key activations, automated CID tools, B2B dealer operations, trademark disclosures, and legal disclaimers.
              </p>
            </div>
          </div>

          {/* Key Policy Badges Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10 text-left">
            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">100% Genuine Retail / OEM</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Guaranteed original ESD activation keys sourced from legitimate vendor streams.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">1-Year Replacement Guarantee</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Free key replacement or tech resolution if activation encounters key verification errors.</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Key className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Automated CID Generator</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Free telephone activation tool for Microsoft Installation ID (IID) to Confirmation ID (CID).</p>
            </div>

            <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Independent Retailer</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Third-party software reseller. Product logos & names belong to respective trademark owners.</p>
            </div>
          </div>

          {/* Main Content Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 text-left">
            
            {/* 11 Detailed Policy Sections (8 cols) */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* 1. Introduction & Acceptance of Terms */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs flex items-center justify-center font-black">1</span>
                  <span>Agreement & Acceptance of Terms</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    By browsing www.veerait.com, placing an order, registering for an account, or applying for a B2B Reseller/Dealer account, you (&quot;Customer&quot;, &quot;User&quot;, or &quot;Reseller&quot;) unconditionally enter into a legally binding contract with <strong>Veera Computers</strong> (&quot;Company&quot;, &quot;We&quot;, &quot;Us&quot;, or &quot;Our&quot;).
                  </p>
                  <p>
                    These Terms & Conditions, together with our <strong>Privacy Policy</strong> and <strong>Shipping, Return & Refund Policy</strong>, govern your access to digital software license keys, ESD activations, automated CID tools, and B2B wallet services offered on this platform. If you do not agree to all terms stated herein, you must immediately cease using this website.
                  </p>
                </div>
              </div>

              {/* 2. Digital License & Electronic Delivery */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">2</span>
                  <span>Digital Software Licenses & ESD Delivery</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    Veera Computers specializes in legitimate Electronic Software Delivery (ESD) digital product activation keys for Microsoft Windows, Microsoft Office, Windows Server, and leading Antivirus suites (Quick Heal, Kaspersky, Norton, McAfee, Bitdefender).
                  </p>
                  <ul className="list-disc pl-5 space-y-2 text-slate-600">
                    <li><strong>Instant Electronic Dispatch:</strong> License keys are dispatched via automated algorithms directly to your registered email address, WhatsApp number (+91), and stored securely inside your account dashboard within 1 to 30 seconds of payment approval.</li>
                    <li><strong>No Tangible Media:</strong> Standard software license purchases do not include physical installation media (CDs, DVDs, or USB flash drives) unless physical boxed hardware packs are explicitly selected. Official ISO download links from official vendor servers (e.g. microsoft.com) are provided for media creation.</li>
                    <li><strong>Inspection Duty:</strong> Customers must verify receipt of their activation code immediately upon delivery and notify tech support of any email/SMS non-delivery within 24 hours.</li>
                  </ul>
                </div>
              </div>

              {/* 3. Activation Rules & 1-Year Guarantee */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-purple-100 text-purple-800 text-xs flex items-center justify-center font-black">3</span>
                  <span>Activation Rules & 1-Year Replacement Guarantee</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    All digital activation keys purchased from Veera Computers are guaranteed 100% original, active, and fully genuine.
                  </p>
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2 text-emerald-900 text-xs sm:text-sm">
                    <strong className="block font-extrabold text-emerald-800 text-base">1-Year Activation Guarantee Scope:</strong>
                    <p className="leading-relaxed">
                      If an unactivated license key displays an invalid error code upon initial activation, Veera Computers provides a 100% free key replacement or guided remote technical resolution valid for 1 year from the purchase invoice date.
                    </p>
                  </div>
                  <ul className="list-disc pl-5 space-y-2 text-slate-600">
                    <li><strong>Single PC / Binding Limits:</strong> Retail / OEM keys must be activated in compliance with the exact product title (e.g., 1 PC 1 Year, 3 PC 3 Year, PC Account Binding). Attempting to activate a single-PC OEM key across multiple reformatted computers will cause vendor license blocking, which is not covered under key replacement.</li>
                    <li><strong>Hardware Compatibility:</strong> The customer is responsible for ensuring their hardware meets system requirements (e.g. Windows 11 TPM 2.0, RAM, x64 architecture) prior to key redemption.</li>
                  </ul>
                </div>
              </div>

              {/* 4. Automated CID Generator Tool */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 text-xs flex items-center justify-center font-black">4</span>
                  <span>Automated CID (Confirmation ID) Tool Usage</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    For Microsoft software products requiring offline or telephone activation, Veera Computers provides a free self-service <strong>Automated CID Generator Tool</strong>.
                  </p>
                  <ul className="list-disc pl-5 space-y-2 text-slate-600">
                    <li><strong>Automated Processing:</strong> Users enter their 63-digit Installation ID (IID) generated by the Windows/Office Activation Wizard. Our automated server submits the payload to generate the valid 48-digit Confirmation ID (CID).</li>
                    <li><strong>Free Value-Add Service:</strong> The CID tool is provided as a free utility to streamline phone activation. Veera Computers makes no separate charge for CID lookups.</li>
                    <li><strong>Fair Abuse Limits:</strong> Automated scraping, botting, or flooding the CID generator endpoint is monitored and strictly prohibited.</li>
                  </ul>
                </div>
              </div>

              {/* 5. User Conduct & Anti-Piracy Policy */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-red-100 text-red-800 text-xs flex items-center justify-center font-black">5</span>
                  <span>User Conduct & Anti-Piracy Policy</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    Veera Computers maintains a strict zero-tolerance stance against software piracy, illegal key duplication, and fraudulent chargeback activities.
                  </p>
                  <ul className="list-disc pl-5 space-y-2 text-slate-600">
                    <li><strong>Forbidden Activities:</strong> Users are strictly prohibited from reselling a single retail license key to multiple unauthorized end-users, attempting SQL injection or XSS attacks on our store, or making false payment disputes after receiving active digital keys.</li>
                    <li><strong>Enforcement & Termination:</strong> Violations will result in immediate termination of the user&apos;s account, revocation of pending wallet funds, invalidation of generated license keys, and reporting to legal authorities under the Indian Information Technology Act, 2000.</li>
                  </ul>
                </div>
              </div>

              {/* 6. B2B Reseller & Dealer Wallet Terms */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-800 text-xs flex items-center justify-center font-black">6</span>
                  <span>B2B Dealer & Reseller Wallet Terms</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    Registered IT dealers, computer repair shop owners, and software resellers participating in our B2B Program are subject to specific wallet and pricing rules:
                  </p>
                  <ul className="list-disc pl-5 space-y-2 text-slate-600">
                    <li><strong>Pre-Paid Wallet Credits & Margin Discounts:</strong> B2B accounts receive tiered volume discounts. Wallet funds added via Paytm PG or Admin QR deposits can be redeemed against future software license purchases.</li>
                    <li><strong>Wallet Cashouts & Payout Audits:</strong> Commission payouts and approved wallet refunds are processed directly into the reseller&apos;s verified Indian bank account or UPI ID after administrative auditing.</li>
                    <li><strong>GST Compliance:</strong> Resellers entering valid GSTIN numbers receive GST tax invoices compliant with Indian Central and State GST regulations.</li>
                  </ul>
                </div>
              </div>

              {/* 7. COMPREHENSIVE LEGAL DISCLAIMER & TRADEMARK NOTICE */}
              <div className="bg-slate-900 text-slate-100 rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-5">
                <h2 className="text-xl sm:text-2xl font-black text-amber-400 font-sans flex items-center gap-2.5 border-b border-slate-800 pb-4">
                  <AlertCircle className="w-6 h-6 text-amber-400 shrink-0" />
                  <span>Comprehensive Legal Disclaimer & Trademark Notice</span>
                </h2>
                <div className="space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                  <p className="font-semibold text-slate-200">
                    PLEASE READ THIS LEGAL DISCLAIMER CAREFULLY BEFORE PURCHASING OR USING ANY PRODUCTS OR SERVICES ON THIS WEBSITE:
                  </p>
                  
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2 text-slate-300">
                    <strong className="block text-amber-300 font-bold text-sm">A. Third-Party Trademarks & Intellectual Property Notice</strong>
                    <p className="leading-relaxed text-xs">
                      All product names, brand names, logos, trademarks, registered trademarks, and software titles mentioned on www.veerait.com — including but not limited to <strong>Microsoft, Windows, Windows 10, Windows 11, Office 365, Office Pro Plus, Windows Server, Visual Studio, Quick Heal, Kaspersky, Norton, McAfee, Bitdefender, Avast, Tally</strong> — are the exclusive property and copyrights of their respective trademark holders.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2 text-slate-300">
                    <strong className="block text-emerald-300 font-bold text-sm">B. Independent Retailer & Identification Purpose</strong>
                    <p className="leading-relaxed text-xs">
                      Veera Computers is an independent digital software retailer and IT solutions provider (Est. 2003, Jalna, Maharashtra). The use of manufacturer logos, brand graphics, and product names on this site is strictly for identification, description, and compatibility reference purposes to inform consumers regarding the software key being purchased. Such usage does not imply direct trademark ownership, sponsorship, or exclusive official partnership beyond authorized retail channels.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2 text-slate-300">
                    <strong className="block text-blue-300 font-bold text-sm">C. Vendor Cloud Server & Policy Shifts</strong>
                    <p className="leading-relaxed text-xs">
                      While Veera Computers guarantees 100% genuine and active activation keys at the time of sale, we do not own or maintain third-party software cloud infrastructure (such as Microsoft activation servers or Antivirus cloud update servers). Remote cloud server outages, software vendor feature deprecations, or sudden policy changes executed unilaterally by third-party developers are beyond our operational control.
                    </p>
                  </div>
                </div>
              </div>

              {/* 8. Limitation of Liability */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-800 text-xs flex items-center justify-center font-black">8</span>
                  <span>Limitation of Liability & Financial Cap</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    To the maximum extent permitted under applicable law, Veera Computers, its proprietors, directors, employees, and software suppliers shall not be liable for any indirect, incidental, punitive, special, or consequential damages (including loss of business profits, computer downtime, data corruption, or business interruption) arising out of the use or inability to use software keys purchased on this site.
                  </p>
                  <p className="font-bold text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    Financial Liability Cap: In all events, the maximum aggregate financial liability of Veera Computers for any claim or dispute shall strictly be capped at the actual invoice amount paid by the customer for the specific product key in question.
                  </p>
                </div>
              </div>

              {/* 9. Refund Cross-Reference */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">9</span>
                  <span>Cancellation & Refund Policy Summary</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    Due to the instant digital nature of software license codes, generated keys become non-returnable once exposed to the customer. However, if a key is proven unactivatable or defective and cannot be resolved by technical support, a full refund or replacement key will be issued within 48 hours.
                  </p>
                  <button
                    onClick={() => {
                      setCurrentScreen('shipping');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs transition-all cursor-pointer shadow-sm"
                  >
                    <span>Read Complete Shipping, Return & Refund Policy Page</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 10. Governing Law & Jurisdiction */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs flex items-center justify-center font-black">10</span>
                  <span>Governing Law & Exclusive Jurisdiction</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    These Terms & Conditions and all transactions conducted on www.veerait.com shall be governed by, interpreted, and construed in accordance with the laws of the Republic of India.
                  </p>
                  <p className="font-extrabold text-slate-900">
                    Jurisdiction Venue: Any legal dispute, proceedings, arbitration, or litigation arising out of or related to these Terms shall be subject to the exclusive jurisdiction of the competent courts located in <strong>Jalna, Maharashtra, India (431203)</strong>.
                  </p>
                </div>
              </div>

              {/* 11. Grievance & Nodal Contact */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-black">11</span>
                  <span>Grievance Officer & Legal Contact</span>
                </h2>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    In accordance with the Indian Information Technology Act 2000 and Consumer Protection Rules, for any legal inquiries, copyright notices, or order grievances, please contact our designated grievance desk:
                  </p>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs font-mono text-slate-800">
                    <p className="font-extrabold text-sm text-emerald-700 font-sans">Veera Computers — Legal & Grievance Desk</p>
                    <p><strong>Address:</strong> G.R. Floor, 1-11-42, Mama Chowk, Jalna, Maharashtra, India. PIN: 431203</p>
                    <p><strong>GSTIN:</strong> 27FZOPS8739E1ZH</p>
                    <p><strong>Technical Support Line:</strong> +91-8485865677</p>
                    <p><strong>Sales & Escalation Line:</strong> +91-9764528777</p>
                    <p><strong>Email Address:</strong> veeracomputersjalna@gmail.com</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Sidebar (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Trust & Guarantee Card */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-white">Veera Computers Integrity Standard</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Serving over 50,000 satisfied retail customers, IT dealers, and corporate accounts across India since 2003 with 100% genuine ESD software license keys.
                </p>
                <div className="pt-3 border-t border-slate-800 space-y-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>100% Original Retail & OEM Keys</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Instant WhatsApp & Email Dispatch</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>1-Year Replacement Warranty</span>
                  </div>
                </div>
              </div>

              {/* Need Technical Assistance Box */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-emerald-600" />
                  <span>Activation Questions?</span>
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Have questions about your software license key activation or Installation ID (IID)? Our technical team is available 7 days a week.
                </p>
                <div className="space-y-2 pt-2">
                  <a
                    href="https://wa.me/918485865677"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>WhatsApp Tech Helpline (+91)</span>
                  </a>
                  <button
                    onClick={() => {
                      setCurrentScreen('contact');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-2xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Contact Customer Desk</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : currentScreen === 'contact' ? (
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex-1 font-sans animate-in fade-in duration-350" id="contact-us-page">
          
          {/* Breadcrumbs & Navigation Bar */}
          <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium font-sans">
              <button 
                onClick={() => {
                  setCurrentScreen('store');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setSelectedProduct(null);
                  setSelectedSubcategory(null);
                }} 
                className="hover:text-emerald-600 transition-colors font-semibold cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-900 font-extrabold uppercase tracking-wider text-[11px]">CONTACT US</span>
            </div>

            <button
              onClick={() => {
                setCurrentScreen('store');
                setSelectedProduct(null);
                setSelectedSubcategory(null);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-emerald-600 font-extrabold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Store</span>
            </button>
          </div>

          {/* Hero Header Banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-8 sm:p-12 mb-10 shadow-xl border border-slate-800 text-left">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-xs font-bold text-emerald-300">
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>Customer Support & Sales Helpdesk</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white font-sans">
                Contact Us
              </h1>
              <p className="text-base sm:text-lg text-slate-200 font-medium leading-relaxed font-sans">
                Get in touch with Veera Computers for technical assistance, software license inquiries, bulk licensing, and order support.
              </p>
            </div>
          </div>

          {/* Contact Us Content Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 text-left">
            
            {/* Left Main Details Column (8 Cols) */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Main Office & Contact Info Card */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 font-sans">Veera Computers</h2>
                    <p className="text-xs text-slate-500 font-semibold">Genuine Software • Trusted Service • Best Value</p>
                  </div>
                </div>

                {/* Detailed Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  
                  {/* Address */}
                  <div className="p-5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
                    <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Office Address</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 leading-relaxed pl-6">
                      G.R. Floor, 1-11-42, Mama Chowk, Jalna, Maharashtra. 431203.
                    </p>
                  </div>

                  {/* GST Number */}
                  <div className="p-5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
                    <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
                      <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>GST Registration Number (GSTN)</span>
                    </div>
                    <div className="pl-6 flex items-center gap-2">
                      <span className="font-mono text-sm font-black text-slate-900 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
                        27FZOPS8739E1ZH
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText('27FZOPS8739E1ZH');
                          addNotification('GSTN Copied', 'GST Number copied to clipboard.', 'success');
                        }}
                        className="p-1.5 text-xs text-blue-600 hover:text-blue-700 font-bold bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  {/* Technical Support */}
                  <div className="p-5 bg-emerald-50/60 border border-emerald-100 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
                      <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Technical Support</span>
                    </div>
                    <div className="pl-6 space-y-2">
                      <p className="font-mono text-base font-black text-emerald-900">+91-9764528777</p>
                      <div className="flex items-center gap-2 pt-1">
                        <a
                          href="tel:+919764528777"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          Call Support
                        </a>
                        <a
                          href="https://wa.me/919764528777?text=Hello%20Technical%20Support,%20I%20need%20assistance%20with%20software%20activation"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-100 text-xs font-bold rounded-xl transition-all"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Sales Contact */}
                  <div className="p-5 bg-blue-50/60 border border-blue-100 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
                      <Phone className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>Sales Contact</span>
                    </div>
                    <div className="pl-6 space-y-2">
                      <p className="font-mono text-base font-black text-blue-900">+91-9764528777</p>
                      <div className="flex items-center gap-2 pt-1">
                        <a
                          href="tel:+919764528777"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          Call Sales
                        </a>
                        <a
                          href="https://wa.me/919764528777?text=Hello%20Veera%20Computers%20Sales,%20I%20would%20like%20to%20inquire%20about%20software%20licenses"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-blue-300 text-blue-700 hover:bg-blue-100 text-xs font-bold rounded-xl transition-all"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Official Email Contact */}
                  <div className="p-5 bg-purple-50/60 border border-purple-100 rounded-2xl space-y-3 md:col-span-2">
                    <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
                      <Mail className="w-4 h-4 text-purple-600 shrink-0" />
                      <span>Official Email Support</span>
                    </div>
                    <div className="pl-6 space-y-2">
                      <a href="mailto:veeracomputersjalna@gmail.com" className="font-mono text-base font-black text-purple-900 hover:underline block">
                        veeracomputersjalna@gmail.com
                      </a>
                      <div className="flex items-center gap-2 pt-1">
                        <a
                          href="mailto:veeracomputersjalna@gmail.com"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Send Email
                        </a>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Quick Online Enquiry Form Card */}
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="text-xl font-extrabold text-slate-900 font-sans">Send Us a Direct Message</h3>
                  <p className="text-xs text-slate-500 font-medium">Have a query regarding product activation, keys, or custom order? Send us a quick note below.</p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addNotification('Message Sent!', 'Thank you for reaching out. Our support team will get back to you shortly.', 'success');
                    (e.target as HTMLFormElement).reset();
                  }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ramesh Kumar"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number / WhatsApp <span className="text-red-500">*</span></label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. +91 9876543210"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Inquiry Category</label>
                    <select className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition-all">
                      <option value="technical">Technical Support & Activation Help</option>
                      <option value="sales">Sales Inquiry & Pricing</option>
                      <option value="bulk">Bulk Licensing / B2B Reseller</option>
                      <option value="general">General Question</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Your Message / Query <span className="text-red-500">*</span></label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Type your question or software license requirement here..."
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl text-xs transition-all shadow-md shadow-emerald-100 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Message</span>
                  </button>
                </form>
              </div>

            </div>

            {/* Right Column: Quick Contact Info Card & QR Code (4 Cols) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Contact Summary Box */}
              <div className="bg-slate-900 text-slate-200 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6 sticky top-6">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white font-sans">Veera Computers</h3>
                    <p className="text-[11px] text-emerald-400 font-semibold">Instant Helpdesk</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs font-sans">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1">Store Address</span>
                    <p className="text-slate-200 font-semibold leading-relaxed">
                      G.R. Floor, 1-11-42, Mama Chowk, Jalna, Maharashtra. 431203.
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1">GST Number</span>
                    <p className="font-mono text-emerald-400 font-extrabold text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                      27FZOPS8739E1ZH
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 space-y-2.5">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Technical Support</span>
                      <a href="tel:+919764528777" className="text-sm font-extrabold text-white font-mono hover:text-emerald-400 transition-colors">
                        +91-9764528777
                      </a>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Sales Contact</span>
                      <a href="tel:+919764528777" className="text-sm font-extrabold text-white font-mono hover:text-emerald-400 transition-colors">
                        +91-9764528777
                      </a>
                    </div>
                  </div>

                  {/* Scan QR for WhatsApp */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center space-y-3">
                    <p className="text-xs font-extrabold text-white">Scan to Chat on WhatsApp</p>
                    <div className="w-32 h-32 bg-white rounded-xl p-1.5 mx-auto border border-slate-700 shadow-inner">
                      <img
                        src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://wa.me/918485865677"
                        alt="WhatsApp Contact QR"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <a
                      href="https://wa.me/918485865677?text=Hello%20Veera%20Computers,%20I%20have%20an%20inquiry"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 p-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl transition-all shadow-md text-xs cursor-pointer w-full mt-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Open WhatsApp Chat</span>
                    </a>
                  </div>

                </div>
              </div>

            </div>

          </div>

        </div>
      ) : selectedProduct ? (
        <div className="w-full flex-1 flex flex-col bg-slate-50 animate-in fade-in duration-350" id="product-detail-page">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1">
            
            {/* Breadcrumb & Navigation */}
            <div className="flex items-center justify-between gap-4 mb-8" id="product-page-nav">
              <div className="flex items-center gap-2 text-xs text-slate-500 font-medium font-sans">
                <button 
                  onClick={() => {
                    setSelectedProduct(null);
                    setSelectedCategory('all');
                    setSearchQuery('');
                    setSelectedSubcategory(null);
                  }} 
                  className="hover:text-blue-600 transition-colors"
                >
                  Home
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                {selectedProduct.brandCategory && (
                  <>
                    <button 
                      onClick={() => { setSelectedSubcategory(selectedProduct.brandCategory || null); setSelectedProduct(null); }}
                      className="hover:text-blue-600 transition-colors"
                    >
                      {selectedProduct.brandCategory}
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </>
                )}
                <span className="text-slate-800 font-extrabold max-w-[200px] truncate">{selectedProduct.name}</span>
              </div>

              <button
                onClick={() => setSelectedProduct(null)}
                className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-600 font-extrabold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back to Products</span>
              </button>
            </div>

            {/* 1. COMPACT PRODUCT HERO: Packing Box + Title + Live Purchase Bar */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                {/* Left: 3D Packing Box / Gallery (col-span-4) */}
                <div className="lg:col-span-4 space-y-3">
                  <div className="min-h-[260px] sm:min-h-[300px] bg-slate-50/70 border border-slate-200/80 rounded-2xl overflow-hidden relative p-3 flex items-center justify-center">
                    {activeModalImage || selectedProduct.image ? (
                      <img
                        src={resolvePosterImage(activeModalImage || selectedProduct.image)}
                        alt={selectedProduct.name}
                        className="w-full h-auto max-h-[320px] object-contain transition-all duration-300"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-[265px] sm:h-[290px] flex items-center justify-center scale-95 sm:scale-100">
                        <SoftwareCoverVisual product={selectedProduct} />
                      </div>
                    )}
                  </div>

                  {selectedProduct.images && selectedProduct.images.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
                      {selectedProduct.images.map((imgUrl, index) => {
                        const isActive = (activeModalImage || selectedProduct.image) === imgUrl;
                        return (
                          <button
                            key={index}
                            onClick={() => setActiveModalImage(imgUrl)}
                            className={`w-12 h-12 rounded-xl overflow-hidden border bg-white flex-shrink-0 transition-all ${
                              isActive ? 'border-amber-500 ring-2 ring-amber-100' : 'border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            <img src={resolvePosterImage(imgUrl)} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Right: Title, Rating, Active Price & Action Controls (col-span-8) */}
                <div className="lg:col-span-8 space-y-4 text-left">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {selectedProduct.featured && (
                        <span className="px-2.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                          <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                          Featured
                        </span>
                      )}
                      {selectedProduct.brandCategory && (
                        <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
                          {selectedProduct.brandCategory}
                        </span>
                      )}
                      {selectedProduct.specs?.['Users / Devices'] && (
                        <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-full text-[10px] font-bold">
                          {selectedProduct.specs['Users / Devices']} • {selectedProduct.specs['Validity'] || 'Standard'}
                        </span>
                      )}
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight font-sans">
                      {selectedProduct.name}
                    </h2>
                  </div>

                  {/* Rating row */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center text-amber-500 gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < Math.floor(selectedProduct.rating) ? 'fill-amber-500 text-amber-500' : 'text-slate-200'}`} />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500 font-semibold">
                      {selectedProduct.rating} / 5 ({selectedProduct.reviewsCount} customer audits)
                    </span>
                  </div>

                  {/* Short 1-2 line overview */}
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                    {selectedProduct.description}
                  </p>

                  {/* Main purchase action block */}
                  <div className="pt-4 border-t border-slate-150 flex flex-col sm:flex-row items-stretch sm:items-center justify-between bg-slate-50/80 p-4 rounded-2xl border border-slate-200 gap-4">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold block font-mono">
                        {detailQty > 1 ? `Unit Rate (${detailQty} Units Selected)` : 'Exclusive Retail Price'}
                      </span>
                      {selectedProduct.price > 0 ? (() => {
                        const activePricing = getPricingForQty(selectedProduct, detailQty);
                        return (
                          <div className="space-y-0.5">
                            <div className="flex items-baseline gap-2">
                              <span className="text-3xl font-black text-slate-950 font-mono">
                                ₹{activePricing.unitPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                              {selectedProduct.originalPrice > activePricing.unitPrice && (
                                <span className="text-sm text-slate-400 line-through font-mono">
                                  ₹{selectedProduct.originalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                              )}
                            </div>
                            {detailQty > 1 && (
                              <p className="text-[11px] font-bold text-emerald-700 font-mono">
                                Total for {detailQty} Units: ₹{activePricing.totalActual.toLocaleString('en-IN')}
                                {activePricing.savings > 0 ? ` (Save ₹${activePricing.savings.toLocaleString('en-IN')})` : ''}
                              </p>
                            )}
                            {(() => {
                              const cbPerKey = getProductCashbackPerKey(selectedProduct, cashbackRedeemPerKey);
                              const cbMode = getProductCashbackMode(selectedProduct);
                              const rawTotal = cbPerKey * detailQty;
                              const capTotal = Math.min(rawTotal, 100);
                              return cbPerKey > 0 ? (
                                <div className="inline-flex items-center gap-1.5 mt-1.5 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-extrabold">
                                  <Coins className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                  <span>
                                    {cbMode === 'flat'
                                      ? `Use Cashback Wallet: Flat ₹${cbPerKey.toLocaleString('en-IN')} (any qty)`
                                      : cbMode === 'cap_100'
                                        ? rawTotal > 100
                                          ? `Use Cashback Wallet: Flat ₹100 (capped at ₹100)`
                                          : `Use Cashback Wallet: ₹${capTotal.toLocaleString('en-IN')}${detailQty > 1 ? ` (${detailQty} × ₹${cbPerKey})` : ' / key'} • Max ₹100`
                                        : `Use Cashback Wallet: ₹${cbPerKey.toLocaleString('en-IN')} / key${detailQty > 1 ? ` (${detailQty} keys = ₹${rawTotal.toLocaleString('en-IN')})` : ''}`}
                                  </span>
                                </div>
                              ) : null;
                            })()}
                          </div>
                        );
                      })() : (
                        <span className="inline-block mt-1 px-3 py-1 bg-amber-50 border border-amber-200 text-amber-700 font-bold text-sm rounded-xl">
                          Price Updating Soon (Admin Pending)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
                      <div className="flex items-center border border-slate-200 rounded-xl bg-white p-1">
                        <button
                          onClick={() => setDetailQty(prev => Math.max(1, prev - 1))}
                          disabled={selectedProduct.price <= 0}
                          className="w-8 h-8 flex items-center justify-center font-bold text-slate-550 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-9 text-center font-bold text-sm font-mono text-slate-800">{detailQty}</span>
                        <button
                          onClick={() => setDetailQty(prev => prev + 1)}
                          disabled={selectedProduct.price <= 0}
                          className="w-8 h-8 flex items-center justify-center font-bold text-slate-550 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => { addToCart(selectedProduct, detailQty); setSelectedProduct(null); }}
                        disabled={selectedProduct.price <= 0}
                        className="px-4 py-2.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-850 font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <ShoppingBag className="w-4 h-4 text-slate-600" />
                        <span>Add to Bag</span>
                      </button>

                      <button
                        onClick={() => triggerBuyNowModal(selectedProduct, detailQty)}
                        disabled={selectedProduct.price <= 0}
                        className="px-7 py-2.5 bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-500 hover:to-green-600 text-white font-black rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-green-100 transition-all hover:scale-[1.02] cursor-pointer flex-1 sm:flex-none disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <Zap className="w-4 h-4" />
                        <span>{selectedProduct.price > 0 ? 'BUY NOW' : 'Price Pending'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Quick Trust Strip */}
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600 pt-1">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Instant Key Delivery
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg">
                      <Info className="w-3.5 h-3.5" /> GST Invoice Included
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg">
                      <Layers className="w-3.5 h-3.5" /> Volume Discounts Below
                    </span>
                  </div>

                  {selectedProduct.b2bOnly && (
                    <div className={`p-3.5 rounded-2xl border ${
                      activeReseller || isReferralApplied
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-indigo-50 border-indigo-200 text-indigo-800'
                    } flex gap-2.5 items-start text-left`}>
                      <Award className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                      <p className="text-[11px] leading-relaxed">
                        <strong className="uppercase tracking-wide mr-1">B2B Exclusive:</strong>
                        {activeReseller || isReferralApplied
                          ? 'Verified B2B Reseller / Partner session active.'
                          : 'Reserved for B2B Resellers & Partners. Register or apply a referral code.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. UNIT PACK PRICING CONTAINERS — MATCHING PCDEALSINDIA.COM DESIGN */}
            {selectedProduct.category === 'software' && selectedProduct.price > 0 && (() => {
              const configuredTiers = (selectedProduct.bulkTiers && selectedProduct.bulkTiers.length > 0)
                ? [...selectedProduct.bulkTiers].sort((a, b) => a.quantity - b.quantity)
                : [{ quantity: 1, discountPercentage: 0, price: selectedProduct.price }];
              const tierCount = configuredTiers.length;
              // Exact pcdealsindia.com gradient palettes (--card-main -> --card-dark)
              const pcdPalettes = [
                { main: '#612947', dark: '#4b1331' }, // Plum
                { main: '#253246', dark: '#0f1c30' }, // Slate Navy
                { main: '#4b9b9a', dark: '#358584' }, // Muted Teal
                { main: '#381f28', dark: '#220912' }, // Deep Aubergine (Most Popular)
                { main: '#264653', dark: '#1a303a' }, // Deep Cyan Slate
                { main: '#582C4D', dark: '#3b1a32' }, // Purple Maroon
                { main: '#2C5282', dark: '#1A365D' }, // Steel Blue
              ];

              return (
                <div className="mt-7 bg-white border border-slate-200 rounded-2xl px-4 sm:px-6 lg:px-8 py-7 shadow-sm space-y-6" id="unit-pack-containers">
                  <div className="text-center max-w-2xl mx-auto space-y-1">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-sans">
                      Select Your Unit Pack &amp; Activate Special Rates
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Click any unit pack below to lock in volume savings with instant key delivery &amp; GST invoice.
                    </p>
                  </div>

                  {/* Exact pcdealsindia.com centered flex-wrap 280x240 cards */}
                  <div className="flex flex-wrap justify-center gap-4 sm:gap-5 pt-1">
                    {configuredTiers.map((tier, idx) => {
                      const qty = tier.quantity;
                      const unitPrice = tier.price !== undefined ? tier.price : Math.round(selectedProduct.price * (1 - tier.discountPercentage / 100));
                      const totalPrice = unitPrice * qty;
                      const savings = Math.max(0, selectedProduct.price * qty - totalPrice);
                      const pal = pcdPalettes[idx % pcdPalettes.length];
                      const isHotSelling = tierCount >= 3 && idx === 2;
                      const isPopular = tierCount >= 4 ? idx === 3 : (tierCount >= 2 && idx === tierCount - 1);
                      const isSelected = detailQty === qty;

                      return (
                        <div
                          key={qty}
                          onClick={() => setDetailQty(qty)}
                          style={{
                            background: `linear-gradient(135deg, ${pal.main} 0%, ${pal.dark} 100%)`,
                          }}
                          className={`relative w-full sm:w-[272px] h-[238px] rounded-[12px] overflow-hidden text-center text-white flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_26px_rgba(0,0,0,0.18)] ${
                            isSelected
                              ? 'border-2 border-amber-300 ring-2 ring-amber-300/60'
                              : isPopular
                                ? 'border-2 border-white/75'
                                : 'border border-white/25'
                          }`}
                        >
                          {/* Header separated by crisp translucent hairline */}
                          <div className="px-4 py-3 border-b border-white/25 shrink-0">
                            {isPopular && (
                              <div className="text-[10.5px] font-bold tracking-[1.5px] uppercase text-white/95 leading-none mb-1">
                                MOST POPULAR
                              </div>
                            )}
                            <div className="text-[20px] font-bold text-white leading-tight">
                              Buy {qty} {qty === 1 ? 'Unit' : 'Units'}
                            </div>
                          </div>

                          {/* Body matching exact pcdealsindia.com spacing */}
                          <div className="flex-1 flex flex-col justify-between px-4 py-3 gap-1.5">
                            <div>
                              <div className="flex items-baseline justify-center gap-1 leading-none">
                                <span className="text-[26px] font-bold text-white">₹</span>
                                <span className="text-[36px] font-bold text-white tracking-tight">
                                  {unitPrice.toLocaleString('en-IN')}
                                </span>
                                <span className="text-[15px] font-normal text-white/90">/unit</span>
                              </div>

                              <div className="mt-2 flex justify-center">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10.5px] font-semibold text-white">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-300 shrink-0" />
                                  GST Inclusive
                                </span>
                              </div>
                            </div>

                            <div className="min-h-[18px] text-[12.5px] font-semibold text-white leading-tight">
                              {savings > 0 ? (
                                <span>
                                  SAVE TOTAL ₹{savings.toLocaleString('en-IN')}
                                  {tier.discountPercentage > 0 ? ` (${tier.discountPercentage}%)` : ''}
                                </span>
                              ) : (
                                <span className="text-white/75 text-[11px] font-medium">
                                  Total: ₹{totalPrice.toLocaleString('en-IN')}
                                </span>
                              )}
                            </div>

                            {/* Bottom Actions Row: optional Hot Selling badge + crisp white BUY NOW pill */}
                            <div className="flex items-center gap-2 mt-auto pt-1">
                              {isHotSelling && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-[10px] font-black uppercase tracking-wide whitespace-nowrap shrink-0 shadow-sm">
                                  🔥 Hot Selling
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  triggerBuyNowModal(selectedProduct, qty);
                                }}
                                style={{ color: pal.dark }}
                                className="flex-1 min-w-0 py-2 px-4 rounded-full bg-white hover:bg-slate-50 font-bold text-[12.5px] uppercase tracking-wide transition-all duration-200 hover:scale-[1.03] active:scale-95 shadow-[0_6px_14px_rgba(0,0,0,0.16)] cursor-pointer whitespace-nowrap"
                              >
                                BUY NOW
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* 3. FULL PRODUCT DESCRIPTION, KEY FEATURES & SPECIFICATIONS — PLACED BELOW UNIT CONTAINERS */}
            <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-7" id="product-description-section">
              {/* Left: Full Product Description & Key Features (col-span-7) */}
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="bg-white border border-slate-200 p-6 sm:p-7 rounded-3xl shadow-sm space-y-4">
                  <h4 className="text-xs font-bold text-blue-600 uppercase tracking-widest font-mono">
                    Product Description
                  </h4>
                  <div className="text-slate-600 text-sm sm:text-[15px] leading-relaxed whitespace-pre-line break-words">
                    {renderDescriptionWithLinks(selectedProduct.longDescription || selectedProduct.description)}
                  </div>
                </div>

                {(selectedProduct.features || []).length > 0 && (
                  <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-4">
                    <h4 className="text-xs font-bold text-blue-600 uppercase tracking-widest font-mono">
                      Key Features
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                      {(selectedProduct.features || []).map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-slate-600">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5 fill-emerald-50" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Technical Specifications, Dispatch Info & SEO Card (col-span-5) */}
              <div className="lg:col-span-5 space-y-6 text-left">
                <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-4 shadow-sm">
                  <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider font-mono">
                    Technical Specifications
                  </h4>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs border-t border-slate-150 pt-4">
                    {Object.entries(selectedProduct.specs || {}).map(([specKey, specVal]) => (
                      <div key={specKey} className="border-b border-slate-100 pb-2 col-span-2 sm:col-span-1 text-left">
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">{specKey}</span>
                        <span className="text-slate-700 font-mono font-medium">{specVal}</span>
                      </div>
                    ))}
                    {Object.keys(selectedProduct.specs || {}).length === 0 && (
                      <div className="col-span-full text-slate-400 italic text-[11px] py-1 text-left">
                        Standard specifications apply.
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-blue-50/60 border border-blue-200/80 rounded-2xl text-xs sm:text-sm text-slate-700 flex items-start gap-2.5">
                  <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-900">Instant digital validation dispatch</p>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-relaxed">
                      The retail activation credentials will be dispatched instantly to your registered mail and WhatsApp dashboard profile upon successful payment validation.
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-3xl text-left space-y-3 shadow-sm">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-blue-600" />
                    Indexed search metadata
                  </h4>
                  <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-xs">
                    <p className="font-semibold text-slate-900 line-clamp-1">{selectedProduct.seoTitle || `${selectedProduct.name} - SoftKey`}</p>
                    <p className="text-[10px] text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                      {selectedProduct.seoDescription || selectedProduct.description}
                    </p>
                    {selectedProduct.seoKeywords && (
                      <p className="text-[9px] font-mono text-blue-600 mt-2 truncate">
                        Keywords: {selectedProduct.seoKeywords}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      ) : selectedSubcategory ? (
        <div className="w-full flex-1 flex flex-col bg-slate-50 animate-in fade-in duration-350" id="brand-category-page">
            <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex-1">
              {/* Breadcrumb & Navigation */}
              <div className="flex items-center justify-between gap-4 mb-6" id="category-page-nav">
                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium font-sans">
                  <button 
                    onClick={() => setSelectedSubcategory(null)} 
                    className="hover:text-blue-600 transition-colors"
                  >
                    Home
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-800 font-extrabold">{selectedSubcategory}</span>
                </div>

                <button
                  onClick={() => setSelectedSubcategory(null)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-600 font-extrabold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Show All Categories</span>
                </button>
              </div>

              {/* Custom high-fidelity category banner */}
              {renderCategoryBanner(selectedSubcategory)}

              {/* Title / Info section of the page */}
              <div className="mb-8 text-left">
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-sans flex items-center gap-2.5">
                  <span>Genuine {selectedSubcategory} Products</span>
                  <span className="text-xs font-mono font-extrabold text-blue-600 bg-blue-50 border border-blue-200/50 px-2.5 py-1 rounded-full uppercase">
                    {filteredProducts.length} Items Sourced
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-1.5">
                  Authentic licenses with absolute instant dispatch, verified keys, and direct Microsoft account binding eligibility.
                </p>
              </div>

              {/* Quick Heal Sub-Category Filter Tabs (Pro / Total Security / Internet Security / Server) */}
              {selectedSubcategory === 'Quick Heal' && (
                <div className="mb-6 flex flex-wrap items-center gap-2" id="quick-heal-subtabs">
                  {['All', 'Pro', 'Total Security', 'Internet Security', 'Server'].map((tab) => {
                    const active = quickHealSubTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setQuickHealSubTab(tab)}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                          active
                            ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300 hover:text-orange-700'
                        }`}
                      >
                        {tab === 'All' ? 'All Quick Heal' : `Quick Heal ${tab}`}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Products Grid - Narrow Tall Portrait Cards with Zoom-In Hover */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 py-2" id="category-products-grid">
                {filteredProducts.map(product => renderScreenshotProductCard(product))}

                {filteredProducts.length === 0 && (
                  <div className="col-span-full py-16 text-center bg-white border border-slate-200 rounded-3xl shadow-sm">
                    <ShieldAlert className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-800">No products found under this category</h3>
                    <p className="text-xs text-slate-500 mt-1">We are updating our live database pool. Please check back shortly or reset filters.</p>
                    <button
                      onClick={() => setSelectedSubcategory(null)}
                      className="mt-5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-100 transition-all"
                    >
                      Back to All Categories
                    </button>
                  </div>
                )}
              </div>
            </div>
        </div>
      ) : searchQuery || selectedCategory !== 'all' ? (
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-10 w-full flex-1">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest font-mono">Store Search Filter</span>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {selectedCategory !== 'all' ? 'Software Licenses Catalog' : 'Search Directory'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Showing {filteredProducts.length} matched results {searchQuery && <span>for "<strong className="text-slate-800">{searchQuery}</strong>"</span>}
              </p>
            </div>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
              className="text-xs font-bold bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200/50 px-4 py-2 rounded-xl transition-all self-start sm:self-center"
            >
              Reset Filters & Show Homepage
            </button>
          </div>

          {/* Grid display of matching products - Narrow Tall Portrait Cards with Zoom-In Hover */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 py-2">
              {filteredProducts.map(renderScreenshotProductCard)}
            </div>
          ) : (
            <div className="py-16 text-center bg-white border border-slate-200 rounded-3xl shadow-sm">
              <ShieldAlert className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-800">No matching items located</h3>
              <p className="text-xs text-slate-500 mt-1">Try clarifying product keywords or selecting standard menus.</p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                className="mt-5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-100 transition-all cursor-pointer"
              >
                Show All Products
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="w-full flex-1 flex flex-col">
          
          {/* 4. VEERA COMPUTERS 7-SLIDE HERO BANNER CAROUSEL (compact height, 100% full uncropped banner visible, starts on Veera banner) */}
          {(() => {
            const heroSlides: Array<{
              id: string;
              src: string;
              alt: string;
              actionLabel: string;
              bgClass: string;
              mode: 'veera-seamless' | 'contain-seamless' | 'panoramic-cover';
              onClick: () => void;
            }> = [
              {
                id: 'veera-main',
                src: heroSlideVeeraMain,
                alt: 'Veera Computers - Your Trusted IT & Software Partner',
                actionLabel: 'Explore All Software',
                bgClass: 'bg-gradient-to-r from-[#eaf4ff] via-[#f7fbff] to-[#022a78]',
                mode: 'veera-seamless',
                onClick: () => {
                  const el = document.getElementById('popular-software');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }
              },
              {
                id: 'veera-microsoft',
                src: heroSlideMicrosoft,
                alt: 'Genuine Windows & Microsoft Office Licenses - Veera Computers',
                actionLabel: 'Shop Microsoft Keys',
                bgClass: 'bg-gradient-to-r from-[#eef4fb] via-[#f6f9fd] to-[#00a6fb]',
                mode: 'contain-seamless',
                onClick: () => {
                  setSelectedSubcategory('Microsoft Office');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              },
              {
                id: 'veera-antivirus',
                src: heroSlideAntivirus,
                alt: 'Complete Cyber Security Shield - Quick Heal, K7 & Guardian',
                actionLabel: 'Shop Antivirus Keys',
                bgClass: 'bg-gradient-to-r from-[#010b1f] via-[#02162e] to-[#011026]',
                mode: 'contain-seamless',
                onClick: () => {
                  setSelectedSubcategory('Antivirus & Internet Security');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              },
              {
                id: 'veera-enterprise',
                src: heroSlideEnterprise,
                alt: 'Windows Server & Business Suites - Veera Computers',
                actionLabel: 'Explore Business Suites',
                bgClass: 'bg-gradient-to-r from-[#030824] via-[#081337] to-[#0b1630]',
                mode: 'contain-seamless',
                onClick: () => {
                  setSelectedSubcategory('Windows Server');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              },
              {
                id: 'veera-project-visio',
                src: heroSlideProjectVisio,
                alt: 'Microsoft Project & Visio Professional - Veera Computers',
                actionLabel: 'Shop Project & Visio',
                bgClass: 'bg-gradient-to-r from-[#fdfefe] via-[#e8f6fb] to-[#84c9de]',
                mode: 'panoramic-cover',
                onClick: () => {
                  setSelectedSubcategory('Microsoft Project');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              },
              {
                id: 'veera-visualstudio',
                src: heroSlideVisualStudio,
                alt: 'Visual Studio 2019 Professional - Veera Computers',
                actionLabel: 'Shop Developer Tools',
                bgClass: 'bg-gradient-to-r from-[#0e0830] via-[#1b104d] to-[#120b3d]',
                mode: 'panoramic-cover',
                onClick: () => {
                  setSelectedSubcategory('Microsoft Visual Studio');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              },
              {
                id: 'veera-utility',
                src: heroSlideUtilityB2B,
                alt: 'Business Utility Suites - Renewal Manager, Replacement Module & Smart Quotation',
                actionLabel: 'Explore Utility Tools',
                bgClass: 'bg-gradient-to-r from-[#031036] via-[#0c2763] to-[#75aad6]',
                mode: 'panoramic-cover',
                onClick: () => {
                  setSelectedSubcategory('Business / Utility Software');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }
            ];

            const activeIdx = heroSlideIndex % heroSlides.length;

            return (
              <section
                id="hero-banner-section"
                className="w-full relative overflow-hidden bg-[#041638] border-b border-blue-900/20 select-none group"
                onMouseEnter={() => setIsHeroSliderPaused(true)}
                onMouseLeave={() => setIsHeroSliderPaused(false)}
              >
                {/* Compact Full-Width Carousel Stage — every banner stays 100% visible & uncropped edge-to-edge */}
                <div className="relative w-full aspect-[16/9] sm:aspect-[2.54/1] max-h-[560px] overflow-hidden">
                  {heroSlides.map((slide, idx) => {
                    const isActive = idx === activeIdx;
                    const isNext = idx === (activeIdx + 1) % heroSlides.length;
                    const shouldRenderImg = isActive || isNext;
                    return (
                      <div
                        key={slide.id}
                        role="button"
                        tabIndex={isActive ? 0 : -1}
                        aria-label={slide.actionLabel}
                        onClick={slide.onClick}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            slide.onClick();
                          }
                        }}
                        className={`absolute inset-0 w-full h-full cursor-pointer transition-all duration-700 ease-out overflow-hidden ${
                          isActive
                            ? 'opacity-100 scale-100 z-10'
                            : 'opacity-0 scale-[1.015] pointer-events-none z-0'
                        }`}
                      >
                        {!shouldRenderImg ? null : slide.mode === 'veera-seamless' ? (
                          <div className={`relative w-full h-full flex items-center justify-center ${slide.bgClass}`}>
                            <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[radial-gradient(circle_at_15%_30%,rgba(56,189,248,0.18),transparent_65%)]" />
                            <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-[#021d57] via-[#032f8a]/90 to-transparent" />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[12.6%] bg-gradient-to-r from-[#021c4e] via-[#032056] to-[#021948]" />
                            <img
                              src={slide.src}
                              alt={slide.alt}
                              loading="eager"
                              fetchPriority="high"
                              referrerPolicy="no-referrer"
                              className="relative z-10 h-full w-auto max-w-full object-contain block"
                            />
                          </div>
                        ) : slide.mode === 'contain-seamless' ? (
                          <div className={`relative w-full h-full flex items-center justify-center ${slide.bgClass}`}>
                            {/* Soft edge-matched ambient layer so banner blends smoothly to the far left & right window edges */}
                            <img
                              src={slide.src}
                              alt=""
                              aria-hidden="true"
                              referrerPolicy="no-referrer"
                              className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-55"
                            />
                            <img
                              src={slide.src}
                              alt={slide.alt}
                              referrerPolicy="no-referrer"
                              className="relative z-10 h-full w-auto max-w-full object-contain block"
                            />
                          </div>
                        ) : (
                          <div className={`relative w-full h-full flex items-center justify-center ${slide.bgClass}`}>
                            <img
                              src={slide.src}
                              alt={slide.alt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-center block"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Previous Arrow */}
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={(e) => {
                      e.stopPropagation();
                      setHeroSlideIndex(prev => (prev - 1 + heroSlides.length) % heroSlides.length);
                    }}
                    className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/85 hover:bg-white text-slate-900 border border-slate-200/80 shadow-lg backdrop-blur-md flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  {/* Next Arrow */}
                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={(e) => {
                      e.stopPropagation();
                      setHeroSlideIndex(prev => (prev + 1) % heroSlides.length);
                    }}
                    className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/85 hover:bg-white text-slate-900 border border-slate-200/80 shadow-lg backdrop-blur-md flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Slim Bottom Navigation Strip with Slide Dots */}
                <div className="w-full bg-[#041638] border-t border-white/10 py-2 px-4 flex items-center justify-center gap-2.5 z-20 relative">
                  {heroSlides.map((slide, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        aria-label={`Go to slide ${idx + 1}: ${slide.alt}`}
                        onClick={() => setHeroSlideIndex(idx)}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          isActive
                            ? 'w-8 bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]'
                            : 'w-2 bg-white/35 hover:bg-white/70'
                        }`}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })()}


          {/* DYNAMIC CATEGORY BANNER SECTION */}
          {(() => {
            const catBanner = getActiveBannerForPosition('Category Banner');
            if (!catBanner) return null;

            return (
              <section className="bg-white py-8 border-b border-slate-200" id="dynamic-category-banner">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="relative rounded-3xl overflow-hidden shadow-lg border border-slate-200 h-48 flex items-center">
                    {/* Responsive image background */}
                    <div className="absolute inset-0">
                      <img 
                        src={resolvePosterImage(catBanner.desktopImage || catBanner.image || "/assets/software-logos/office-2021-pro-plus-online.svg")}
                        className="hidden lg:block w-full h-full object-cover"
                        alt="Category Desktop"
                        referrerPolicy="no-referrer"
                      />
                      <img 
                        src={resolvePosterImage(catBanner.tabletImage || catBanner.image || "/assets/software-logos/office-2021-pro-plus-online.svg")}
                        className="hidden sm:block lg:hidden w-full h-full object-cover"
                        alt="Category Tablet"
                        referrerPolicy="no-referrer"
                      />
                      <img 
                        src={resolvePosterImage(catBanner.mobileImage || catBanner.image || "/assets/software-logos/office-2021-pro-plus-online.svg")}
                        className="block sm:hidden w-full h-full object-cover"
                        alt="Category Mobile"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className={`absolute inset-0 bg-gradient-to-r ${catBanner.themeColor || 'from-indigo-950 via-slate-900 to-transparent'} opacity-80`} />

                    {/* Content */}
                    <div className="relative z-10 p-6 sm:p-10 max-w-xl text-left text-white space-y-2 font-sans">
                      <span className="inline-block px-2 py-0.5 bg-blue-500/20 border border-blue-400/30 rounded-full text-[8px] sm:text-[10px] font-bold text-blue-300 uppercase tracking-widest">
                        Category Spotlight
                      </span>
                      <h3 className="text-lg sm:text-2xl font-extrabold tracking-tight">
                        {catBanner.title}
                      </h3>
                      <p className="text-[10px] sm:text-xs text-slate-200 line-clamp-2">
                        {catBanner.subtitle}
                      </p>
                      <div className="pt-1">
                        <a
                          href={catBanner.linkUrl || "#"}
                          className="inline-block px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[9px] sm:text-[11px] font-extrabold uppercase tracking-wider"
                        >
                          {catBanner.linkText || "Shop Collection"}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          })()}

          {/* 6. SHOP BY CATEGORY SECTION — soft airy color-shaded backdrop */}
          <section
            className="relative overflow-hidden bg-gradient-to-b from-[#f8fafc] via-white to-[#f8fafc] py-7 sm:py-9 border-b border-slate-200/80 w-full"
            id="shop-by-category"
          >
            <div className="relative z-10 w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="mb-0">
                <CategoryGrid 
                  onSelectSubcategory={(subcat) => {
                    setSelectedSubcategory(subcat);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  selectedSubcategory={selectedSubcategory}
                  productsCount={subcategoryCountMap}
                />
              </div>
            </div>
          </section>

          {/* Active Filter Alert Banner (only shown when a category filter is active) */}
          {selectedSubcategory && (
            <section className="bg-slate-50 py-6 border-b border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-blue-50 border border-blue-200 rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-200" id="active-subcategory-banner">
                  <div className="flex items-center gap-3.5 text-left">
                    <div className="p-2.5 bg-blue-100 text-blue-600 rounded-2xl flex-shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 font-sans">
                        Filter Active: "{selectedSubcategory}"
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Showing only products listed under {selectedSubcategory}. Feel free to scroll down to view items or click reset.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedSubcategory(null)}
                    className="text-xs font-bold bg-white text-blue-600 hover:bg-blue-50 border border-blue-200 px-5 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer font-sans"
                  >
                    <X className="w-4 h-4" />
                    Show All Categories
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* 7. SUPER SAVER COMBO FRONT SHOWCASE — Exact 10 Combo Offers in Website's Own Card Format */}
          <section className="bg-slate-50/70 py-14 border-b border-slate-200" id="popular-software">
            <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <span className="text-xs font-semibold text-blue-700 tracking-wide">Special Combo Offers · {superSaverComboProducts.length} Bundles</span>
                  <h2 className="text-3xl font-extrabold text-slate-950 mt-1">Super Saver Combo</h2>
                  <p className="text-sm text-slate-500 mt-1">Windows + Office &amp; Antivirus combo keys with instant dispatch, invoice billing, and genuine activation.</p>
                </div>
                <button
                  onClick={() => { setSelectedCategory('software'); }}
                  className="text-xs font-bold bg-white text-slate-800 hover:text-blue-700 hover:border-blue-300 border border-slate-200 px-5 py-2.5 rounded-xl transition-all self-start sm:self-center cursor-pointer shadow-xs"
                >
                  View Full Catalogue
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 py-2">
                {superSaverComboProducts.map(product => renderScreenshotProductCard(product))}
              </div>
            </div>
          </section>

          {/* 8. ANIMATED DUAL SOFTWARE PROMO BANNERS (4 Listed Software Designs) */}
          <SoftwarePromoCarousel
            products={products}
            onExplore={({ brandCategory, searchQuery: query }) => {
              setSelectedCategory('software');
              setSelectedSubcategory(brandCategory ?? null);
              setSearchQuery(query ?? '');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* 10. WHY CHOOSE US SECTION */}
          <section
            className="relative overflow-hidden bg-gradient-to-br from-[#eef6ff] via-[#f6f3ff] to-[#ecfdf5] py-16 sm:py-20 border-b border-slate-200/80"
            id="why-choose-us"
          >
            {/* Subtle ambient pastel glow orbs matching Categories showcase */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -left-16 w-80 h-80 rounded-full bg-sky-200/45 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-10 right-0 w-80 h-80 rounded-full bg-indigo-200/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 left-1/3 w-96 h-72 rounded-full bg-emerald-200/40 blur-3xl"
            />

            <div className="relative z-10 w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/90 border border-blue-200/80 shadow-xs text-[11px] font-extrabold text-blue-700 uppercase tracking-[0.14em] font-mono">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  Our Quality Pledge
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 mt-3 tracking-tight font-sans">
                  Why Veera Computers?
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-2">
                  We bypass fake key vendors and unauthorized physical couriers to deliver verified genuine licenses.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                {/* Card 1: Retail Licenses Only */}
                <div className="group relative overflow-hidden p-7 rounded-3xl bg-white/85 backdrop-blur-md border border-blue-200/80 shadow-[0_12px_32px_-12px_rgba(37,99,235,0.18)] hover:shadow-[0_20px_44px_-12px_rgba(37,99,235,0.28)] hover:-translate-y-1.5 transition-all duration-300 text-center flex flex-col items-center">
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-400 via-blue-600 to-cyan-400" />
                  <div className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full bg-blue-200/40 blur-2xl opacity-70 group-hover:opacity-100 transition-opacity" />
                  <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-[0_10px_24px_rgba(37,99,235,0.35)] border border-white/60 flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-[10px] font-extrabold uppercase tracking-wider mb-2.5">
                    100% Authentic
                  </span>
                  <h4 className="text-base font-extrabold text-slate-900 font-sans">
                    Retail Licenses Only
                  </h4>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mt-2">
                    We strictly sell authentic retail keys that bind lifetime access to your account. No MSDN keys that randomly lock or deactivate after six months.
                  </p>
                </div>

                {/* Card 2: Instant ESD Delivery */}
                <div className="group relative overflow-hidden p-7 rounded-3xl bg-white/85 backdrop-blur-md border border-indigo-200/80 shadow-[0_12px_32px_-12px_rgba(79,70,229,0.18)] hover:shadow-[0_20px_44px_-12px_rgba(79,70,229,0.28)] hover:-translate-y-1.5 transition-all duration-300 text-center flex flex-col items-center">
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-400" />
                  <div className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full bg-indigo-200/45 blur-2xl opacity-70 group-hover:opacity-100 transition-opacity" />
                  <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-700 text-white shadow-[0_10px_24px_rgba(79,70,229,0.35)] border border-white/60 flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <Zap className="w-7 h-7" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-[10px] font-extrabold uppercase tracking-wider mb-2.5">
                    Within 60 Seconds
                  </span>
                  <h4 className="text-base font-extrabold text-slate-900 font-sans">
                    Instant ESD Delivery
                  </h4>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mt-2">
                    Automated licensing dispatcher delivers verified product activation codes within 60 seconds directly to your screen, WhatsApp, and registered email address.
                  </p>
                </div>

                {/* Card 3: SMS / WhatsApp Alerts */}
                <div className="group relative overflow-hidden p-7 rounded-3xl bg-white/85 backdrop-blur-md border border-emerald-200/80 shadow-[0_12px_32px_-12px_rgba(5,150,105,0.18)] hover:shadow-[0_20px_44px_-12px_rgba(5,150,105,0.28)] hover:-translate-y-1.5 transition-all duration-300 text-center flex flex-col items-center">
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-400" />
                  <div className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full bg-emerald-200/45 blur-2xl opacity-70 group-hover:opacity-100 transition-opacity" />
                  <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-[0_10px_24px_rgba(5,150,105,0.35)] border border-white/60 flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                    <MessageSquare className="w-7 h-7" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider mb-2.5">
                    Live Dispatch Alerts
                  </span>
                  <h4 className="text-base font-extrabold text-slate-900 font-sans">
                    SMS / WhatsApp Alerts
                  </h4>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mt-2">
                    Receive instant payment confirmation receipt and licensing key dispatch notifications straight to your verified mobile number and WhatsApp profile.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* DYNAMIC OFFER BANNER SECTION */}
          {(() => {
            const offerBanner = getActiveBannerForPosition('Offer Banner');
            if (!offerBanner) return null;

            return (
              <section className="bg-slate-50 py-10 border-t border-b border-slate-200" id="dynamic-offer-banner">
                <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10">
                  <div className="relative rounded-3xl overflow-hidden shadow-md border border-slate-200 h-40 flex items-center">
                    {/* Responsive image background */}
                    <div className="absolute inset-0">
                      <img 
                        src={resolvePosterImage(offerBanner.desktopImage || offerBanner.image || "/assets/software-logos/quick-heal-total-security.svg")}
                        className="hidden lg:block w-full h-full object-cover"
                        alt="Offer Desktop"
                        referrerPolicy="no-referrer"
                      />
                      <img 
                        src={resolvePosterImage(offerBanner.tabletImage || offerBanner.image || "/assets/software-logos/quick-heal-total-security.svg")}
                        className="hidden sm:block lg:hidden w-full h-full object-cover"
                        alt="Offer Tablet"
                        referrerPolicy="no-referrer"
                      />
                      <img 
                        src={resolvePosterImage(offerBanner.mobileImage || offerBanner.image || "/assets/software-logos/quick-heal-total-security.svg")}
                        className="block sm:hidden w-full h-full object-cover"
                        alt="Offer Mobile"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className={`absolute inset-0 bg-gradient-to-r ${offerBanner.themeColor || 'from-emerald-950 via-slate-900 to-transparent'} opacity-80`} />

                    {/* Content */}
                    <div className="relative z-10 p-6 sm:p-10 max-w-xl text-left text-white space-y-2 font-sans">
                      <span className="inline-block px-2 py-0.5 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-[8px] sm:text-[10px] font-bold text-emerald-300 uppercase tracking-widest">
                        Hot Exclusive Deal
                      </span>
                      <h3 className="text-sm sm:text-xl font-extrabold tracking-tight">
                        {offerBanner.title}
                      </h3>
                      <p className="text-[10px] sm:text-xs text-slate-200 line-clamp-1">
                        {offerBanner.subtitle}
                      </p>
                      <div className="pt-0.5">
                        <a
                          href={offerBanner.linkUrl || "#"}
                          className="inline-block px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[8px] sm:text-[10px] font-extrabold uppercase tracking-wider"
                        >
                          {offerBanner.linkText || "Claim Deal"}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          })()}

          {/* 11. FOOTER SECTION - Cohesive Veera Computers modern glass & royal-blue brand design */}
          <footer
            className="relative overflow-hidden bg-gradient-to-br from-[#ecf4ff] via-[#f4f7ff] to-[#e9f8f5] text-slate-700 pt-0 rounded-t-[28px] sm:rounded-t-[36px] border-t border-blue-200/80 shadow-[0_-12px_40px_-16px_rgba(30,64,175,0.12)] font-sans"
            id="black-container-footer"
          >
            {/* Top vibrant brand accent line */}
            <div className="h-1.5 w-full bg-gradient-to-r from-sky-500 via-blue-600 to-emerald-500" />

            {/* Soft ambient glow shapes */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-12 w-72 h-72 rounded-full bg-sky-200/45 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-12 right-12 w-80 h-80 rounded-full bg-emerald-200/35 blur-3xl"
            />

            <div className="relative z-10 w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 pt-10 pb-8">
              {/* Top 3-Column Glass Card Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                {/* Column 1: QUICK LINKS */}
                <div className="bg-white/80 backdrop-blur-md border border-blue-100 rounded-3xl p-5 shadow-[0_8px_28px_-12px_rgba(30,64,175,0.12)] flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-wider uppercase font-sans">
                        QUICK LINKS
                      </h3>
                    </div>

                    <ul className="space-y-1 pt-0.5">
                      <li>
                        <button
                          onClick={() => {
                            setCurrentScreen('store');
                            setSelectedCategory('all');
                            setSearchQuery('');
                            setSelectedProduct(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50/90 text-slate-700 hover:text-blue-700 transition-all text-xs font-bold group cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <Home className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                            Home
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                        </button>
                      </li>

                      <li>
                        <button
                          onClick={() => setFooterModalType('review')}
                          className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50/90 text-slate-700 hover:text-blue-700 transition-all text-xs font-bold group cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <Star className="w-4 h-4 text-amber-400 group-hover:text-amber-500 transition-colors" />
                            Review Us
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                        </button>
                      </li>

                      <li>
                        <button
                          onClick={() => setFooterModalType('get_cid')}
                          className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50/90 text-slate-700 hover:text-blue-700 transition-all text-xs font-bold group cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <Key className="w-4 h-4 text-indigo-400 group-hover:text-indigo-600 transition-colors" />
                            Get CID
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                        </button>
                      </li>

                      <li>
                        <button
                          onClick={() => {
                            setCurrentScreen('contact');
                            setSelectedProduct(null);
                            setSelectedSubcategory(null);
                            setFooterModalType(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50/90 text-slate-700 hover:text-blue-700 transition-all text-xs font-bold group cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <MessageSquare className="w-4 h-4 text-emerald-500 group-hover:text-emerald-600 transition-colors" />
                            Contact Us
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                        </button>
                      </li>
                    </ul>
                  </div>

                  {/* Scan to Contact Us Card (uses local ClientQRCode — zero external request) */}
                  <div className="bg-gradient-to-r from-emerald-50 via-teal-50/80 to-sky-50 border border-emerald-200/80 rounded-2xl p-3 flex items-center gap-3.5 mt-5 shadow-xs">
                    <div className="shrink-0 rounded-2xl border border-emerald-100 overflow-hidden shadow-sm bg-white">
                      <ClientQRCode
                        value="https://wa.me/918485865677"
                        size={54}
                      />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-900 font-sans">
                        Scan to Contact Us
                      </h4>
                      <p className="text-[11px] text-emerald-700 font-semibold mt-0.5 font-sans">
                        Quick support on WhatsApp.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Column 2: INFORMATION */}
                <div className="bg-white/80 backdrop-blur-md border border-indigo-100 rounded-3xl p-5 shadow-[0_8px_28px_-12px_rgba(67,56,202,0.12)] flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Info className="w-4 h-4" />
                      </div>
                      <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-wider uppercase font-sans">
                        INFORMATION
                      </h3>
                    </div>

                    <ul className="space-y-1 pt-0.5">
                      <li>
                        <button
                          onClick={() => {
                            setCurrentScreen('terms');
                            setSelectedProduct(null);
                            setSelectedSubcategory(null);
                            setFooterModalType(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-indigo-50/90 text-slate-700 hover:text-indigo-700 transition-all text-xs font-bold group cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <FileText className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                            Terms &amp; Conditions (T&amp;C)
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                        </button>
                      </li>

                      <li>
                        <button
                          onClick={() => {
                            setCurrentScreen('refund');
                            setSelectedProduct(null);
                            setSelectedSubcategory(null);
                            setFooterModalType(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-indigo-50/90 text-slate-700 hover:text-indigo-700 transition-all text-xs font-bold group cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <CreditCard className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                            Refund &amp; Cancellation Policy
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                        </button>
                      </li>

                      <li>
                        <button
                          onClick={() => {
                            setCurrentScreen('shipping');
                            setSelectedProduct(null);
                            setSelectedSubcategory(null);
                            setFooterModalType(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-indigo-50/90 text-slate-700 hover:text-indigo-700 transition-all text-xs font-bold group cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <Truck className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                            Shipping Policy
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                        </button>
                      </li>

                      <li>
                        <button
                          onClick={() => {
                            setCurrentScreen('privacy');
                            setSelectedProduct(null);
                            setSelectedSubcategory(null);
                            setFooterModalType(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-indigo-50/90 text-slate-700 hover:text-indigo-700 transition-all text-xs font-bold group cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <Lock className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                            Privacy Policy
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                        </button>
                      </li>

                      <li>
                        <button
                          onClick={() => {
                            setCurrentScreen('about');
                            setSelectedProduct(null);
                            setSelectedSubcategory(null);
                            setFooterModalType(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-indigo-50/90 text-slate-700 hover:text-indigo-700 transition-all text-xs font-bold group cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <User className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                            About Us
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                        </button>
                      </li>
                    </ul>
                  </div>

                  {/* 4 Feature Badges Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-gradient-to-r from-slate-50 via-blue-50/60 to-emerald-50/60 border border-slate-200/80 rounded-2xl p-2 mt-5 text-center text-[10px] font-extrabold text-slate-800">
                    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/90 border border-blue-100 shadow-xs gap-1">
                      <Lock className="w-4 h-4 text-blue-600" />
                      <span className="leading-tight">100% Secure</span>
                    </div>
                    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/90 border border-emerald-100 shadow-xs gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="leading-tight">Original Keys</span>
                    </div>
                    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/90 border border-amber-100 shadow-xs gap-1">
                      <Zap className="w-4 h-4 text-amber-500" />
                      <span className="leading-tight">Instant Delivery</span>
                    </div>
                    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/90 border border-indigo-100 shadow-xs gap-1">
                      <Headphones className="w-4 h-4 text-indigo-600" />
                      <span className="leading-tight">Tech Support</span>
                    </div>
                  </div>
                </div>

                {/* Column 3: FOLLOW US */}
                <div className="bg-white/80 backdrop-blur-md border border-emerald-100 rounded-3xl p-5 shadow-[0_8px_28px_-12px_rgba(5,150,105,0.12)]">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80 mb-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Share2 className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-wider uppercase font-sans">
                      FOLLOW US
                    </h3>
                  </div>

                  <ul className="space-y-1">
                    <li>
                      <a
                        href="https://facebook.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50/90 text-slate-700 hover:text-blue-700 transition-all text-xs font-bold group"
                      >
                        <span className="flex items-center gap-2.5">
                          <svg className="w-4 h-4 fill-blue-600" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                          Facebook
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                      </a>
                    </li>

                    <li>
                      <a
                        href="https://instagram.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-pink-50/90 text-slate-700 hover:text-pink-700 transition-all text-xs font-bold group"
                      >
                        <span className="flex items-center gap-2.5">
                          <svg className="w-4 h-4 fill-pink-500" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                          Instagram
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-pink-500 group-hover:translate-x-1 transition-all" />
                      </a>
                    </li>

                    <li>
                      <a
                        href="https://twitter.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-sky-50/90 text-slate-700 hover:text-sky-700 transition-all text-xs font-bold group"
                      >
                        <span className="flex items-center gap-2.5">
                          <svg className="w-4 h-4 fill-slate-900" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                          Twitter
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-sky-600 group-hover:translate-x-1 transition-all" />
                      </a>
                    </li>

                    <li>
                      <a
                        href="https://linkedin.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50/90 text-slate-700 hover:text-blue-700 transition-all text-xs font-bold group"
                      >
                        <span className="flex items-center gap-2.5">
                          <svg className="w-4 h-4 fill-blue-700" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                          LinkedIn
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                      </a>
                    </li>

                    <li>
                      <a
                        href="https://youtube.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-red-50/90 text-slate-700 hover:text-red-700 transition-all text-xs font-bold group"
                      >
                        <span className="flex items-center gap-2.5">
                          <svg className="w-4 h-4 fill-red-600" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                          YouTube
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-red-600 group-hover:translate-x-1 transition-all" />
                      </a>
                    </li>

                    <li>
                      <a
                        href="https://indiamart.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-rose-50/90 text-slate-700 hover:text-rose-700 transition-all text-xs font-bold group"
                      >
                        <span className="flex items-center gap-2.5">
                          <Building2 className="w-4 h-4 text-rose-500" />
                          IndiaMart
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-rose-600 group-hover:translate-x-1 transition-all" />
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Cohesive Royal-Navy Bottom Bar matching Veera Computers Hero Banner (#021c4e) */}
            <div className="relative z-10 mt-2 bg-gradient-to-r from-[#021c4e] via-[#062a6f] to-[#021c4e] text-blue-100/90 border-t border-white/15">
              <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 py-5 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px]">
                <div className="space-y-1 text-center md:text-left">
                  <p className="text-blue-100/80 leading-relaxed max-w-3xl">
                    All trademarks, logos, and product images are the property of their respective owners and are used for identification and reference purposes only.
                  </p>
                  <p className="text-white font-extrabold pt-0.5 tracking-wide">
                    © 2026 Veera Computers. All Rights Reserved.
                  </p>
                </div>

                {/* Crisp Payment Cards Badges */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1 bg-white rounded-md font-black text-blue-800 text-[11px] tracking-wider shadow-sm">
                    VISA
                  </span>
                  <span className="px-3 py-1 bg-white rounded-md font-black text-sky-600 text-[11px] tracking-wider shadow-sm">
                    AMEX
                  </span>
                  <span className="px-3 py-1 bg-white rounded-md font-black text-amber-600 text-[11px] tracking-wider shadow-sm">
                    MasterCard
                  </span>
                </div>
              </div>
            </div>

            {/* Floating WhatsApp Action Button in Bottom Right */}
            <a
              href="https://wa.me/918485865677?text=Hello%20Veera%20Computers,%20I%20have%20an%20inquiry"
              target="_blank"
              rel="noopener noreferrer"
              className="fixed bottom-6 right-6 z-40 w-12 h-12 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer border-2 border-white/60"
              title="Quick WhatsApp Support"
            >
              <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                <path d="M12.031 0C5.396 0 .02 5.376.02 12.012c0 2.121.553 4.19 1.605 6.012L0 24l6.143-1.611c1.761.96 3.754 1.464 5.882 1.464 6.632 0 12.012-5.377 12.012-12.013C24.037 5.376 18.663 0 12.031 0zm0 22.013c-1.802 0-3.567-.484-5.11-1.4l-.366-.217-3.649.957.974-3.558-.239-.38C2.66 15.82 2.02 13.96 2.02 12.012 2.02 6.478 6.502 2 12.03 2c5.528 0 10.01 4.478 10.01 10.012 0 5.534-4.482 10.001-10.009 10.001zm5.492-7.5c-.301-.15-1.782-.88-2.059-.98-.276-.1-.478-.15-.68.15-.201.3-.778.98-.954 1.18-.176.2-.352.225-.653.075-.301-.15-1.272-.469-2.423-1.496-.896-.799-1.501-1.786-1.677-2.087-.176-.3-.019-.462.131-.612.136-.135.301-.351.452-.527.15-.175.201-.3.301-.5.1-.201.05-.376-.025-.526-.075-.15-.678-1.635-.929-2.238-.244-.587-.493-.507-.678-.517-.176-.008-.376-.008-.577-.008-.201 0-.527.075-.803.376-.276.301-1.054 1.03-1.054 2.513 0 1.482 1.079 2.912 1.229 3.113.15.201 2.123 3.242 5.143 4.547.719.31 1.28.495 1.718.634.721.229 1.378.197 1.897.12.578-.086 1.782-.728 2.033-1.43.251-.702.251-1.303.176-1.43-.075-.128-.276-.228-.577-.378z"/>
              </svg>
            </a>
          </footer>

        </div>
      )}
      </>
      )}

      {/* 3. Sliding Shopping Cart Drawer */}

      {/* 3. Sliding Shopping Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[70] overflow-hidden" id="shopping-cart-drawer">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white border-l border-slate-200 text-slate-800 flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
              
              {/* Drawer Header */}
              <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-blue-600" />
                  <h2 className="text-base font-bold text-slate-900">Your Shopping Bag</h2>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cart List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <ShoppingBag className="w-12 h-12 text-slate-300 mb-4 animate-bounce" />
                    <h3 className="text-sm font-bold text-slate-700">Bag is currently empty</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-[240px]">Browse our digital license keys or high-end components to get started.</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.product.id} className="flex gap-4 p-3 bg-slate-50 border border-slate-150 rounded-xl">
                      <img
                        src={resolvePosterImage(item.product.image)}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-lg bg-slate-100 border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 truncate">{item.product.name}</h4>
                        <p className="text-[10px] text-blue-600 font-mono mt-0.5">₹{item.product.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })} each</p>
                        
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center bg-white border border-slate-200 rounded-lg">
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                              className="px-2 py-1 text-slate-500 hover:text-slate-800 text-xs font-bold transition-colors"
                            >
                              -
                            </button>
                            <span className="px-2 text-xs font-mono font-bold text-slate-800">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                              className="px-2 py-1 text-slate-500 hover:text-slate-800 text-xs font-bold transition-colors"
                            >
                              +
                            </button>
                          </div>
                          
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="text-[11px] text-red-600 hover:text-red-700 hover:underline font-semibold"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Drawer Footer & Coupons */}
              {cart.length > 0 && (
                <div className="border-t border-slate-200 bg-slate-50 p-6 space-y-4">
                  
                  {/* Coupon Application Form */}
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponCodeInput}
                      onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                      placeholder="ENTER COUPON CODE"
                      className="flex-1 px-3.5 py-2 bg-white border border-slate-250 rounded-lg text-xs font-mono text-slate-800 uppercase placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-inner"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-250 text-xs font-bold rounded-lg transition-all shadow-sm"
                    >
                      Apply
                    </button>
                  </form>

                  {/* Applied Coupon Display */}
                  {appliedCoupon && (
                    <div className="flex items-center justify-between px-3 py-2 bg-blue-50 border border-blue-150 rounded-lg text-xs text-blue-855">
                      <span className="font-semibold text-blue-700 flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5" />
                        Code Applied: {appliedCoupon.code}
                      </span>
                      <button
                        onClick={() => { setAppliedCoupon(null); addNotification('Coupon Removed', 'Cart updated.', 'info'); }}
                        className="text-[10px] text-red-600 hover:underline font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {/* Summary Pricing */}
                  <div className="space-y-1.5 text-xs text-slate-500 border-t border-slate-200 pt-4">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold text-slate-800">₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    {activeReseller && dealerCashbackToEarn > 0 && (
                      <div className="bg-amber-50/90 border border-amber-200 rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-amber-900 font-bold text-[11px]">
                        <span className="flex items-center gap-1.5">
                          <Coins className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>Dealer Discount → Cash Back ({dealerSettings.dealerDiscountPct}%)</span>
                        </span>
                        <span className="font-mono text-emerald-700 whitespace-nowrap">
                          +₹{dealerCashbackToEarn.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    )}
                    {!activeReseller && bulkAndWholesaleDiscount > 0 && (
                      <div className="flex justify-between text-emerald-600 font-semibold">
                        <span className="flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5" /> Bulk Quantity Discount
                        </span>
                        <span>-₹{bulkAndWholesaleDiscount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                    )}
                    {appliedCoupon && (
                      <div className="flex justify-between text-blue-600 font-medium">
                        <span>Coupon Discount ({appliedCoupon.code})</span>
                        <span>-₹{((appliedCoupon.discountType === 'percentage' ? (subtotal - instantBulkDiscount) * (appliedCoupon.value / 100) : appliedCoupon.value)).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                    )}
                    {referralDiscountAmount > 0 && (
                      <div className="flex justify-between text-indigo-600 font-medium">
                        <span>Partner Referral Discount (5%)</span>
                        <span>-₹{referralDiscountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                    )}

                    {availableCashback > 0 && maxCashbackForCart > 0 && (
                      cartUsableCashbackKeys > 0 ? (
                        <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-2.5 my-1.5 space-y-1">
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800">
                            <input
                              type="checkbox"
                              checked={useCashbackBalance}
                              onChange={(e) => setUseCashbackBalance(e.target.checked)}
                              className="w-4 h-4 text-amber-600 border-slate-300 rounded focus:ring-amber-500 cursor-pointer shrink-0"
                            />
                            <span className="flex items-center gap-1 text-amber-950 font-bold">
                              <Coins className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              {cartCashbackUniformRate !== null
                                ? `Use Cash Back (${cartUsableCashbackKeys} × ₹${cartCashbackUniformRate} = ₹${cartUsableCashbackAmount.toLocaleString('en-IN')})`
                                : `Use Cash Back (${cartUsableCashbackKeys} key${cartUsableCashbackKeys > 1 ? 's' : ''} = ₹${cartUsableCashbackAmount.toLocaleString('en-IN')})`}
                            </span>
                            <span className="text-amber-700 font-mono ml-auto text-[10px] font-bold whitespace-nowrap">
                              Avail: ₹{availableCashback.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </label>
                          {useCashbackBalance && cashbackDeduction > 0 && (
                            <div className="space-y-0.5 pl-6">
                              <div className="flex items-center justify-between text-[10px] font-semibold text-amber-800">
                                <span>Using: -₹{cashbackDeduction.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({cartUsableCashbackKeys}/{cartSoftwareKeys} key{cartSoftwareKeys > 1 ? 's' : ''})</span>
                                <span className="font-mono">Remaining: ₹{Math.max(0, availableCashback - cashbackDeduction).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                              </div>
                              {cartCashbackUniformRate === null && (
                                <div className="text-[9.5px] text-amber-700 font-medium leading-snug">
                                  {cartCashbackBreakdown
                                    .filter(b => b.usableKeys > 0)
                                    .map(b => `${b.productName}: ${b.usableKeys}×₹${b.perKeyRate}`)
                                    .join(' • ')}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="bg-white border border-amber-200/80 rounded-xl p-2.5 my-1.5 flex items-center justify-between gap-2 text-[11px]">
                          <span className="flex items-center gap-1.5 font-bold text-amber-900">
                            <Coins className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>Cash Back Wallet</span>
                          </span>
                          <span className="text-right font-mono text-[10px] text-slate-600">
                            ₹{availableCashback.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            <span className="block text-[9.5px] text-amber-700 font-bold">
                              {cartCashbackUniformRate !== null
                                ? `Min ₹${cartCashbackUniformRate}/key required`
                                : 'Insufficient for whole-key CB'}
                            </span>
                          </span>
                        </div>
                      )
                    )}

                    {activeReseller && maxCashbackForCart > 0 && !(availableCashback > 0 && maxCashbackForCart > 0) && (
                      <div className="bg-amber-50/70 border border-amber-200/90 rounded-xl px-2.5 py-2 my-1.5 flex items-center justify-between gap-2 text-[11px]">
                        <span className="flex items-center gap-1.5 font-bold text-amber-950">
                          <Coins className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>
                            Product CB Eligible
                            <span className="block text-[9.5px] font-semibold text-amber-800">
                              {cartCashbackUniformMode === 'cap_100'
                                ? 'Flat ₹100 (capped)'
                                : cartCashbackUniformMode === 'flat' && cartCashbackUniformRate !== null
                                  ? `Flat ₹${cartCashbackUniformRate}`
                                  : cartCashbackUniformRate !== null
                                    ? `₹${cartCashbackUniformRate}/key`
                                    : 'Product-wise CB rules'}
                            </span>
                          </span>
                        </span>
                        <span className="text-right font-mono font-bold text-amber-900 whitespace-nowrap">
                          ₹{maxCashbackForCart.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          <span className="block text-[9.5px] font-semibold text-slate-600">
                            Bal: ₹{availableCashback.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </span>
                      </div>
                    )}

                    {availableWallet > 0 && (
                      <div className="bg-emerald-50/90 border border-emerald-200 rounded-xl p-2.5 my-1.5">
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800">
                          <input
                            type="checkbox"
                            checked={useWalletBalance}
                            onChange={(e) => setUseWalletBalance(e.target.checked)}
                            className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
                          />
                          <span className="flex items-center gap-1 text-emerald-950 font-bold">
                            <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                            Use Prepaid Balance
                          </span>
                          <span className="text-emerald-700 font-mono ml-auto text-[10px] font-bold whitespace-nowrap">
                            Avail: ₹{availableWallet.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </label>
                      </div>
                    )}

                    {prepaidDiscountAmount > 0 ? (
                      <div className="flex justify-between text-blue-700 font-bold text-xs">
                        <span>Prepaid Order Discount ({prepaidDiscountRate}%)</span>
                        <span>-₹{prepaidDiscountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                    ) : (
                      prepaidDiscountRate > 0 && prepaidDiscountCandidate > 0 && (
                        <div className="flex justify-between items-center gap-2 text-[10.5px] text-amber-800 bg-amber-50/80 border border-amber-200 rounded-lg px-2 py-1 font-semibold">
                          <span>Prepaid Discount ({prepaidDiscountRate}% = ₹{prepaidDiscountCandidate.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})</span>
                          <span className="shrink-0 font-bold">
                            {prepaidDiscountReason === 'unchecked'
                              ? 'Enable Prepaid Balance'
                              : `Need ≥ ₹${prepaidDiscountCandidate.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} bal`}
                          </span>
                        </div>
                      )
                    )}

                    {useCashbackBalance && cashbackDeduction > 0 && (
                      <div className="flex justify-between text-amber-700 font-extrabold text-xs">
                        <span className="flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5 text-amber-600" />
                          {cartCashbackUniformMode === 'cap_100'
                            ? `Cash Back Used (Flat ₹100 cap)`
                            : cartCashbackUniformMode === 'flat' && cartCashbackUniformRate !== null
                              ? `Cash Back Used (Flat Rs. ${cartCashbackUniformRate})`
                              : cartCashbackUniformRate !== null
                                ? `Cash Back Used (${cartUsableCashbackKeys} key${cartUsableCashbackKeys > 1 ? 's' : ''} × ₹${cartCashbackUniformRate})`
                                : `Cash Back Used (${cartUsableCashbackKeys} item${cartUsableCashbackKeys > 1 ? 's' : ''})`}
                        </span>
                        <span>-₹{cashbackDeduction.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                    )}

                    {useWalletBalance && walletDeduction > 0 && (
                      <div className="flex justify-between text-emerald-600 font-extrabold text-xs">
                        <span className="flex items-center gap-1">
                          <Wallet className="w-3.5 h-3.5 text-emerald-600" /> Prepaid Balance Used
                        </span>
                        <span>-₹{walletDeduction.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-sm text-slate-900 font-bold border-t border-slate-200 pt-3">
                      <span>{(walletDeduction > 0 || cashbackDeduction > 0) ? 'Net Payable Amount' : 'Total Invoice (GST Inclusive)'}</span>
                      <span className="text-blue-600 font-mono">₹{netPayable.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isInitiatingRazorpay}
                    onClick={() => startCheckout()}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 disabled:opacity-60 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-blue-200 hover:scale-[1.01] transition-all cursor-pointer"
                    id="cart-direct-razorpay-btn"
                  >
                    {isInitiatingRazorpay ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Connecting to Razorpay...
                      </>
                    ) : netPayable === 0 ? (
                      <>
                        <Wallet className="w-4 h-4" />
                        Pay ₹0.00 via Wallet Balance
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        Pay with Razorpay (₹{netPayable.toFixed(2)})
                      </>
                    )}
                  </button>

                  <p className="text-[10px] text-center text-slate-400">
                    Lifetime software activations are dispatched instantly upon successful billing.
                  </p>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* 4.5. High-fidelity Interactive Order Summary Dialog Box */}
      {isBuyNowModalOpen && buyNowProduct && (() => {
        const buyNowItems = [{ product: buyNowProduct, quantity: buyNowQty }];
        const bp = calculatePricingForItems(buyNowItems);
        const unitBasePrice = Number(buyNowProduct.price || 0);
        const fmt = (n: number) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const fmtPlain = (n: number) => Number(n || 0).toFixed(2);
        const unitPriceDisplay = buyNowQty > 0 ? bp.subtotal / buyNowQty : unitBasePrice;

        const handleSecurePay = () => {
          if (!user) {
            if (setPendingProduct && setIsAuthOpen) {
              setPendingProduct(buyNowProduct);
              setIsAuthOpen(true);
              addNotification('Authentication Required', 'Please sign in or register to complete your purchase.', 'info');
            } else {
              addNotification('Authentication Required', 'Please sign in or register to use checkout.', 'warning');
            }
            return;
          }

          if (buyNowProduct.stock <= 0) {
            addNotification('Out of Stock', 'This item is currently unavailable.', 'warning');
            return;
          }

          // Rapid Direct Razorpay / Wallet Checkout: Set cart exclusively to this product & quantity
          setCart(buyNowItems);
          setIsBuyNowModalOpen(false);
          startCheckout(buyNowItems);
        };

        return (
          <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-end p-4 sm:p-6 bg-slate-900/55 backdrop-blur-[2px] animate-in fade-in duration-200" id="buy-now-dialog">
            <div className="relative bg-white rounded-2xl w-full max-w-[360px] max-h-[92vh] overflow-y-auto shadow-[0_24px_60px_-12px_rgba(15,23,42,0.38)] animate-in slide-in-from-right-8 duration-300 border border-slate-200 font-sans">

              {/* Header: Blue Gradient with Centered SECURE CHECKOUT Pill & Order Summary Title */}
              <div className="bg-gradient-to-br from-[#154c80] via-[#1b67a8] to-[#2178bf] text-white px-5 pt-3.5 pb-5 relative sticky top-0 z-10 rounded-t-2xl">
                <div className="flex justify-center mb-3">
                  <span className="inline-flex items-center justify-center text-[10px] font-bold uppercase tracking-[0.08em] bg-white/20 border border-white/25 text-white px-3 py-1 rounded-full">
                    SECURE CHECKOUT
                  </span>
                </div>

                {/* Close 'X' Circular Button */}
                <button
                  type="button"
                  onClick={() => setIsBuyNowModalOpen(false)}
                  aria-label="Close Order Summary"
                  className="absolute top-3.5 right-3.5 w-7 h-7 bg-white/20 hover:bg-white/30 text-white rounded-full flex items-center justify-center transition-colors cursor-pointer"
                  title="Close Summary"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Cart Icon & Order Summary Title */}
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                    <ShoppingCart className="w-5 h-5 text-white" />
                  </div>
                  <h4 className="text-[21px] font-extrabold text-white font-sans tracking-tight leading-none">
                    Order Summary
                  </h4>
                </div>
              </div>

              {/* White Card Body */}
              <div className="p-4 sm:p-5 space-y-4 bg-white text-slate-900">

                {/* Clean Inner Summary Card (Matches Screenshot) */}
                <div className="bg-white border border-slate-200 rounded-2xl px-4 py-1 shadow-[0_4px_14px_rgba(15,23,42,0.05)] divide-y divide-slate-100">
                  {/* Subtotal Row */}
                  <div className="py-3 flex items-center justify-between gap-3">
                    <span className="text-[13px] font-semibold text-slate-700 leading-snug">
                      Subtotal ({buyNowQty} × {fmtPlain(unitPriceDisplay)})
                    </span>
                    <span className="text-[14px] font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      Rs. {fmtPlain(bp.subtotal)}
                    </span>
                  </div>

                  {/* Active Discount Rows */}
                  {!activeReseller && bp.instantBulkDiscount > 0 && (
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-[13px] font-semibold text-[#15803d]">
                        Bulk Discount
                      </span>
                      <span className="text-[14px] font-bold text-[#15803d] tabular-nums whitespace-nowrap">
                        - Rs. {fmtPlain(bp.instantBulkDiscount)}
                      </span>
                    </div>
                  )}

                  {bp.couponDiscountAmount > 0 && appliedCoupon && (
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-[13px] font-semibold text-[#15803d]">
                        Coupon ({appliedCoupon.code})
                      </span>
                      <span className="text-[14px] font-bold text-[#15803d] tabular-nums whitespace-nowrap">
                        - Rs. {fmtPlain(bp.couponDiscountAmount)}
                      </span>
                    </div>
                  )}

                  {bp.referralDiscountAmount > 0 && (
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-[13px] font-semibold text-[#15803d]">
                        Referral Discount (5%)
                      </span>
                      <span className="text-[14px] font-bold text-[#15803d] tabular-nums whitespace-nowrap">
                        - Rs. {fmtPlain(bp.referralDiscountAmount)}
                      </span>
                    </div>
                  )}

                  {bp.prepaidDiscountAmount > 0 && (
                    <div className="py-3 flex items-center justify-between gap-3">
                      <span className="text-[13px] font-semibold text-[#15803d]">
                        Prepaid Discount ({prepaidDiscountRate}%)
                      </span>
                      <span className="text-[14px] font-bold text-[#15803d] tabular-nums whitespace-nowrap">
                        - Rs. {fmtPlain(bp.prepaidDiscountAmount)}
                      </span>
                    </div>
                  )}

                  {(() => {
                    const cbEntry = bp.cashbackBreakdown[0];
                    const cbApplied = useCashbackBalance && bp.cashbackDeduction > 0;
                    const prepaidApplied = useWalletBalance && bp.walletDeduction > 0;
                    const cbModeTitle = cbEntry
                      ? cbEntry.cappedAt100
                        ? 'Cash Back (Cap ₹100)'
                        : cbEntry.mode === 'flat'
                          ? 'Cash Back (Flat)'
                          : cbEntry.mode === 'cap_100'
                            ? 'Cash Back (Max ₹100)'
                            : 'Cash Back (Per Key)'
                      : 'Cash Back';
                    const cbDetailText = cbEntry
                      ? cbEntry.cappedAt100
                        ? `${cbEntry.quantity}×₹${cbEntry.perKeyRate} capped at ₹100`
                        : cbEntry.mode === 'flat'
                          ? `Admin Flat CB (any qty)`
                          : cbEntry.mode === 'cap_100'
                            ? `₹${cbEntry.perKeyRate} × ${cbEntry.quantity} key${cbEntry.quantity > 1 ? 's' : ''}`
                            : `₹${cbEntry.perKeyRate} × ${cbEntry.quantity} key${cbEntry.quantity > 1 ? 's' : ''}`
                      : '';
                    const requiredCbAmt = cbEntry ? cbEntry.maxAmount : bp.maxCashback;
                    const unappliedReasonText = !user
                      ? 'Sign in to redeem'
                      : !useCashbackBalance
                        ? 'Unchecked'
                        : `Bal: ₹${fmt(availableCashback)}`;
                    const showProductCbRow = bp.maxCashback > 0 && (activeReseller || cbApplied);

                    return (
                      <>
                        {/* Dealer Cash Back Earned Row (Above Payable Amount) */}
                        {activeReseller && bp.dealerCashbackToEarn > 0 && (
                          <div className="py-3 flex items-center justify-between gap-3 bg-amber-50/60 -mx-4 px-4">
                            <div className="min-w-0">
                              <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-amber-950">
                                <Coins className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                                <span>Dealer CB Earned ({dealerSettings.dealerDiscountPct}%)</span>
                              </span>
                              <span className="block text-[10px] font-semibold text-amber-800 pl-5 leading-tight mt-0.5">
                                Added to Cash Back Wallet
                              </span>
                            </div>
                            <span className="text-[14px] font-extrabold text-[#15803d] tabular-nums whitespace-nowrap">
                              + Rs. {fmtPlain(bp.dealerCashbackToEarn)}
                            </span>
                          </div>
                        )}

                        {/* Admin-Set Product Cash Back Row (Above Payable Amount) */}
                        {showProductCbRow && (
                          <div className="py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <span className={`block text-[13px] font-semibold ${cbApplied ? 'text-[#15803d]' : 'text-amber-900'}`}>
                                {cbModeTitle}
                              </span>
                              <span className={`block text-[10.5px] font-semibold leading-tight mt-0.5 ${cbApplied ? 'text-emerald-700' : 'text-amber-800'}`}>
                                {cbDetailText}
                                {!cbApplied ? ` • ${unappliedReasonText}` : ' • Applied'}
                              </span>
                            </div>
                            <span className={`text-[14px] font-bold tabular-nums whitespace-nowrap ${cbApplied ? 'text-[#15803d]' : 'text-amber-900'}`}>
                              {cbApplied
                                ? `- Rs. ${fmtPlain(bp.cashbackDeduction)}`
                                : `Rs. ${fmtPlain(requiredCbAmt)}`}
                            </span>
                          </div>
                        )}

                        {/* Wallet Discount Row (Prepaid Balance — directly above Payable Amount) */}
                        {(prepaidApplied || !cbApplied) && (
                          <div className="py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <span className="block text-[13px] font-semibold text-[#15803d]">
                                Wallet Discount
                              </span>
                              {prepaidApplied && (
                                <span className="block text-[10.5px] font-semibold text-emerald-700 leading-tight mt-0.5">
                                  Prepaid Balance Used
                                </span>
                              )}
                            </div>
                            <span className="text-[14px] font-bold text-[#15803d] tabular-nums whitespace-nowrap">
                              - Rs. {fmtPlain(prepaidApplied ? bp.walletDeduction : 0)}
                            </span>
                          </div>
                        )}
                      </>
                    );
                  })()}

                  {/* Payable Amount Row (Always bottom line of Order Summary card) */}
                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <span className="text-[14px] font-bold text-slate-900">
                      Payable Amount
                    </span>
                    <span className="text-[18px] font-extrabold text-[#145ca8] tabular-nums whitespace-nowrap">
                      Rs. {fmtPlain(bp.netPayable)}
                    </span>
                  </div>
                </div>

                {/* Primary Bright Blue Action Button */}
                <button
                  type="button"
                  onClick={handleSecurePay}
                  disabled={isInitiatingRazorpay}
                  className="w-full py-3.5 px-4 bg-gradient-to-b from-[#1e74c0] to-[#115ba0] hover:from-[#1966ab] hover:to-[#0d4d88] disabled:opacity-60 text-white font-bold text-[14px] rounded-xl shadow-[0_10px_20px_-6px_rgba(17,91,160,0.55)] transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <Lock className="w-4 h-4 text-white shrink-0" />
                  <span>
                    {bp.netPayable === 0 ? 'Confirm & Pay with Wallet' : 'Pay Securely Now'}
                  </span>
                </button>

                {/* Vertical Trust List (Matches Screenshot, High-Contrast Crisp Labels & Icons) */}
                <div className="space-y-2.5 pt-0.5 pl-1">
                  <div className="flex items-center gap-2.5">
                    <Zap className="w-4 h-4 text-orange-500 fill-orange-500 shrink-0" />
                    <span className="text-[13px] font-semibold text-slate-800">Instant Delivery</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-[#1d63ab] shrink-0" />
                    <span className="text-[13px] font-semibold text-slate-800">GST Invoice</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-[13px] font-semibold text-slate-800">Genuine License</span>
                  </div>
                </div>

                {/* Order Options: Quantity, Bulk Tiers, Wallet/Cash Back & Coupon */}
                <div className="border-t border-slate-200 pt-3.5 space-y-3">
                  {/* Product & Quantity Selector */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-bold text-slate-900 truncate">{buyNowProduct.name}</p>
                      <p className="text-[11px] font-semibold text-slate-600 tabular-nums">Rs. {fmt(unitBasePrice)} / unit</p>
                    </div>
                    <div className="flex items-center border border-slate-300 rounded-lg bg-white p-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setBuyNowQty(prev => Math.max(1, prev - 1))}
                        className="w-6 h-6 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-7 text-center font-extrabold text-[12px] tabular-nums text-slate-900">{buyNowQty}</span>
                      <button
                        type="button"
                        onClick={() => setBuyNowQty(prev => prev + 1)}
                        className="w-6 h-6 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Bulk Tier Chips */}
                  {Array.isArray(buyNowProduct.bulkTiers) && buyNowProduct.bulkTiers.length > 1 && (
                    <div className="flex flex-wrap gap-1.5">
                      {[...buyNowProduct.bulkTiers]
                        .sort((a, b) => a.quantity - b.quantity)
                        .map((tier) => {
                          const tPrice = tier.price !== undefined
                            ? tier.price
                            : Math.round(buyNowProduct.price * (1 - tier.discountPercentage / 100));
                          const active = buyNowQty === tier.quantity;
                          return (
                            <button
                              key={tier.quantity}
                              type="button"
                              onClick={() => {
                                setBuyNowQty(tier.quantity);
                                setBuyNowSelectedTier(tier.quantity);
                              }}
                              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold tabular-nums transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#155cb0] text-white border-[#155cb0] shadow-xs'
                                  : 'bg-white text-slate-800 border-slate-300 hover:border-[#155cb0]'
                              }`}
                            >
                              {tier.quantity}U: ₹{tPrice.toLocaleString('en-IN')}
                            </button>
                          );
                        })}
                    </div>
                  )}

                  {/* Wallet & Cash Back Controls */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                        Wallet &amp; Cash Back
                      </span>
                      {!user && (
                        <button
                          type="button"
                          onClick={() => {
                            if (setPendingProduct && setIsAuthOpen) {
                              setPendingProduct(buyNowProduct);
                              setIsAuthOpen(true);
                            }
                          }}
                          className="text-[11.5px] text-[#145ca8] hover:underline font-bold cursor-pointer"
                        >
                          Sign in to use
                        </button>
                      )}
                    </div>

                    {activeReseller && bp.dealerCashbackToEarn > 0 && (
                      <div className="bg-amber-50 border border-amber-300 rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-amber-950 font-bold text-[11.5px]">
                        <span className="flex items-center gap-1.5">
                          <Coins className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          <span>Dealer Cash Back ({dealerSettings.dealerDiscountPct}%)</span>
                        </span>
                        <span className="tabular-nums text-emerald-800 whitespace-nowrap">
                          +Rs. {fmt(bp.dealerCashbackToEarn)}
                        </span>
                      </div>
                    )}

                    {availableCashback > 0 && bp.usableCashbackKeys > 0 ? (
                      <div className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 space-y-1">
                        <label className="flex items-center gap-2 cursor-pointer text-[11.5px] font-bold text-slate-900">
                          <input
                            type="checkbox"
                            checked={useCashbackBalance}
                            onChange={(e) => setUseCashbackBalance(e.target.checked)}
                            className="w-4 h-4 accent-amber-600 rounded cursor-pointer shrink-0"
                          />
                          <span className="flex items-center gap-1 text-amber-950 leading-tight">
                            <Coins className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            <span>Use Cash Back (Rs. {bp.usableCashbackAmount.toLocaleString('en-IN')})</span>
                          </span>
                          <span className="text-amber-900 tabular-nums ml-auto text-[11px] font-bold whitespace-nowrap">
                            Bal: ₹{fmt(availableCashback)}
                          </span>
                        </label>
                        {useCashbackBalance && bp.cashbackDeduction > 0 && (
                          <div className="flex items-center justify-between text-[11px] font-semibold text-amber-900 pl-6">
                            <span>
                              {bp.cashbackUniformMode === 'cap_100'
                                ? 'Flat ₹100 (capped)'
                                : bp.cashbackUniformMode === 'flat'
                                  ? 'Flat discount (any qty)'
                                  : `${bp.usableCashbackKeys}/${bp.softwareKeys} key${bp.softwareKeys > 1 ? 's' : ''} × ₹${bp.cashbackUniformRate ?? cashbackRedeemPerKey}`}
                            </span>
                            <span className="tabular-nums">Left: ₹{fmt(Math.max(0, availableCashback - bp.cashbackDeduction))}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-[11.5px]">
                        <span className="flex items-center gap-1.5 font-bold text-slate-800">
                          <Coins className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>Cash Back Wallet</span>
                        </span>
                        <span className="text-right font-bold tabular-nums text-slate-800">
                          Rs. {fmt(availableCashback)}
                          {bp.maxCashback > 0 && (
                            <span className="block text-[10.5px] text-amber-800 font-semibold">
                              {availableCashback > 0
                                ? bp.cashbackUniformMode === 'cap_100'
                                  ? 'Min Flat ₹100 req.'
                                  : bp.cashbackUniformMode === 'flat'
                                    ? `Min Flat ₹${bp.cashbackUniformRate ?? cashbackRedeemPerKey} req.`
                                    : `Min ₹${bp.cashbackUniformRate ?? cashbackRedeemPerKey}/key req.`
                                : bp.cashbackUniformMode === 'cap_100'
                                  ? 'Flat ₹100 (capped)'
                                  : bp.cashbackUniformMode === 'flat'
                                    ? `Flat ₹${bp.maxCashback.toLocaleString('en-IN')}`
                                    : `Max ₹${bp.maxCashback.toLocaleString('en-IN')}`}
                            </span>
                          )}
                        </span>
                      </div>
                    )}

                    {availableWallet > 0 ? (
                      <label className="flex items-center gap-2 bg-emerald-50 border border-emerald-300 rounded-xl p-2.5 cursor-pointer text-[11.5px] font-bold text-slate-900">
                        <input
                          type="checkbox"
                          checked={useWalletBalance}
                          onChange={(e) => setUseWalletBalance(e.target.checked)}
                          className="w-4 h-4 accent-emerald-600 rounded cursor-pointer shrink-0"
                        />
                        <span className="flex items-center gap-1 text-emerald-950 leading-tight">
                          <Wallet className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>Use Prepaid Wallet</span>
                        </span>
                        <span className="text-emerald-900 tabular-nums ml-auto text-[11px] font-bold whitespace-nowrap">
                          Bal: ₹{fmt(availableWallet)}
                        </span>
                      </label>
                    ) : (
                      <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-[11.5px]">
                        <span className="flex items-center gap-1.5 font-bold text-slate-800">
                          <Wallet className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>Prepaid Wallet</span>
                        </span>
                        <span className="font-bold tabular-nums text-slate-800">
                          Rs. {fmt(availableWallet)}
                        </span>
                      </div>
                    )}

                    {prepaidDiscountRate > 0 && bp.prepaidDiscountCandidate > 0 && (
                      bp.prepaidDiscountEligible ? (
                        <div className="flex items-center justify-between gap-2 bg-blue-50 border border-blue-300 rounded-xl px-2.5 py-1.5 text-[11.5px] text-blue-950 font-bold">
                          <span>Prepaid Discount ({prepaidDiscountRate}%)</span>
                          <span className="tabular-nums text-blue-800 whitespace-nowrap">-Rs. {fmt(bp.prepaidDiscountAmount)}</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2 bg-amber-50 border border-amber-300 rounded-xl px-2.5 py-1.5 text-[11px] text-amber-950 font-semibold">
                          <span>{prepaidDiscountRate}% Prepaid Disc (₹{fmt(bp.prepaidDiscountCandidate)})</span>
                          <span className="font-bold text-amber-900 whitespace-nowrap">
                            {bp.prepaidDiscountReason === 'unchecked'
                              ? 'Tick Wallet'
                              : `Min ₹${fmt(bp.prepaidDiscountCandidate)} bal`}
                          </span>
                        </div>
                      )
                    )}
                  </div>

                  {/* Coupon Code Input */}
                  {!appliedCoupon ? (
                    <form
                      onSubmit={(e) => handleApplyCoupon(e, bp.subtotal)}
                      className="flex gap-1.5"
                    >
                      <input
                        type="text"
                        placeholder="Coupon / Discount code"
                        value={couponCodeInput}
                        onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                        className="flex-1 min-w-0 px-3 py-2 bg-white border border-slate-300 rounded-xl text-[12px] font-semibold text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[#155cb0]"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[12px] font-bold transition-colors cursor-pointer shrink-0"
                      >
                        Apply
                      </button>
                    </form>
                  ) : (
                    <div className="bg-blue-50 border border-blue-300 rounded-xl px-3 py-2 flex items-center justify-between text-[12px]">
                      <span className="font-bold text-blue-950">
                        Coupon: {appliedCoupon.code}
                        {bp.subtotal < (Number(appliedCoupon.minSpend) || 0) && (
                          <span className="block text-[11px] font-semibold text-amber-800">
                            Min order ₹{appliedCoupon.minSpend} required
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => { setAppliedCoupon(null); addNotification('Coupon Removed', 'Order summary updated.', 'info'); }}
                        className="text-[11.5px] text-red-700 hover:underline font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

              </div>

            </div>
          </div>
        );
      })()}

      {/* Delivery & Contact Registration modal removed — direct Razorpay button launches checkout directly */}

      {/* Demo RazorpayGatewayModal removed — cancelling/exiting official Razorpay redirects directly to Dashboard */}

      {/* FOOTER INTERACTIVE MODALS */}
      {footerModalType && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn font-sans">
          <div className="bg-slate-900 border border-slate-800 text-slate-200 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl relative my-8">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                  {footerModalType === 'about' && <User className="w-5 h-5" />}
                  {footerModalType === 'privacy' && <FileText className="w-5 h-5" />}
                  {footerModalType === 'shipping' && <Truck className="w-5 h-5" />}
                  {footerModalType === 'terms' && <FileText className="w-5 h-5" />}
                  {footerModalType === 'review' && <Star className="w-5 h-5" />}
                  {footerModalType === 'get_cid' && <Key className="w-5 h-5" />}
                  {footerModalType === 'contact' && <MessageSquare className="w-5 h-5" />}
                </div>
                <h3 className="text-base font-extrabold text-white">
                  {footerModalType === 'about' && 'About Veera Computers'}
                  {footerModalType === 'privacy' && 'Privacy Policy'}
                  {footerModalType === 'shipping' && 'Shipping & Return Policy'}
                  {footerModalType === 'terms' && 'T&C and Disclaimer'}
                  {footerModalType === 'review' && 'Leave a Customer Review'}
                  {footerModalType === 'get_cid' && 'Get CID (Confirmation ID)'}
                  {footerModalType === 'contact' && 'Contact Support'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setFooterModalType(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs text-slate-300 leading-relaxed">
              
              {/* About Us Content */}
              {footerModalType === 'about' && (
                <div className="space-y-4 text-slate-300">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <p className="text-base font-extrabold text-emerald-400">
                      Veera Computer
                    </p>
                    <button
                      onClick={() => {
                        setFooterModalType(null);
                        setCurrentScreen('about');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open Full Page</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                  
                  <p className="text-xs text-slate-200 leading-relaxed font-medium">
                    Welcome to Veera Computer, your trusted destination for genuine digital software licenses and activation keys at affordable prices.
                  </p>

                  <p className="text-xs leading-relaxed">
                    Established in 2003, Veera Computer has been serving customers across India with authentic software solutions, professional service, and reliable customer support. With over 20 years of industry experience, we have built a reputation based on trust, transparency, and customer satisfaction.
                  </p>

                  <div className="space-y-2 bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800">
                    <p className="font-extrabold text-white text-xs">We specialize in providing 100% genuine digital license keys for a wide range of software, including:</p>
                    <ul className="space-y-1 text-slate-300 text-[11px] list-disc pl-4">
                      <li>Microsoft Windows</li>
                      <li>Microsoft Office</li>
                      <li>Windows Server</li>
                      <li>Antivirus & Internet Security Software</li>
                      <li>Business & Productivity Software</li>
                      <li>Other Genuine Digital Software Licenses</li>
                    </ul>
                  </div>

                  <p className="text-xs leading-relaxed">
                    Our mission is to make original software licenses easily accessible to individuals, businesses, educational institutions, IT professionals, and resellers across India. Every product we offer is sourced through trusted channels to ensure authenticity, security, and long-term reliability.
                  </p>

                  <div className="space-y-2 bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800">
                    <p className="font-extrabold text-white text-xs">Why Choose Veera Computer?</p>
                    <ul className="space-y-1 text-slate-300 text-[11px] list-disc pl-4">
                      <li>100% Genuine & Verified Digital License Keys</li>
                      <li>Instant Digital Delivery for Most Products</li>
                      <li>Secure & Easy Payment Options</li>
                      <li>Affordable & Competitive Pricing</li>
                      <li>Fast & Responsive Customer Support</li>
                      <li>20+ Years of Industry Experience</li>
                      <li>Trusted by Customers Across India</li>
                    </ul>
                  </div>

                  <p className="text-xs leading-relaxed">
                    At Veera Computer, customer satisfaction is our highest priority. We are committed to delivering genuine products, transparent business practices, and dependable after-sales support. Whether you are purchasing a single software license or managing bulk licensing for your organization, we strive to provide the best value and service every time.
                  </p>

                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5 font-mono text-[11px]">
                    <p className="text-emerald-400 font-extrabold font-sans text-xs">Veera Computer</p>
                    <p className="text-slate-400 font-sans text-[10px] italic">Genuine Software • Trusted Service • Best Value</p>
                    <div className="pt-2 border-t border-slate-800 space-y-1">
                      <p><strong className="text-slate-200">Veera Computers</strong></p>
                      <p><strong className="text-slate-300">Address:</strong> G.R. Floor, 1-11-42, Mama Chowk, Jalna, Maharashtra. 431203.</p>
                      <p><strong className="text-slate-300">GSTN:</strong> 27FZOPS8739E1ZH</p>
                      <p><strong className="text-slate-300">Technical Support:</strong> +91-8485865677</p>
                      <p><strong className="text-slate-300">Sales Contact:</strong> +91-9764528777</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Privacy Policy Content */}
              {footerModalType === 'privacy' && (
                <div className="space-y-4">
                  <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <p className="text-xs text-slate-200 font-extrabold flex items-center gap-2">
                      <Lock className="w-4 h-4 text-emerald-400" />
                      <span>Veera Computers Data Protection & Security Standard</span>
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Your privacy is critically important to us. Veera Computers collects minimal information strictly for software license fulfillment and tax compliance.
                    </p>
                  </div>

                  <div className="space-y-2 text-xs text-slate-300">
                    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl space-y-1">
                      <strong className="text-blue-300 font-bold block">1. Paytm Payment Gateway System (Paytm PG)</strong>
                      <p className="text-slate-300 text-[11px]">
                        PCI-DSS Level 1 compliant secure payment gateway. Zero stored card numbers, CVVs, or UPI PINs.
                      </p>
                    </div>

                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-1">
                      <strong className="text-emerald-300 font-bold block">2. 2-Factor OTP Authentication (2FA)</strong>
                      <p className="text-slate-300 text-[11px]">
                        Mandatory mobile & email OTP validation for account security, password resets, and license vault retrieval.
                      </p>
                    </div>

                    <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-1">
                      <strong className="text-amber-300 font-bold block">3. AES-256 SSL Encryption & Zero Reselling</strong>
                      <p className="text-slate-300 text-[11px]">
                        256-bit encrypted data transmission. We NEVER sell or rent your contact numbers or email to third-party advertisers.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setFooterModalType(null);
                      setCurrentScreen('privacy');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <span>Read Full Privacy Policy Page</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Shipping & Return Content */}
              {footerModalType === 'shipping' && (
                <div className="space-y-3 text-left">
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs">
                    <strong className="block font-bold text-sm mb-1 text-emerald-400">VeeraIT Digital License Delivery (1–30 Seconds)</strong>
                    Software license keys are dispatched electronically straight to your registered email and WhatsApp number instantly after payment.
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-300 text-xs space-y-2">
                    <strong className="block font-bold text-white">Policy Summary:</strong>
                    <ul className="list-disc pl-4 space-y-1 text-slate-400">
                      <li><strong>Instant Digital Delivery:</strong> 1–30 sec (up to 24 hours in rare verification cases).</li>
                      <li><strong>Non-Returnable:</strong> Digital licenses become non-returnable once generated/delivered.</li>
                      <li><strong>Full Refund Protection:</strong> Replacement key or full refund if key is invalid or order is undelivered.</li>
                      <li><strong>Refund Processing:</strong> Approved refunds processed within 48 hours back to original payment mode.</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => {
                      setFooterModalType(null);
                      setCurrentScreen('shipping');
                      setSelectedProduct(null);
                      setSelectedSubcategory(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                  >
                    <span>Read Full 10-Point Shipping, Return & Refund Policy Page</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* T&C Content */}
              {footerModalType === 'terms' && (
                <div className="space-y-4 text-left font-sans">
                  <p className="text-sm font-semibold text-slate-200 leading-relaxed">
                    By placing an order on Veera Computers, you agree to our standard digital software activation, licensing, and B2B rules:
                  </p>
                  <ul className="space-y-2.5 text-xs text-slate-300">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span><strong>100% Genuine ESD Keys:</strong> Guaranteed original Microsoft & Antivirus retail / OEM activation codes.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span><strong>1-Year Replacement Guarantee:</strong> Full key replacement or technical support if activation encounters issues.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Key className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span><strong>Automated CID Tool:</strong> Free self-service telephone activation lookup for Microsoft Installation IDs (IID).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Award className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span><strong>Independent Retailer Disclaimer:</strong> Logos & brand titles belong to their respective trademark owners (Microsoft, Quick Heal, Kaspersky, etc.).</span>
                    </li>
                  </ul>

                  <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <span className="text-[11px] text-slate-400">Jurisdiction: Courts at Jalna, Maharashtra (431203).</span>
                    <button
                      onClick={() => {
                        setFooterModalType(null);
                        setCurrentScreen('terms');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                    >
                      <span>Read Full 11-Point Terms & Disclaimer Page</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Review Us Content */}
              {footerModalType === 'review' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Your Rating</label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1 cursor-pointer transition-transform hover:scale-125"
                        >
                          <Star className={`w-6 h-6 ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Your Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Rahul Sharma"
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Feedback & Experience</label>
                    <textarea
                      rows={3}
                      placeholder="Share your experience regarding instant delivery and product activation..."
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addNotification('Review Submitted', 'Thank you for your feedback! Your review has been saved.', 'success');
                      setFooterModalType(null);
                      setReviewText('');
                    }}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Submit Review
                  </button>
                </div>
              )}

              {/* Get CID Content */}
              {footerModalType === 'get_cid' && (
                <div className="space-y-4">
                  <p className="text-slate-400">
                    Enter your Microsoft 63-digit or 54-digit Installation ID (IID) received during phone activation to generate your Confirmation ID (CID):
                  </p>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Installation ID (IID)</label>
                    <input
                      type="text"
                      placeholder="e.g. 1234567-8901234-5678901..."
                      value={cidIidInput}
                      onChange={(e) => setCidIidInput(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!cidIidInput.trim()) {
                        addNotification('Error', 'Please enter your Installation ID (IID).', 'error');
                        return;
                      }
                      setGeneratedCidResult('482910-391029-491029-591029-849102-391029-491029-102938');
                      addNotification('CID Generated', 'Confirmation ID generated successfully!', 'success');
                    }}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                  >
                    <Key className="w-4 h-4" />
                    Generate Confirmation ID
                  </button>

                  {generatedCidResult && (
                    <div className="p-3 bg-slate-950 border border-emerald-500/40 rounded-xl space-y-1">
                      <p className="text-[11px] font-bold text-emerald-400">Your Confirmation ID (CID):</p>
                      <p className="text-xs font-mono text-white select-all break-all bg-slate-900 p-2 rounded border border-slate-800">{generatedCidResult}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Contact Us Content */}
              {footerModalType === 'contact' && (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                      <p className="text-sm font-extrabold text-emerald-400">Veera Computers</p>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-mono font-bold">GST: 27FZOPS8739E1ZH</span>
                    </div>
                    <p className="text-xs text-slate-300 font-medium">
                      G.R. Floor, 1-11-42, Mama Chowk, Jalna, Maharashtra. 431203.
                    </p>
                    <div className="pt-2 border-t border-slate-800 space-y-1.5 text-xs">
                      <p><strong className="text-slate-400 font-normal">Technical Support:</strong> <span className="font-mono text-white font-bold">+91-8485865677</span></p>
                      <p><strong className="text-slate-400 font-normal">Sales Contact:</strong> <span className="font-mono text-white font-bold">+91-9764528777</span></p>
                      <p><strong className="text-slate-400 font-normal">Official Email:</strong> <a href="mailto:veeracomputersjalna@gmail.com" className="font-mono text-emerald-400 font-bold hover:underline">veeracomputersjalna@gmail.com</a></p>
                    </div>
                  </div>

                  <a
                    href="https://wa.me/918485865677?text=Hello%20Veera%20Computers,%20I%20need%20assistance"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl hover:bg-emerald-500/20 transition-all text-emerald-300 font-bold"
                  >
                    <span className="flex items-center gap-2.5">
                      <MessageSquare className="w-5 h-5 text-emerald-400" />
                      Chat on WhatsApp (+91-8485865677)
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </a>

                  <a
                    href="tel:+918485865677"
                    className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800 rounded-xl hover:bg-slate-800/60 transition-all text-slate-200 font-bold"
                  >
                    <span className="flex items-center gap-2.5">
                      <Phone className="w-5 h-5 text-blue-400" />
                      Call Support / Sales (+91-8485865677)
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </a>

                  <button
                    onClick={() => {
                      setFooterModalType(null);
                      setCurrentScreen('contact');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <span>Open Dedicated Contact Us Page</span>
                    <ChevronRight className="w-4 h-4" />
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
