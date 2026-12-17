export interface OrderLike {
  id?: string;
  orderId?: string;
  paymentId?: string;
  paymentStatus?: string;
  status?: string;
  customerEmail?: string;
  customerName?: string;
  total?: number;
  amount?: number;
  createdAt?: string;
  source?: string;
  isTest?: boolean;
}

const TEST_EMAILS = new Set([
  'test@veerait.com',
  'customer@veerait.com',
  'test-admin@softkey.com',
  'direct-upi@veeracomputers.com',
  'customer@gmail.com',
]);

const EXACT_DUMMY_ORDER_IDS = new Set([
  'upi-cr',
  '7712',
  '423456789012',
  '423456789082',
  'ping-test',
  'test-order-101',
]);

export function isDummyOrTestOrder(order: OrderLike | null | undefined): boolean {
  if (!order) return true;
  if (order.isTest) return true;

  const id = String(order.id || order.orderId || '').trim().toLowerCase();
  const paymentId = String(order.paymentId || '').trim().toLowerCase();
  const email = String(order.customerEmail || '').trim().toLowerCase();
  const source = String(order.source || '').trim().toLowerCase();

  if (source.includes('test') || source.includes('simulation')) return true;
  if (TEST_EMAILS.has(email)) return true;
  if (EXACT_DUMMY_ORDER_IDS.has(id)) return true;

  if (
    id.startsWith('sim_') ||
    id.startsWith('sim_order_') ||
    id.startsWith('test') ||
    id.startsWith('ord-test') ||
    id.startsWith('ping-test') ||
    id.startsWith('upi_dir_') ||
    id.startsWith('upi_direct_')
  ) {
    return true;
  }

  if (
    paymentId.startsWith('pay_sim_') ||
    paymentId.startsWith('pay_manual_') ||
    paymentId.startsWith('ptm_test_') ||
    paymentId.startsWith('tg_txn_test_') ||
    paymentId.startsWith('test_') ||
    paymentId.startsWith('ping') ||
    paymentId.startsWith('txn788')
  ) {
    return true;
  }

  // Paytm simulated TEST mode orders
  if (id.startsWith('paytm_ord_') && (paymentId.startsWith('ptm_txn_') || paymentId.startsWith('ptm_test_'))) {
    return true;
  }

  // Telegram simulated test orders
  if (id.startsWith('tg_ord_') && (!paymentId || paymentId.startsWith('tg_txn_test_'))) {
    return true;
  }

  return false;
}

export function isRealPaidSale(order: OrderLike | null | undefined): boolean {
  if (!order) return false;
  if (isDummyOrTestOrder(order)) return false;

  const status = String(order.paymentStatus || order.status || '').trim().toLowerCase();
  if (status !== 'paid') return false;

  const totalVal = Number(order.total ?? order.amount ?? 0);
  if (!Number.isFinite(totalVal) || totalVal <= 0) return false;

  return true;
}
