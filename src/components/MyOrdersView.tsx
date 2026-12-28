import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Copy,
  CreditCard,
  Download,
  FileSpreadsheet,
  Key,
  Loader2,
  MessageCircle,
  Search,
  ShoppingCart,
  User
} from 'lucide-react';
import { Order, Product } from '../types';
import { getOrderDisplayNumber, getOrderEffectiveStatus } from '../utils/orderStatus';

interface MyOrdersViewProps {
  orders: Order[];
  user: { email: string; name: string; phone?: string; id?: string; role?: string } | null;
  addNotification: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
  onDownloadInvoice: (order: Order) => void;
  onBrowseStore: () => void;
  onBuyAgain?: (order: Order) => void;
  title?: string;
  subtitle?: string;
  resetSignal?: number;
  initialOrderId?: string | null;
  onOrderClosed?: () => void;
}

const formatRs = (amount: number): string => {
  const num = Number(amount || 0);
  const hasDecimals = Math.abs(num - Math.round(num)) > 0.005;
  return `Rs. ${num.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0
  })}`;
};

const formatShortDate = (iso: string): string => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const formatFullDateTime = (iso: string): string => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};

const isOrderPaid = (order: Order): boolean => getOrderEffectiveStatus(order).isPaid;

const getOrderPaymentMethodLabel = (order: Order): string => {
  const pid = String(order.paymentId || '').toLowerCase();
  if (pid.startsWith('wallet_')) return 'Prepaid Wallet';
  if (pid.startsWith('pay_') || pid.startsWith('rzp_')) return 'Razorpay';
  if (pid.startsWith('ptm_') || pid.includes('paytm')) return 'Paytm';
  if (pid.startsWith('upi_')) return 'UPI';
  if (order.walletAmountUsed && order.total === 0) return 'Prepaid Wallet';
  return 'Razorpay';
};

// Prevent Excel formula injection when exporting user-supplied text fields
const sanitizeExcelCell = (val: unknown): string => {
  const str = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
};

export default function MyOrdersView({
  orders,
  user,
  addNotification,
  onDownloadInvoice,
  onBrowseStore,
  onBuyAgain,
  title = 'My Orders',
  subtitle = 'Track orders, download invoices, and manage reorders.',
  resetSignal,
  initialOrderId,
  onOrderClosed
}: MyOrdersViewProps) {
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'cancel'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'high' | 'low'>('newest');

  // Applied filter snapshot triggered on Filter button click or live search
  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    status: 'all' as 'all' | 'paid' | 'cancel',
    from: '',
    to: '',
    sort: 'newest' as 'newest' | 'oldest' | 'high' | 'low'
  });

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [resendingOrderId, setResendingOrderId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const detailTopRef = React.useRef<HTMLDivElement | null>(null);

  const openOrderDetail = (order: Order) => {
    setSelectedOrder(order);
    setTimeout(() => {
      if (detailTopRef.current) {
        detailTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 30);
  };

  // Reset back to full Orders list when user clicks "My Orders" / "View & Track" again
  React.useEffect(() => {
    if (resetSignal !== undefined) {
      setSelectedOrder(null);
    }
  }, [resetSignal]);

  // Open a specific order when navigated from Payment History / B2B Sales table
  React.useEffect(() => {
    if (!initialOrderId) return;
    const found = (orders || []).find((o) => String(o.id) === String(initialOrderId));
    if (found) {
      openOrderDetail(found);
    }
  }, [initialOrderId, orders]);

  // Keep opened order synced with live database refresh (e.g. newly assigned keys/status)
  React.useEffect(() => {
    if (!selectedOrder) return;
    const latest = (orders || []).find((o) => String(o.id) === String(selectedOrder.id));
    if (latest && latest !== selectedOrder) {
      setSelectedOrder(latest);
    }
  }, [orders, selectedOrder]);

  const activeSearch = searchInput.trim() || appliedFilters.search.trim();

  const filteredOrders = useMemo(() => {
    const q = activeSearch.toLowerCase();
    const list = (orders || []).filter((o) => {
      if (q) {
        const numMatch = getOrderDisplayNumber(o, orders).toLowerCase().includes(q);
        const idMatch = String(o.id || '').toLowerCase().includes(q);
        const rzpMatch = String(o.razorpayOrderId || '').toLowerCase().includes(q);
        const prodMatch = (o.items || []).some((it) =>
          String(it.product?.name || '').toLowerCase().includes(q)
        );
        const payMatch = String(o.paymentId || '').toLowerCase().includes(q);
        if (!numMatch && !idMatch && !rzpMatch && !prodMatch && !payMatch) return false;
      }

      const paid = isOrderPaid(o);
      if (statusFilter === 'paid' && !paid) return false;
      if (statusFilter === 'cancel' && paid) return false;

      if (dateFrom) {
        const d = new Date(o.createdAt);
        const from = new Date(`${dateFrom}T00:00:00`);
        if (d < from) return false;
      }
      if (dateTo) {
        const d = new Date(o.createdAt);
        const to = new Date(`${dateTo}T23:59:59.999`);
        if (d > to) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime();
      const tb = new Date(b.createdAt || 0).getTime();
      if (sortOrder === 'oldest') return ta - tb;
      if (sortOrder === 'high') return Number(b.total || 0) - Number(a.total || 0);
      if (sortOrder === 'low') return Number(a.total || 0) - Number(b.total || 0);
      return tb - ta;
    });
  }, [orders, activeSearch, statusFilter, dateFrom, dateTo, sortOrder]);

  const handleApplyFilter = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAppliedFilters({
      search: searchInput,
      status: statusFilter,
      from: dateFrom,
      to: dateTo,
      sort: sortOrder
    });
  };

  const handleExportExcel = () => {
    if (filteredOrders.length === 0) {
      addNotification('No Orders', 'Export karne ke liye koi order nahi mila.', 'warning');
      return;
    }

    const rows = filteredOrders.map((o, idx) => {
      const itemsText = (o.items || [])
        .map((it) => `${it.product?.name || 'Product'} (x${it.quantity || 1})`)
        .join(', ');
      const keysText = (o.items || [])
        .flatMap((it) => (Array.isArray(it.assignedKeys) ? it.assignedKeys : []))
        .join(' | ');
      const paid = isOrderPaid(o);
      return {
        'S.No.': idx + 1,
        'Order No.': sanitizeExcelCell(getOrderDisplayNumber(o, orders)),
        'Date': formatFullDateTime(o.createdAt),
        'Customer Name': sanitizeExcelCell(o.customerName),
        'Phone': sanitizeExcelCell(o.customerPhone),
        'Email': sanitizeExcelCell(o.customerEmail),
        'Products': sanitizeExcelCell(itemsText),
        'License Keys': sanitizeExcelCell(keysText || '-'),
        'Subtotal (INR)': Number(o.subtotal || o.total || 0),
        'Discount (INR)': Number(o.discount || 0),
        'Wallet Used (INR)': Number(o.walletAmountUsed || 0),
        'Total Paid (INR)': Number(o.total || 0),
        'Status': paid ? 'Paid' : 'Cancel Order',
        'Payment Method': getOrderPaymentMethodLabel(o),
        'Payment ID': sanitizeExcelCell(o.paymentId || '-')
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');
    const dateStamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `Veera_Computers_Orders_${dateStamp}.xlsx`);
    addNotification('Excel Exported', `${filteredOrders.length} orders Excel file me download ho gaye.`, 'success');
  };

  const handleResendWhatsApp = async (order: Order) => {
    setResendingOrderId(order.id);
    try {
      const token =
        localStorage.getItem('customer_session_token') ||
        localStorage.getItem('session_token') ||
        '';
      const response = await fetch('/api/notify/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'X-Demo-User-Id': user?.id || ''
        },
        body: JSON.stringify({
          order,
          channel: 'whatsapp'
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'WhatsApp resend failed.');
      }
      addNotification(
        'WhatsApp Sent',
        `Order #${getOrderDisplayNumber(order, orders)} ki details WhatsApp par bhej di gayi hain.`,
        'success'
      );
    } catch (err: any) {
      addNotification(
        'Resend Failed',
        err?.message || 'WhatsApp message resend nahi ho paya.',
        'error'
      );
    } finally {
      setResendingOrderId(null);
    }
  };

  // ===================== DETAIL VIEW (Screenshot 2: Order Information) =====================
  if (selectedOrder) {
    const statusInfo = getOrderEffectiveStatus(selectedOrder);
    const paid = statusInfo.isPaid;
    const items = Array.isArray(selectedOrder.items) ? selectedOrder.items : [];
    const walletUsed = Number(selectedOrder.walletAmountUsed || 0);
    const subtotalVal = Number(selectedOrder.subtotal || items.reduce((s, it) => s + Number(it.product?.price || 0) * Number(it.quantity || 1), 0));
    const otherDiscount = Math.max(0, Number(selectedOrder.discount || 0) - walletUsed);

    return (
      <div ref={detailTopRef} className="space-y-5 animate-in fade-in duration-200 font-sans scroll-mt-6" id="order-information-view">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedOrder(null);
              if (onOrderClosed) onOrderClosed();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to My Orders</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {paid && (
              <>
                <button
                  type="button"
                  disabled={resendingOrderId === selectedOrder.id}
                  onClick={() => handleResendWhatsApp(selectedOrder)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#25D366] hover:bg-[#1fb959] disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  {resendingOrderId === selectedOrder.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <MessageCircle className="w-3.5 h-3.5" />
                  )}
                  <span>Resend WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDownloadInvoice(selectedOrder)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Invoice</span>
                </button>
              </>
            )}
          </div>
        </div>

        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Order Information
        </h2>

        {/* Status Banner */}
        <div
          className={`rounded-xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 border ${
            paid
              ? 'bg-[#eef5ff] border-[#dce8fc]'
              : 'bg-[#fff5f5] border-[#fecaca]'
          }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-[13px] font-medium text-slate-800">
            {paid ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            )}
            <span>
              {paid
                ? 'Your order is confirmed and paid. Your license keys and invoice are ready below.'
                : `Order Cancelled: ${statusInfo.cancelReason || 'Payment was not completed or license key was unavailable.'}`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => (onBuyAgain ? onBuyAgain(selectedOrder) : onBrowseStore())}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            <span>Buy Again</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Product Table Card */}
        <div className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left border-collapse">
              <thead>
                <tr className="bg-[#fafbfd] border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Product</th>
                  <th className="py-3.5 px-4 text-right">Unit Price</th>
                  <th className="py-3.5 px-4 text-center">Qty</th>
                  <th className="py-3.5 px-4 text-right">Subtotal</th>
                  <th className="py-3.5 px-5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.length > 0 ? items.map((it, idx) => {
                  const prod: Product | undefined = it.product;
                  const unitPrice = Number(prod?.price || 0);
                  const qty = Number(it.quantity || 1);
                  const lineTotal = unitPrice * qty;
                  const keys = Array.isArray(it.assignedKeys) ? it.assignedKeys : [];

                  return (
                    <tr key={idx} className="align-top">
                      <td className="py-5 px-5">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                          {prod?.image && (
                            <img
                              src={prod.image}
                              alt={prod.name || 'Product'}
                              referrerPolicy="no-referrer"
                              className="w-16 h-20 object-contain rounded-lg border border-slate-200/80 bg-white p-1 shrink-0"
                            />
                          )}
                          <div className="space-y-2">
                            <p className="text-sm font-bold text-slate-900 leading-snug">
                              {prod?.name || 'Software Product'}
                            </p>
                            {paid && keys.length > 0 && (
                              <div className="space-y-1.5">
                                {keys.map((k, kIdx) => (
                                  <div
                                    key={kIdx}
                                    className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1 mr-2"
                                  >
                                    <Key className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                    <code className="text-xs font-mono font-bold text-emerald-900 select-all">
                                      {k}
                                    </code>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard.writeText(k);
                                        setCopiedKey(k);
                                        addNotification('Key Copied', 'License key copied to clipboard.', 'success');
                                        setTimeout(() => setCopiedKey(null), 2000);
                                      }}
                                      className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
                                      title="Copy license key"
                                    >
                                      {copiedKey === k ? (
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-5 px-4 text-right text-sm font-bold text-slate-800 font-mono whitespace-nowrap">
                        {formatRs(unitPrice)}
                      </td>
                      <td className="py-5 px-4 text-center">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-800">
                          {qty}
                        </span>
                      </td>
                      <td className="py-5 px-4 text-right text-sm font-bold text-slate-800 font-mono whitespace-nowrap">
                        {formatRs(lineTotal)}
                      </td>
                      <td className="py-5 px-5 text-right text-sm font-bold text-slate-900 font-mono whitespace-nowrap">
                        {formatRs(lineTotal)}
                      </td>
                    </tr>
                  );
                }) : (
                  <tr className="align-top">
                    <td className="py-5 px-5">
                      <p className="text-sm font-bold text-slate-900 leading-snug">
                        {paid ? 'Digital Software License Purchase' : 'Order Item / License Key Missing'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono">
                        Order #{getOrderDisplayNumber(selectedOrder, orders)}
                      </p>
                      {!paid && (
                        <p className="text-[11px] text-red-600 font-medium mt-1">
                          License key allot nahi hui hai isliye order Cancel category me darj hai.
                        </p>
                      )}
                    </td>
                    <td className="py-5 px-4 text-right text-sm font-bold text-slate-800 font-mono whitespace-nowrap">
                      {formatRs(subtotalVal || selectedOrder.total)}
                    </td>
                    <td className="py-5 px-4 text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-800">
                        1
                      </span>
                    </td>
                    <td className="py-5 px-4 text-right text-sm font-bold text-slate-800 font-mono whitespace-nowrap">
                      {formatRs(subtotalVal || selectedOrder.total)}
                    </td>
                    <td className="py-5 px-5 text-right text-sm font-bold text-slate-900 font-mono whitespace-nowrap">
                      {formatRs(selectedOrder.total)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Two Side-by-Side Cards: Order Details & Order Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5 space-y-3">
            <h3 className="text-base font-extrabold text-slate-900">Order Details</h3>
            <div className="space-y-2 text-xs sm:text-[13px] text-slate-600">
              <div className="flex items-center gap-2 flex-wrap">
                <User className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-bold text-slate-800 font-mono">Order #{getOrderDisplayNumber(selectedOrder, orders)}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    paid ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {paid ? 'Paid' : 'Cancel'}
                </span>
              </div>
              {selectedOrder.razorpayOrderId && (
                <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                  <span className="truncate">Gateway Ref: {selectedOrder.razorpayOrderId}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  <strong className="text-slate-700">Ordered Date:</strong>{' '}
                  {formatFullDateTime(selectedOrder.createdAt)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  <strong className="text-slate-700">Updated Date:</strong>{' '}
                  {formatFullDateTime(selectedOrder.createdAt)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  <strong className="text-slate-700">Payment Method:</strong>{' '}
                  {getOrderPaymentMethodLabel(selectedOrder)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5 space-y-3">
            <h3 className="text-base font-extrabold text-slate-900">Order Summary</h3>
            <div className="space-y-2 text-xs sm:text-[13px] text-slate-600">
              <div className="flex justify-between">
                <span>Sub Total</span>
                <span className="font-mono font-bold text-slate-800">{formatRs(subtotalVal)}</span>
              </div>
              {otherDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-mono font-bold">- {formatRs(otherDiscount)}</span>
                </div>
              )}
              {walletUsed > 0 && (
                <div className="flex justify-between">
                  <span>Wallet Amount Used</span>
                  <span className="font-mono font-bold text-slate-800">- {formatRs(walletUsed)}</span>
                </div>
              )}
              <div className="pt-2.5 mt-1 border-t border-slate-100 flex justify-between items-center text-base font-extrabold text-slate-900">
                <span>Total</span>
                <span className="font-mono">{formatRs(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Total Highlight Strip (Matches Screenshot 2) */}
        <div className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-5 py-3.5 flex items-center justify-end">
          <span className="inline-flex items-center px-4 py-2 rounded-lg bg-[#60a5fa] text-white font-mono text-sm font-extrabold">
            {formatRs(selectedOrder.total)}
          </span>
        </div>
      </div>
    );
  }

  // ===================== LIST VIEW (Screenshot 1: My Orders) =====================
  return (
    <div className="space-y-5 animate-in fade-in duration-200 font-sans" id="my-orders-view">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">{title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={handleExportExcel}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export Excel</span>
        </button>
      </div>

      {/* Filter Bar Card (Matches Screenshot 1) */}
      <form
        onSubmit={handleApplyFilter}
        className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.9fr_0.9fr_0.9fr_0.9fr_auto] gap-3 items-end"
      >
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Search
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by Order ID"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'paid' | 'cancel')}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 outline-none focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="cancel">Cancel Order</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Date From
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Date To
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Order
          </label>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest' | 'high' | 'low')}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 outline-none focus:border-blue-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="high">Highest Amount</option>
            <option value="low">Lowest Amount</option>
          </select>
        </div>

        <button
          type="submit"
          className="px-6 py-2 rounded-lg bg-[#79ad1e] hover:bg-[#679418] text-white text-xs font-extrabold transition-colors cursor-pointer h-[34px]"
        >
          Filter
        </button>
      </form>

      {/* Order Cards Grid (4 Columns on Desktop, matching Screenshot 1) */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl space-y-3 shadow-xs">
          <ShoppingCart className="w-11 h-11 text-slate-300 mx-auto" />
          <div>
            <h4 className="text-sm font-bold text-slate-800">No orders found</h4>
            <p className="text-xs text-slate-500 mt-1">
              {orders.length === 0
                ? 'Complete checkout to see your orders and invoices here.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
          </div>
          {orders.length === 0 && (
            <button
              type="button"
              onClick={onBrowseStore}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Browse Catalog
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredOrders.map((order) => {
            const paid = isOrderPaid(order);
            return (
              <div
                key={order.id}
                role="button"
                tabIndex={0}
                onClick={() => openOrderDetail(order)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openOrderDetail(order);
                  }
                }}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all cursor-pointer ${
                  paid
                    ? 'bg-white border-slate-200/90 hover:border-blue-400 hover:shadow-md shadow-[0_2px_10px_rgba(15,23,42,0.03)]'
                    : 'bg-[#fff5f5] border-[#fecaca] hover:border-red-400 hover:shadow-md'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900 font-mono truncate">
                      Order #{getOrderDisplayNumber(order, orders)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        paid
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {paid ? 'Paid' : 'Cancel'}
                    </span>
                  </div>

                  <div>
                    <p className="text-xl font-black text-slate-900 font-sans tracking-tight">
                      {formatRs(order.total)}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {formatShortDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openOrderDetail(order);
                      }}
                      className="flex-1 py-2 px-2.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      View Order / Keys
                    </button>
                    <button
                      type="button"
                      disabled={!paid}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDownloadInvoice(order);
                      }}
                      className={`flex-1 py-2 px-2 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap ${
                        paid
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer'
                          : 'bg-slate-200/70 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Download Invoice
                    </button>
                  </div>

                  {paid && (
                    <button
                      type="button"
                      disabled={resendingOrderId === order.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleResendWhatsApp(order);
                      }}
                      className="w-full py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {resendingOrderId === order.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <MessageCircle className="w-3 h-3" />
                      )}
                      <span>Resend on WhatsApp</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
