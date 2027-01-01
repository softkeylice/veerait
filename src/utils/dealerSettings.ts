import { CashbackSlab, DealerSettings } from '../types';

export const DEFAULT_DEALER_SETTINGS: DealerSettings = {
  dealerDiscountPct: 0,
  prepaidDiscountPct: 2,
  prepaidDiscountEnabled: true,
  minWalletTopup: 1,
  signupCashbackAmount: 0,
  cashbackRedeemPerKey: 50,
  cashbackSlabs: [
    { minAmount: 5000, pct: 2 },
    { minAmount: 10000, pct: 3 },
    { minAmount: 25000, pct: 4 }
  ]
};

export function sanitizeDealerSettings(input: any): DealerSettings {
  const rawDealerPct = Number(input?.dealerDiscountPct);
  const rawPrepaidPct = Number(input?.prepaidDiscountPct);
  const rawMinTopup = Number(input?.minWalletTopup);
  const rawSignupBonus = Number(input?.signupCashbackAmount);
  const rawRedeemPerKey = Number(input?.cashbackRedeemPerKey);

  const dealerDiscountPct = Number.isFinite(rawDealerPct)
    ? Math.max(0, Math.min(80, Math.round(rawDealerPct * 100) / 100))
    : DEFAULT_DEALER_SETTINGS.dealerDiscountPct;

  const prepaidDiscountPct = Number.isFinite(rawPrepaidPct)
    ? Math.max(0, Math.min(50, Math.round(rawPrepaidPct * 100) / 100))
    : DEFAULT_DEALER_SETTINGS.prepaidDiscountPct;

  const prepaidDiscountEnabled =
    typeof input?.prepaidDiscountEnabled === 'boolean'
      ? input.prepaidDiscountEnabled
      : DEFAULT_DEALER_SETTINGS.prepaidDiscountEnabled;

  const minWalletTopup = Number.isFinite(rawMinTopup)
    ? Math.max(1, Math.min(1000000, Math.floor(rawMinTopup)))
    : DEFAULT_DEALER_SETTINGS.minWalletTopup;

  const signupCashbackAmount = Number.isFinite(rawSignupBonus)
    ? Math.max(0, Math.min(50000, Math.round(rawSignupBonus * 100) / 100))
    : DEFAULT_DEALER_SETTINGS.signupCashbackAmount;

  const cashbackRedeemPerKey = Number.isFinite(rawRedeemPerKey)
    ? Math.max(0, Math.min(10000, Math.round(rawRedeemPerKey * 100) / 100))
    : DEFAULT_DEALER_SETTINGS.cashbackRedeemPerKey;

  let cashbackSlabs: CashbackSlab[] = DEFAULT_DEALER_SETTINGS.cashbackSlabs.map(s => ({ ...s }));
  if (Array.isArray(input?.cashbackSlabs)) {
    const cleanedMap = new Map<number, number>();
    for (const row of input.cashbackSlabs) {
      const minAmount = Math.floor(Number(row?.minAmount));
      const pct = Math.round(Number(row?.pct) * 100) / 100;
      if (Number.isFinite(minAmount) && minAmount >= 100 && Number.isFinite(pct) && pct >= 0 && pct <= 50) {
        cleanedMap.set(minAmount, pct);
      }
    }
    cashbackSlabs = Array.from(cleanedMap.entries())
      .map(([minAmount, pct]) => ({ minAmount, pct }))
      .sort((a, b) => a.minAmount - b.minAmount);
  }

  return {
    dealerDiscountPct,
    prepaidDiscountPct,
    prepaidDiscountEnabled,
    minWalletTopup,
    signupCashbackAmount,
    cashbackRedeemPerKey,
    cashbackSlabs,
    updatedAt: typeof input?.updatedAt === 'string' ? input.updatedAt : undefined
  };
}

export function getCashbackPercentForSettings(amount: number, settings: DealerSettings = DEFAULT_DEALER_SETTINGS): number {
  if (!Number.isFinite(amount) || amount < settings.minWalletTopup) return 0;
  const sorted = [...(settings.cashbackSlabs || [])].sort((a, b) => b.minAmount - a.minAmount);
  for (const slab of sorted) {
    if (amount >= slab.minAmount) return slab.pct;
  }
  return 0;
}

export function getMaxCashbackPercent(settings: DealerSettings = DEFAULT_DEALER_SETTINGS): number {
  const slabs = settings.cashbackSlabs || [];
  if (slabs.length === 0) return 0;
  return slabs.reduce((max, s) => (s.pct > max ? s.pct : max), 0);
}

export function buildDisplayCashbackSlabs(settings: DealerSettings = DEFAULT_DEALER_SETTINGS): Array<{
  min: number;
  max: number;
  pct: number;
  label: string;
  badge: string;
}> {
  const sorted = [...(settings.cashbackSlabs || [])]
    .filter(s => s.minAmount >= settings.minWalletTopup && s.pct > 0)
    .sort((a, b) => a.minAmount - b.minAmount);

  const result: Array<{ min: number; max: number; pct: number; label: string; badge: string }> = [];
  if (sorted.length === 0) {
    result.push({
      min: settings.minWalletTopup,
      max: Infinity,
      pct: 0,
      label: `₹${settings.minWalletTopup.toLocaleString('en-IN')}+`,
      badge: 'Standard'
    });
    return result;
  }

  if (sorted[0].minAmount > settings.minWalletTopup) {
    result.push({
      min: settings.minWalletTopup,
      max: sorted[0].minAmount - 1,
      pct: 0,
      label: `₹${settings.minWalletTopup.toLocaleString('en-IN')} – ₹${(sorted[0].minAmount - 1).toLocaleString('en-IN')}`,
      badge: 'Standard'
    });
  }

  for (let i = 0; i < sorted.length; i++) {
    const cur = sorted[i];
    const next = sorted[i + 1];
    const max = next ? next.minAmount - 1 : Infinity;
    result.push({
      min: cur.minAmount,
      max,
      pct: cur.pct,
      label: next
        ? `₹${cur.minAmount.toLocaleString('en-IN')} – ₹${max.toLocaleString('en-IN')}`
        : `₹${cur.minAmount.toLocaleString('en-IN')}+`,
      badge: `+${cur.pct}% Cashback`
    });
  }

  return result;
}

export function formatCashbackSummary(settings: DealerSettings = DEFAULT_DEALER_SETTINGS): string {
  const sorted = [...(settings.cashbackSlabs || [])]
    .filter(s => s.pct > 0)
    .sort((a, b) => a.minAmount - b.minAmount);
  if (sorted.length === 0) return 'No extra cashback slabs active';
  return sorted.map(s => `₹${s.minAmount.toLocaleString('en-IN')}+ → +${s.pct}%`).join(', ');
}

/** Identify transactions belonging to the Cash Back Wallet (credits, ₹50/key redemptions, and reversals). */
export function isCashbackTransaction(tx: any): boolean {
  if (!tx) return false;
  const id = String(tx.id || '').trim();
  return (
    tx.type === 'cashback' ||
    id.startsWith('tx-cb-')
  );
}

/** True when a cashback transaction is a debit (redeemed on an order at ₹50/key). */
export function isCashbackDebitTx(tx: any): boolean {
  if (!tx) return false;
  const id = String(tx.id || '').trim();
  return id.startsWith('tx-cb-use-') || (tx.type === 'withdrawal' && id.startsWith('tx-cb-'));
}

/** True when a cashback transaction is a reversal/refund for a cancelled order. */
export function isCashbackRefundTx(tx: any): boolean {
  if (!tx) return false;
  const id = String(tx.id || '').trim();
  return id.startsWith('tx-cb-refund-');
}

/** Authoritative Cash Back Wallet balance computed strictly from completed cashback transactions. */
export function computeCashbackBalance(
  transactions: any[],
  ownerIds: Array<string | undefined | null>
): number {
  const cleanIds = ownerIds
    .map(v => String(v || '').toLowerCase().trim())
    .filter(Boolean);
  if (cleanIds.length === 0 || !Array.isArray(transactions)) return 0;

  let total = 0;
  for (const tx of transactions) {
    if (!tx || tx.status !== 'completed') continue;
    if (!isCashbackTransaction(tx)) continue;
    const owner = String(tx.resellerId || '').toLowerCase().trim();
    if (!owner || !cleanIds.includes(owner)) continue;
    const amt = Number(tx.amount || 0);
    if (!Number.isFinite(amt) || amt <= 0) continue;
    total += isCashbackDebitTx(tx) ? -amt : amt;
  }
  return Math.max(0, Math.round(total * 100) / 100);
}

/** Total software key quantity in a cart or order items array (excludes physical hardware). */
export function countSoftwareKeysInItems(items: any[]): number {
  if (!Array.isArray(items)) return 0;
  let count = 0;
  for (const it of items) {
    const cat = String(it?.product?.category || 'software').toLowerCase();
    if (cat === 'hardware') continue;
    const qty = Math.max(0, Math.floor(Number(it?.quantity || 0)));
    count += qty;
  }
  return count;
}

/**
 * Strict per-key multiple Cash Back redemption calculator.
 * Cash Back can ONLY be redeemed in exact multiples of perKeyRate (e.g. ₹50, ₹100, ₹150...),
 * capped by software key count, available Cash Back balance, and payable order total.
 * Partial/odd amounts (e.g. ₹35 or ₹70 when perKeyRate is ₹50) are never used.
 */
export function computeStrictCashbackRedemption(params: {
  availableCashback: number;
  softwareKeys: number;
  orderTotal: number;
  perKeyRate: number;
}): {
  perKeyRate: number;
  softwareKeys: number;
  maxByKeys: number;
  usableKeys: number;
  amount: number;
  remainingAfter: number;
} {
  const perKeyRate = Math.max(0, Math.round(Number(params.perKeyRate || 0) * 100) / 100);
  const softwareKeys = Math.max(0, Math.floor(Number(params.softwareKeys || 0)));
  const availableCashback = Math.max(0, Math.round(Number(params.availableCashback || 0) * 100) / 100);
  const orderTotal = Math.max(0, Math.round(Number(params.orderTotal || 0) * 100) / 100);

  if (perKeyRate <= 0 || softwareKeys <= 0) {
    return {
      perKeyRate,
      softwareKeys,
      maxByKeys: 0,
      usableKeys: 0,
      amount: 0,
      remainingAfter: availableCashback
    };
  }

  const maxByKeys = Math.round(softwareKeys * perKeyRate * 100) / 100;
  // Avoid floating-point edge cases like 150.00 / 50 = 2.9999999999999996
  const EPS = 1e-6;
  const eligibleKeysByBalance = Math.floor((availableCashback + EPS) / perKeyRate);
  const eligibleKeysByTotal = Math.floor((orderTotal + EPS) / perKeyRate);
  const usableKeys = Math.max(0, Math.min(softwareKeys, eligibleKeysByBalance, eligibleKeysByTotal));
  const amount = Math.round(usableKeys * perKeyRate * 100) / 100;
  const remainingAfter = Math.max(0, Math.round((availableCashback - amount) * 100) / 100);

  return {
    perKeyRate,
    softwareKeys,
    maxByKeys,
    usableKeys,
    amount,
    remainingAfter
  };
}

/**
 * Product-wise Cash Back Wallet redemption amounts verified from pcdealsindia.com listings.
 * Exact product ID overrides (or normalized name fallback for MySQL UUID records).
 * Admin-configured `product.cashbackRedeemPerKey` always takes top priority.
 */
export const PCDEALS_PRODUCT_CASHBACK_MAP: Record<string, number> = {
  // Super Saver Combos
  'vc-super-saver-combo-win10-pro-key-office-prof-plus-2019': 100,
  'vc-super-saver-combo-windows-11-pro-office-prof-plus-2019': 100,
  'vc-super-saver-combo-win-10-pro-key-office-prof-plus-21-online-activation': 100,
  'vc-super-saver-combo-window-11-pro-office-prof-plus-21-online-activation': 100,
  'vc-super-saver-combo-win10-pro-key-office-prof-plus-21-phone-activation': 100,
  'vc-super-saver-combo-windows-11-pro-office-prof-plus-21-phone-activation': 100,
  'vc-super-saver-combo-quick-heal-pro-windows-10-pro-key': 40,
  'vc-super-saver-combo-quick-heal-total-sec-win10-pro-key': 100,
  'vc-super-saver-combo-k7-total-security-windows-10-pro': 50,
  'vc-super-saver-combo-np-total-security-win10-pro-key': 50,

  // Windows Standalone
  'vc-windows-windows-10-pro-lifetime-validity': 50,
  'vc-windows-windows-11-pro-lifetime-validity': 50,

  // Windows Server
  'vc-windows-server-windows-server-2025-data-center-lifetime': 100,
  'vc-windows-server-windows-server-2022-data-center-lifetime-validity': 100,
  'vc-windows-server-windows-server-2019-data-center-lifetime-key': 100,
  'vc-windows-server-windows-server-2016-data-center-lifetime-key': 100,
  'vc-windows-server-windows-server-2012-r2-data-center-lifetime': 100,
  'vc-windows-server-50-users-cal-license': 100,

  // MS Visio & Visual Studio
  'vc-ms-visio-visio-professional-2019-lifetime-validity': 100,
  'vc-ms-visio-visio-professional-2021-lifetime-validity': 100,
  'vc-ms-visual-studio-visual-studio-2019-professional-lifetime-validity': 100,
  'vc-ms-visual-studio-visual-studio-2022-professional-lifetime-validity': 100,

  // Quick Heal Pro
  'vc-quick-heal-quick-heal-pro-1-user-1-year': 20,
  'vc-quick-heal-quick-heal-pro-2-users-1-year': 30,
  'vc-quick-heal-quick-heal-pro-3-users-1-year': 30,
  'vc-quick-heal-quick-heal-pro-5-users-1-year': 100,
  'vc-quick-heal-quick-heal-pro-10-users-1-year': 50,
  'vc-quick-heal-quick-heal-pro-1-user-3-years': 30,
  'vc-quick-heal-quick-heal-pro-2-users-3-years': 50,
  'vc-quick-heal-quick-heal-pro-10-users-3-years': 100,
  'vc-quick-heal-quick-heal-pro-upgrade-renewal-1-pc-1-year': 20,
  'vc-quick-heal-quick-heal-pro-upgrade-renewal-1-pc-3-years': 30,
  'vc-quick-heal-quick-heal-pro-upgrade-renewal-10-pcs-1-year-single-key': 50,
  'vc-quick-heal-quick-heal-mobile-security-1-user-1-year': 15,

  // Quick Heal Total Security
  'vc-quick-heal-quick-heal-total-security-1-user-1-year': 40,
  'vc-quick-heal-quick-heal-total-security-2-users-1-year': 50,
  'vc-quick-heal-quick-heal-total-security-3-users-1-year': 100,
  'vc-quick-heal-quick-heal-total-security-5-users-1-year': 100,
  'vc-quick-heal-quick-heal-total-security-10-users-1-year': 100,
  'vc-quick-heal-quick-heal-total-security-1-user-3-years': 50,
  'vc-quick-heal-quick-heal-total-security-2-users-3-years': 80,
  'vc-quick-heal-quick-heal-total-security-3-users-3-years': 100,
  'vc-quick-heal-quick-heal-total-security-5-users-3-years': 100,
  'vc-quick-heal-quick-heal-total-security-10-users-3-years': 100,
  'vc-quick-heal-quick-heal-total-upgrade-renewal-1-pc-1-year': 40,
  'vc-quick-heal-quick-heal-total-upgrade-renewal-1-pc-3-years': 50,
  'vc-quick-heal-quick-heal-total-upgrade-renewal-2-pcs-1-year-single-key': 50,
  'vc-quick-heal-quick-heal-total-upgrade-renewal-2-pcs-3-years-single-ke': 80,
  'vc-quick-heal-quick-heal-total-upgrade-renewal-5-pcs-1-year-single-key': 100,
  'vc-quick-heal-quick-heal-total-upgrade-renewal-5-pcs-3-years-single-ke': 100,
  'vc-quick-heal-quick-heal-total-upgrade-renewal-10-pcs-1-year-single-ke': 100,
  'vc-quick-heal-quick-heal-total-upgrade-renewal-10-pcs-3-years-single-k': 100,

  // Quick Heal Internet Security
  'vc-quick-heal-quick-heal-internet-security-1-user-1-year': 25,
  'vc-quick-heal-quick-heal-internet-security-2-users-1-year': 40,
  'vc-quick-heal-quick-heal-internet-security-3-users-1-year': 50,
  'vc-quick-heal-quick-heal-internet-security-5-users-1-year': 75,
  'vc-quick-heal-quick-heal-internet-security-10-users-1-year': 100,
  'vc-quick-heal-quick-heal-internet-security-1-user-3-years': 40,
  'vc-quick-heal-quick-heal-internet-security-2-users-3-years': 50,
  'vc-quick-heal-quick-heal-internet-security-3-users-3-years': 100,
  'vc-quick-heal-quick-heal-internet-security-5-users-3-years': 100,
  'vc-quick-heal-quick-heal-internet-security-10-users-3-years': 100,
  'vc-quick-heal-quick-heal-internet-upgrade-renewal-1-pc-1-year': 25,
  'vc-quick-heal-quick-heal-internet-upgrade-renewal-1-pc-3-years': 40,

  // Quick Heal Server & Anti Fraud
  'vc-quick-heal-quick-heal-server-edition-1-user-1-year': 50,
  'vc-quick-heal-quick-heal-server-edition-1-user-3-years': 100,
  'vc-quick-heal-quick-heal-server-upgrade-renewal-1-pc-1-year': 40,
  'vc-quick-heal-quick-heal-server-upgrade-renewal-1-pc-3-years': 100,
  'vc-anti-fraud-quick-heal-anti-fraud-mobile-1-device-1-year': 10,

  // Net Protector (NPAV)
  'vc-net-protector-net-protector-z-security-1-user-1-year': 50,
  'vc-net-protector-np-pro-1-user-1-year': 10,
  'vc-net-protector-np-total-security-1-user-1-year': 20,
  'vc-net-protector-np-total-security-1-user-3-years': 40,

  // K7 Keys
  'vc-k7-keys-k7-premium-1-user-1-year': 15,
  'vc-k7-keys-k7-internet-security-1-user-1-year': 20,
  'vc-k7-keys-k7-total-security-1-user-1-year': 20,
  'vc-k7-keys-k7-total-security-1-user-3-years': 40,
  'vc-k7-keys-k7-total-security-3-users-3-years': 50,
  'vc-k7-keys-k7-total-security-10-users-3-years': 100,

  // Guardian
  'vc-guardian-guardian-net-secure-1-user-1-year': 10,
  'vc-guardian-guardian-internet-security-1-user-1-year': 10,
  'vc-guardian-guardian-total-security-1-user-1-year': 15,

  // Kaspersky
  'vc-kaspersky-kaspersky-antivirus-1-user-1-year': 10,
  'vc-kaspersky-kaspersky-standard-1-device-1-year': 10,
  'vc-kaspersky-kaspersky-internet-security-1-user-1-year': 15,
  'vc-kaspersky-kaspersky-plus-1-device-1-year': 10,
  'vc-kaspersky-kaspersky-total-security-1-user-1-year': 20,
  'vc-kaspersky-kaspersky-premium-1-device-1-year': 25,
  'vc-kaspersky-kaspersky-internet-security-1-user-3-years': 40,
  'vc-kaspersky-kaspersky-plus-1-user-3-years': 40,
  'vc-kaspersky-kaspersky-total-security-1-user-3-years': 40,
  'vc-kaspersky-kaspersky-premium-1-device-3-years': 40,

  // ESET
  'vc-eset-eset-nod32-1-user-1-year': 15,
  'vc-eset-eset-internet-security-1-user-1-year': 25,

  // McAfee
  'vc-mcafee-mcafee-internet-security-1-user-1-year': 20,
  'vc-mcafee-mcafee-total-protection-1-user-1-year': 25,

  // Sample ₹1 test items (no cashback redemption on test transactions)
  'vc-sample-software-1': 0,
  'vc-sample-software-2': 0
};

export type CashbackDiscountMode = 'per_key' | 'flat' | 'cap_100';

export const CASHBACK_CAP_AMOUNT = 100;

/**
 * Default Wallet / Cash Back mode rule:
 * - CB Amt == 0 -> 'per_key'
 * - 0 < CB Amt <= ₹100 -> 'cap_100' (qty × CB Amt if <= ₹100, else Flat ₹100)
 * - CB Amt > ₹100 -> 'flat' (once per product regardless of qty)
 */
export function getDefaultCashbackModeForProduct(product: any, fallbackRate: number = 50): CashbackDiscountMode {
  if (!product) return 'per_key';
  const cat = String(product.category || 'software').toLowerCase();
  if (cat === 'hardware') return 'per_key';
  const rate = getProductCashbackPerKey(product, fallbackRate);
  if (rate <= 0) return 'per_key';
  if (rate > CASHBACK_CAP_AMOUNT) return 'flat';
  return 'cap_100';
}

/** Resolve whether a product uses 'per_key', 'flat', or 'cap_100' wallet/cashback discount. */
export function getProductCashbackMode(product: any, fallbackRate: number = 50): CashbackDiscountMode {
  const raw = String(product?.cashbackMode ?? product?.cashback_mode ?? '').toLowerCase().trim();
  if (raw === 'flat') return 'flat';
  if (raw === 'cap_100') return 'cap_100';
  if (raw === 'per_key') return 'per_key';
  return getDefaultCashbackModeForProduct(product, fallbackRate);
}

/** Resolve exact Cash Back wallet amount redeemable per single key (or flat amount) for a given product. */
export function getProductCashbackPerKey(product: any, fallbackRate: number = 50): number {
  if (!product) return 0;
  const cat = String(product.category || 'software').toLowerCase();
  if (cat === 'hardware') return 0;

  // 1. Explicit Admin-saved per-product override takes top priority
  if (product.cashbackRedeemPerKey !== undefined && product.cashbackRedeemPerKey !== null && product.cashbackRedeemPerKey !== '') {
    const explicit = Number(product.cashbackRedeemPerKey);
    if (Number.isFinite(explicit) && explicit >= 0) {
      return Math.round(explicit * 100) / 100;
    }
  }

  // 2. Exact catalog product ID match
  const pid = String(product.id || '').trim();
  if (pid && PCDEALS_PRODUCT_CASHBACK_MAP[pid] !== undefined) {
    return PCDEALS_PRODUCT_CASHBACK_MAP[pid];
  }

  // 3. Name-based match against verified pcdealsindia.com tiers (handles MySQL UUID products)
  const name = String(product.name || '').toLowerCase();
  if (!name) return Math.max(0, Number(fallbackRate || 0));

  const is3Yr = /3\s*y(ea)?rs?/.test(name);
  const is10U = /\b10\s*(users?|pcs?|devices?)\b/.test(name);
  const is5U = /\b5\s*(users?|pcs?|devices?)\b/.test(name);
  const is3U = /\b3\s*(users?|pcs?|devices?)\b/.test(name);
  const is2U = /\b2\s*(users?|pcs?|devices?)\b/.test(name);
  const isRenewal = /upgrade|renewal/.test(name);

  // Combos
  if ((name.includes('win') || name.includes('window')) && name.includes('office')) {
    return 100;
  }
  if ((name.includes('win') || name.includes('window')) && (name.includes('quick heal') || name.includes('k7') || name.includes('np '))) {
    if (name.includes('quick heal') && name.includes('total')) return 100;
    if (name.includes('quick heal') && name.includes('pro')) return 40;
    return 50;
  }

  // Microsoft Server / Dev / Productivity (max Rs. 100 Wallet Discount)
  if (name.includes('windows server')) return 100;
  if (name.includes('project')) return 100;
  if (name.includes('visual studio')) return 100;
  if (name.includes('visio')) return 100;
  if (name.includes('office')) return 100;
  if (name.includes('windows 10') || name.includes('windows 11') || name.includes('win 10') || name.includes('win 11')) {
    return 50;
  }

  // Quick Heal
  if (name.includes('quick heal')) {
    if (name.includes('anti fraud')) return 10;
    if (name.includes('mobile')) return 15;
    if (name.includes('server')) return is3Yr ? 100 : (isRenewal ? 40 : 50);
    if (name.includes('total')) {
      if (is10U) return 100;
      if (is5U) return 100;
      if (is3U) return 100;
      if (is2U) return is3Yr ? 80 : 50;
      return is3Yr ? 50 : 40;
    }
    if (name.includes('internet')) {
      if (is10U) return 100;
      if (is5U) return is3Yr ? 100 : 75;
      if (is3U) return is3Yr ? 100 : 50;
      if (is2U) return is3Yr ? 50 : 40;
      return is3Yr ? 40 : 25;
    }
    if (name.includes('pro')) {
      if (is10U) return is3Yr ? 100 : 50;
      if (is5U) return 100;
      if (is3U) return 30;
      if (is2U) return is3Yr ? 50 : 30;
      return is3Yr ? 30 : 20;
    }
  }

  // Net Protector
  if (name.includes('net protector') || name.includes('npav') || /\bnp\s+(pro|total|z)/.test(name)) {
    if (name.includes('z-security') || name.includes('z security')) return 50;
    if (name.includes('total')) return is3Yr ? 40 : 20;
    if (name.includes('pro')) return 10;
  }

  // K7
  if (name.includes('k7')) {
    if (name.includes('total')) {
      if (is10U) return 100;
      if (is3U && is3Yr) return 50;
      return is3Yr ? 40 : 20;
    }
    if (name.includes('internet')) return 20;
    if (name.includes('premium')) return 15;
  }

  // Guardian
  if (name.includes('guardian')) {
    if (name.includes('total')) return 15;
    return 10;
  }

  // Kaspersky
  if (name.includes('kaspersky')) {
    if (is3Yr) return 40;
    if (name.includes('premium')) return 25;
    if (name.includes('total')) return 20;
    if (name.includes('internet')) return 15;
    return 10;
  }

  // ESET
  if (name.includes('eset')) {
    if (name.includes('internet')) return 25;
    return 15;
  }

  // McAfee
  if (name.includes('mcafee')) {
    if (name.includes('total')) return 25;
    return 20;
  }

  // Fallback for sample/custom software keys
  return Math.max(0, Number(fallbackRate || 0));
}

export interface CashbackItemAllocation {
  productId: string;
  productName: string;
  quantity: number;
  perKeyRate: number;
  mode: CashbackDiscountMode;
  cappedAt100: boolean;
  usableKeys: number;
  usedAmount: number;
  maxAmount: number;
}

/**
 * Product-wise strict Cash Back / Wallet Discount redemption calculator.
 * - 'per_key': each software key can redeem its rate (qty × rate).
 * - 'flat': product can redeem its rate ONCE regardless of quantity (max 1 × rate).
 * - 'cap_100': if (qty × rate) <= ₹100, redeem per key (qty × rate); if (qty × rate) > ₹100, Flat ₹100!
 * Allocates highest-rate items first so the buyer gets maximum valid savings.
 */
export function computeCartStrictCashbackRedemption(params: {
  items: any[];
  availableCashback: number;
  orderTotal: number;
  defaultPerKeyRate?: number;
}): {
  itemsBreakdown: CashbackItemAllocation[];
  totalKeys: number;
  maxByItems: number;
  usableKeys: number;
  amount: number;
  remainingAfter: number;
  uniformRate: number | null;
  uniformMode: CashbackDiscountMode | null;
  hasFlatItem: boolean;
  hasPerKeyItem: boolean;
  hasCappedItem: boolean;
} {
  const defaultRate = Math.max(0, Number(params.defaultPerKeyRate ?? 50));
  const availableCashback = Math.max(0, Math.round(Number(params.availableCashback || 0) * 100) / 100);
  const orderTotal = Math.max(0, Math.round(Number(params.orderTotal || 0) * 100) / 100);
  const rawItems = Array.isArray(params.items) ? params.items : [];

  const entries: Array<CashbackItemAllocation & { effectiveUnitRate: number; maxUnits: number }> = [];
  let totalKeys = 0;
  let maxByItems = 0;
  const distinctRates = new Set<number>();
  let hasFlatItem = false;
  let hasPerKeyItem = false;
  let hasCappedItem = false;

  for (const it of rawItems) {
    const prod = it?.product || {};
    if (String(prod.category || 'software').toLowerCase() === 'hardware') continue;
    const qty = Math.max(0, Math.floor(Number(it?.quantity || 0)));
    if (qty <= 0) continue;
    const rate = getProductCashbackPerKey(prod, defaultRate);
    if (rate <= 0) continue;
    const mode = getProductCashbackMode(prod, defaultRate);

    let cappedAt100 = false;
    let maxUnits = qty;
    let effectiveUnitRate = rate;
    let maxAmount = Math.round(qty * rate * 100) / 100;

    if (mode === 'flat') {
      hasFlatItem = true;
      maxUnits = 1;
      effectiveUnitRate = rate;
      maxAmount = Math.round(rate * 100) / 100;
    } else if (mode === 'cap_100') {
      const rawTotal = Math.round(qty * rate * 100) / 100;
      if (rawTotal > CASHBACK_CAP_AMOUNT) {
        // Above ₹100 total -> Flat ₹100 cap!
        cappedAt100 = true;
        hasCappedItem = true;
        hasFlatItem = true;
        maxUnits = 1;
        effectiveUnitRate = CASHBACK_CAP_AMOUNT;
        maxAmount = CASHBACK_CAP_AMOUNT;
      } else {
        // Within ₹100 total -> Per key (qty × rate)
        hasPerKeyItem = true;
        maxUnits = qty;
        effectiveUnitRate = rate;
        maxAmount = rawTotal;
      }
    } else {
      hasPerKeyItem = true;
    }

    totalKeys += qty;
    maxByItems = Math.round((maxByItems + maxAmount) * 100) / 100;
    distinctRates.add(effectiveUnitRate);
    entries.push({
      productId: String(prod.id || ''),
      productName: String(prod.name || 'Software'),
      quantity: qty,
      perKeyRate: rate,
      mode,
      cappedAt100,
      usableKeys: 0,
      usedAmount: 0,
      maxAmount,
      effectiveUnitRate,
      maxUnits
    });
  }

  // Allocate greedily (highest effective unit rate first for optimal fit)
  let remainingBudget = Math.min(availableCashback, orderTotal);
  const EPS = 1e-6;
  const orderedIndices = entries
    .map((entry, idx) => ({ idx, rate: entry.effectiveUnitRate }))
    .sort((a, b) => b.rate - a.rate);

  let usableKeys = 0;
  let totalUsed = 0;
  for (const { idx, rate } of orderedIndices) {
    const entry = entries[idx];
    const affordable = Math.floor((remainingBudget + EPS) / rate);
    const take = Math.max(0, Math.min(entry.maxUnits, affordable));
    if (take > 0) {
      const usedAmt = Math.round(take * rate * 100) / 100;
      entry.usableKeys = take;
      entry.usedAmount = usedAmt;
      usableKeys += take;
      totalUsed = Math.round((totalUsed + usedAmt) * 100) / 100;
      remainingBudget = Math.max(0, Math.round((remainingBudget - usedAmt) * 100) / 100);
    }
  }

  const remainingAfter = Math.max(0, Math.round((availableCashback - totalUsed) * 100) / 100);
  const uniformRate = distinctRates.size === 1 ? Array.from(distinctRates)[0] : null;
  const uniformMode: CashbackDiscountMode | null = hasCappedItem && !hasPerKeyItem && entries.every(e => e.cappedAt100)
    ? 'cap_100'
    : hasFlatItem && !hasPerKeyItem
      ? 'flat'
      : hasPerKeyItem && !hasFlatItem
        ? 'per_key'
        : null;

  return {
    itemsBreakdown: entries.map(({ effectiveUnitRate: _er, maxUnits: _mu, ...rest }) => rest),
    totalKeys,
    maxByItems,
    usableKeys,
    amount: totalUsed,
    remainingAfter,
    uniformRate,
    uniformMode,
    hasFlatItem,
    hasPerKeyItem,
    hasCappedItem
  };
}

/**
 * Apply verified pcdealsindia.com product-wise Cash Back amounts and missing MRP/bulk discount
 * metadata across a list of store products without overwriting Admin's custom selling prices.
 */
export function applyPcdealsCashbackAndDiscounts<T extends Record<string, any>>(
  products: T[],
  catalogProducts: any[] = [],
  fallbackRate: number = 50,
  options: { forceCashback?: boolean; fillMissingDiscounts?: boolean; forceMode?: boolean } = {}
): {
  products: T[];
  updatedCount: number;
  totalSoftware: number;
  flatCount: number;
  perKeyCount: number;
  cap100Count: number;
  rateSummary: Array<{ rate: number; count: number }>;
} {
  const forceCashback = options.forceCashback !== false;
  const fillMissingDiscounts = options.fillMissingDiscounts !== false;
  const forceMode = options.forceMode === true;

  const catalogById = new Map<string, any>();
  const catalogByName = new Map<string, any>();
  for (const cp of catalogProducts) {
    if (cp?.id) catalogById.set(String(cp.id).trim(), cp);
    if (cp?.name) catalogByName.set(String(cp.name).toLowerCase().trim(), cp);
  }

  let updatedCount = 0;
  let totalSoftware = 0;
  let flatCount = 0;
  let perKeyCount = 0;
  let cap100Count = 0;
  const rateCounts = new Map<number, number>();

  const nextProducts = (Array.isArray(products) ? products : []).map((prod) => {
    const isHardware = String(prod?.category || 'software').toLowerCase() === 'hardware';
    if (isHardware) return prod;

    totalSoftware += 1;
    const pid = String(prod?.id || '').trim();
    const pname = String(prod?.name || '').toLowerCase().trim();
    const catRef = catalogById.get(pid) || catalogByName.get(pname) || null;
    const isSample = /^vc-sample-software-/i.test(pid) || /^sample software\b/i.test(pname);

    let changed = false;
    const updated: any = { ...prod };

    const hasExplicitCb =
      prod.cashbackRedeemPerKey !== undefined &&
      prod.cashbackRedeemPerKey !== null &&
      prod.cashbackRedeemPerKey !== '' &&
      Number.isFinite(Number(prod.cashbackRedeemPerKey)) &&
      Number(prod.cashbackRedeemPerKey) >= 0;

    let targetCb: number;
    if (isSample) {
      targetCb = 0;
    } else if (!forceCashback && hasExplicitCb) {
      targetCb = Math.round(Number(prod.cashbackRedeemPerKey) * 100) / 100;
    } else {
      // Compute strictly from pcdealsindia.com map / catalog / name matcher (max Rs. 100 Wallet Discount)
      const refProd = { ...prod, cashbackRedeemPerKey: catRef?.cashbackRedeemPerKey };
      targetCb = Math.min(CASHBACK_CAP_AMOUNT, getProductCashbackPerKey(refProd, fallbackRate));
      // Never set a cashback redemption higher than a tiny positive selling price
      const curPrice = Number(prod.price || 0);
      if (curPrice > 0 && targetCb > curPrice) {
        targetCb = 0;
      }
    }

    if (!hasExplicitCb || Number(prod.cashbackRedeemPerKey) !== targetCb) {
      updated.cashbackRedeemPerKey = targetCb;
      changed = true;
    }

    // Apply ₹100 cap rule: CB == 0 -> per_key, 0 < CB <= ₹100 -> cap_100, CB > ₹100 -> flat
    const rawExplicitMode = String(prod?.cashbackMode ?? prod?.cashback_mode ?? '').toLowerCase().trim();
    const hasExplicitMode =
      rawExplicitMode === 'flat' || rawExplicitMode === 'per_key' || rawExplicitMode === 'cap_100';
    const refMode = getDefaultCashbackModeForProduct(updated, fallbackRate);
    const targetMode: CashbackDiscountMode = isSample
      ? 'per_key'
      : forceMode || !hasExplicitMode
        ? refMode
        : (rawExplicitMode as CashbackDiscountMode);

    if (prod.cashbackMode !== targetMode) {
      updated.cashbackMode = targetMode;
      changed = true;
    }
    if (targetMode === 'flat') flatCount += 1;
    else if (targetMode === 'cap_100') cap100Count += 1;
    else perKeyCount += 1;

    if (fillMissingDiscounts && catRef && !isSample) {
      const curPrice = Number(updated.price || 0);
      const curMrp = Number(updated.originalPrice || 0);
      const refMrp = Number(catRef.originalPrice || 0);
      if (curPrice > 0 && curMrp <= curPrice) {
        if (refMrp > curPrice) {
          updated.originalPrice = refMrp;
        } else {
          // Match pcdealsindia.com standard ~30-31% MRP discount display when MRP was unset
          updated.originalPrice = Math.round((curPrice / 0.69) / 10) * 10 - 1;
        }
        changed = true;
      }
      const hasBulk = Array.isArray(updated.bulkTiers) && updated.bulkTiers.length > 0;
      if (!hasBulk && Array.isArray(catRef.bulkTiers) && catRef.bulkTiers.length > 0) {
        updated.bulkTiers = catRef.bulkTiers.map((t: any) => ({ ...t }));
        changed = true;
      }
    }

    rateCounts.set(targetCb, (rateCounts.get(targetCb) || 0) + 1);
    if (changed) updatedCount += 1;
    return updated as T;
  });

  const rateSummary = Array.from(rateCounts.entries())
    .map(([rate, count]) => ({ rate, count }))
    .sort((a, b) => a.rate - b.rate);

  return { products: nextProducts, updatedCount, totalSoftware, flatCount, perKeyCount, cap100Count, rateSummary };
}

/**
 * Check whether the Prepaid Order Discount (e.g. 2%) can be applied at checkout.
 * Rule: User's Add Money / Prepaid Wallet balance must be >= the calculated 2% discount amount
 * (and Prepaid Balance usage must be enabled). Otherwise, discount is NOT applied (₹0).
 */
export function computePrepaidDiscountEligibility(params: {
  baseAmount: number;
  prepaidDiscountPct: number;
  availablePrepaidBalance: number;
  usePrepaidBalance: boolean;
}): {
  ratePct: number;
  candidateAmount: number;
  requiredBalance: number;
  availableBalance: number;
  eligible: boolean;
  reason: 'disabled' | 'unchecked' | 'insufficient_balance' | 'eligible';
  appliedAmount: number;
} {
  const baseAmount = Math.max(0, Number(params.baseAmount || 0));
  const ratePct = Math.max(0, Number(params.prepaidDiscountPct || 0));
  const availableBalance = Math.max(0, Math.round(Number(params.availablePrepaidBalance || 0) * 100) / 100);

  if (ratePct <= 0 || baseAmount <= 0) {
    return {
      ratePct,
      candidateAmount: 0,
      requiredBalance: 0,
      availableBalance,
      eligible: false,
      reason: 'disabled',
      appliedAmount: 0
    };
  }

  const candidateAmount = Math.max(0, Math.round(baseAmount * (ratePct / 100) * 100) / 100);
  if (candidateAmount <= 0) {
    return {
      ratePct,
      candidateAmount: 0,
      requiredBalance: 0,
      availableBalance,
      eligible: false,
      reason: 'disabled',
      appliedAmount: 0
    };
  }

  if (!params.usePrepaidBalance) {
    return {
      ratePct,
      candidateAmount,
      requiredBalance: candidateAmount,
      availableBalance,
      eligible: false,
      reason: 'unchecked',
      appliedAmount: 0
    };
  }

  const EPS = 1e-6;
  if (availableBalance + EPS < candidateAmount) {
    return {
      ratePct,
      candidateAmount,
      requiredBalance: candidateAmount,
      availableBalance,
      eligible: false,
      reason: 'insufficient_balance',
      appliedAmount: 0
    };
  }

  return {
    ratePct,
    candidateAmount,
    requiredBalance: candidateAmount,
    availableBalance,
    eligible: true,
    reason: 'eligible',
    appliedAmount: candidateAmount
  };
}

/**
 * Resolves the authoritative unit price for a given product and quantity
 * strictly from the Admin Panel CB & Discount Sheet (`bulkTiers`).
 * If a tier with `quantity <= qty` exists, the highest matching tier's price is returned.
 */
export function getProductUnitPriceForQty(
  product: { price?: number; bulkTiers?: Array<{ quantity: number; discountPercentage?: number; price?: number }> } | null | undefined,
  quantity: number
): number {
  const basePrice = Math.max(0, Number(product?.price || 0));
  const qty = Math.max(1, Math.floor(Number(quantity) || 1));
  if (!product || !Array.isArray(product.bulkTiers) || product.bulkTiers.length === 0) {
    return basePrice;
  }
  const qualifiedTier = [...product.bulkTiers]
    .filter(t => t && Number.isFinite(Number(t.quantity)) && qty >= Number(t.quantity))
    .sort((a, b) => Number(b.quantity) - Number(a.quantity))[0];
  if (!qualifiedTier) return basePrice;

  const rawTierPrice = qualifiedTier.price;
  const parsedTierPrice = Number(rawTierPrice);
  if (rawTierPrice !== undefined && rawTierPrice !== null && Number.isFinite(parsedTierPrice) && parsedTierPrice > 0) {
    return Math.round(parsedTierPrice * 100) / 100;
  }
  const pct = Number(qualifiedTier.discountPercentage || 0);
  if (Number.isFinite(pct) && pct > 0 && pct < 100) {
    return Math.round(basePrice * (1 - pct / 100));
  }
  return basePrice;
}
