import { Order } from '../types';

export interface EffectiveOrderStatus {
  isPaid: boolean;
  label: 'Paid' | 'Cancel';
  cancelReason?: string;
}

const isPlaceholderKey = (key: unknown): boolean => {
  const s = String(key ?? '').trim().toUpperCase();
  if (!s) return true;
  return s.startsWith('GENUINE-FALLBACK');
};

export function orderHasAllGenuineKeys(order: Order): boolean {
  const items = Array.isArray(order.items) ? order.items : [];
  if (items.length === 0) return false;

  for (const it of items) {
    const category = String(it.product?.category || 'software').toLowerCase();
    if (category !== 'software') continue;
    const qty = Math.max(1, Number(it.quantity || 1));
    const keys = Array.isArray(it.assignedKeys)
      ? it.assignedKeys.filter((k) => !isPlaceholderKey(k))
      : [];
    if (keys.length < qty) {
      return false;
    }
  }
  return true;
}

export function getOrderEffectiveStatus(order: Order): EffectiveOrderStatus {
  if (order.paymentStatus !== 'paid') {
    return {
      isPaid: false,
      label: 'Cancel',
      cancelReason:
        order.cancelReason ||
        (order.paymentStatus === 'pending'
          ? 'Payment not completed yet.'
          : 'Payment was not completed or order was cancelled.')
    };
  }

  if (order.cancelReason) {
    return {
      isPaid: false,
      label: 'Cancel',
      cancelReason: order.cancelReason
    };
  }

  const paymentId = String(order.paymentId || '').toLowerCase();
  const subtotal = Number(order.subtotal || 0);
  const total = Number(order.total || 0);
  const discount = Number(order.discount || 0);
  const walletUsed = Number(order.walletAmountUsed || 0);

  // Wallet-only or zero-total order where no wallet, discount, or coupon actually covered the amount
  if (
    subtotal > 0 &&
    total <= 0 &&
    walletUsed <= 0 &&
    discount <= 0 &&
    !order.couponCode
  ) {
    return {
      isPaid: false,
      label: 'Cancel',
      cancelReason: 'Wallet balance was not deducted and no payment was received.'
    };
  }

  if (
    (paymentId.startsWith('pay_wallet_') || paymentId.startsWith('wallet_')) &&
    subtotal > 0 &&
    order.walletAmountUsed !== undefined &&
    walletUsed <= 0
  ) {
    return {
      isPaid: false,
      label: 'Cancel',
      cancelReason: 'Wallet balance was not used for this order.'
    };
  }

  // Software orders must have genuine license keys assigned
  if (!orderHasAllGenuineKeys(order)) {
    return {
      isPaid: false,
      label: 'Cancel',
      cancelReason: 'License key was not assigned for this order.'
    };
  }

  return {
    isPaid: true,
    label: 'Paid'
  };
}

export function isOrderValidPaid(order: Order): boolean {
  return getOrderEffectiveStatus(order).isPaid;
}

export function getOrderInvoiceNumber(order: Order, allOrders: Order[] = []): string | null {
  if (!isOrderValidPaid(order)) return null;

  if (order.invoiceNumber !== undefined && order.invoiceNumber !== null && String(order.invoiceNumber).trim() !== '') {
    return String(order.invoiceNumber).trim();
  }

  const paidSorted = (Array.isArray(allOrders) ? allOrders : [])
    .filter((o) => isOrderValidPaid(o))
    .sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime();
      const tb = new Date(b.createdAt || 0).getTime();
      if (ta !== tb) return ta - tb;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });

  const idx = paidSorted.findIndex((o) => o.id === order.id);
  if (idx >= 0) {
    return String(1001 + idx);
  }
  return '1001';
}

/**
 * Returns a pure sequential numeric Order Number (e.g. "1", "2", "3", ...).
 * Prefers server-assigned `order.orderNumber`, then pure numeric `order.id`,
 * then chronological 1-based position in `allOrders`, then trailing digits of `ORD-N`.
 */
export function getOrderDisplayNumber(order: Order, allOrders?: Order[]): string {
  if (order.orderNumber && Number.isFinite(order.orderNumber) && order.orderNumber > 0) {
    return String(Math.floor(order.orderNumber));
  }

  const rawId = String(order.id || '').trim();
  if (/^\d+$/.test(rawId)) {
    return String(parseInt(rawId, 10));
  }

  if (Array.isArray(allOrders) && allOrders.length > 0) {
    const sorted = [...allOrders].sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime() || 0;
      const tb = new Date(b.createdAt || 0).getTime() || 0;
      if (ta !== tb) return ta - tb;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
    const idx = sorted.findIndex((o) => o.id === order.id);
    if (idx >= 0) {
      return String(idx + 1);
    }
  }

  const ordMatch = rawId.match(/^(?:ORD|ORDER)[-_]?(\d+)$/i);
  if (ordMatch) {
    return String(parseInt(ordMatch[1], 10));
  }

  return rawId;
}
