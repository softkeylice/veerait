import { CashbackSlab, DealerSettings } from '../types';

export const DEFAULT_DEALER_SETTINGS: DealerSettings = {
  dealerDiscountPct: 20,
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

