import { CashbackSlab, DealerSettings } from '../types';

export const DEFAULT_DEALER_SETTINGS: DealerSettings = {
  dealerDiscountPct: 20,
  prepaidDiscountPct: 2,
  prepaidDiscountEnabled: true,
  minWalletTopup: 500,
  signupCashbackAmount: 0,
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
    ? Math.max(100, Math.min(1000000, Math.floor(rawMinTopup)))
    : DEFAULT_DEALER_SETTINGS.minWalletTopup;

  const signupCashbackAmount = Number.isFinite(rawSignupBonus)
    ? Math.max(0, Math.min(50000, Math.round(rawSignupBonus * 100) / 100))
    : DEFAULT_DEALER_SETTINGS.signupCashbackAmount;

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
