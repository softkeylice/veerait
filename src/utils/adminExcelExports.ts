/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';
import { Coupon, LicenseKey, Order } from '../types';

export interface CustomerExportRow {
  name: string;
  email: string;
  phone: string;
  isDealer: boolean;
  referralCode?: string;
  gstin?: string;
  address: string;
  city: string;
  pin: string;
  orderCount: number;
  spend: number;
  walletBalance: number;
  withdrawnAmount: number;
  lastOrderDate: string;
}

export const toLocalDateStr = (iso?: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const formatDisplayTime = (iso?: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
};

const safeFilePart = (value: string): string =>
  value.replace(/[^a-zA-Z0-9_-]/g, '_');

const round2 = (n: number): number => Math.round((Number(n) || 0) * 100) / 100;

/**
 * Exports Customer / B2B Dealer directory list to a clean formatted Excel (.xlsx) workbook.
 */
export const exportCustomersListExcel = (
  customers: CustomerExportRow[],
  options?: { dateFrom?: string; dateTo?: string; searchQuery?: string }
): string => {
  const wb = XLSX.utils.book_new();

  const header = [
    'Sr. No.',
    'Customer / Dealer Name',
    'Account Type',
    'Referral Code',
    'Email',
    'Phone',
    'GSTIN',
    'Address',
    'City',
    'Pincode',
    'Orders Placed',
    'Total Spend (INR)',
    'Wallet Balance (INR)',
    'Withdrawn (INR)',
    'Last Activity Date'
  ];

  const dataRows = customers.map((c, idx) => [
    idx + 1,
    c.name || 'Anonymous Customer',
    c.isDealer ? 'B2B Dealer' : 'Customer',
    c.referralCode || '',
    c.email || '',
    c.phone && c.phone !== 'N/A' ? c.phone : '',
    c.gstin || '',
    c.address || '',
    c.city || '',
    c.pin || '',
    c.orderCount,
    round2(c.spend),
    round2(c.walletBalance),
    round2(c.withdrawnAmount),
    toLocalDateStr(c.lastOrderDate)
  ]);

  const totalOrders = customers.reduce((sum, c) => sum + c.orderCount, 0);
  const totalSpend = round2(customers.reduce((sum, c) => sum + c.spend, 0));
  const totalWallet = round2(customers.reduce((sum, c) => sum + c.walletBalance, 0));
  const totalWithdrawn = round2(customers.reduce((sum, c) => sum + c.withdrawnAmount, 0));

  const totalRow = [
    '',
    'TOTAL',
    `${customers.length} Records`,
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    totalOrders,
    totalSpend,
    totalWallet,
    totalWithdrawn,
    ''
  ];

  const sheetData = [header, ...dataRows, totalRow];
  const ws = XLSX.utils.aoa_to_sheet(sheetData);
  ws['!cols'] = [
    { wch: 8 },
    { wch: 26 },
    { wch: 13 },
    { wch: 14 },
    { wch: 30 },
    { wch: 15 },
    { wch: 18 },
    { wch: 32 },
    { wch: 15 },
    { wch: 10 },
    { wch: 14 },
    { wch: 18 },
    { wch: 18 },
    { wch: 15 },
    { wch: 17 }
  ];
  ws['!autofilter'] = {
    ref: `A1:O${Math.max(1, dataRows.length + 1)}`
  };
  XLSX.utils.book_append_sheet(wb, ws, 'Customers');

  const metaSheet = XLSX.utils.aoa_to_sheet([
    ['Report', 'Veera Computers — Customer Directory Export'],
    ['Generated On', new Date().toLocaleString('en-IN')],
    ['Date Range From', options?.dateFrom || 'All Dates'],
    ['Date Range To', options?.dateTo || 'All Dates'],
    ['Search Filter', options?.searchQuery || 'None'],
    ['Total Customers / Dealers', customers.length],
    ['Total Orders', totalOrders],
    ['Total Spend (INR)', totalSpend],
    ['Total Wallet Balance (INR)', totalWallet]
  ]);
  metaSheet['!cols'] = [{ wch: 26 }, { wch: 44 }];
  XLSX.utils.book_append_sheet(wb, metaSheet, 'Summary');

  const rangeSuffix =
    options?.dateFrom || options?.dateTo
      ? `${safeFilePart(options?.dateFrom || 'start')}_to_${safeFilePart(options?.dateTo || 'today')}`
      : toLocalDateStr(new Date().toISOString());

  const fileName = `Veera_Computers_Customers_${rangeSuffix}.xlsx`;
  XLSX.writeFile(wb, fileName);
  return fileName;
};

/**
 * Exports a date-filtered multi-sheet Sales Report (.xlsx) containing:
 * 1. Order-Wise Sales (with keys, customer info, payment info)
 * 2. Daily Sales Summary
 * 3. Monthly Sales Summary
 * 4. Product-Wise Sales Summary
 * 5. Coupon Usage Summary
 */
export const exportSalesReportExcel = (params: {
  orders: Order[];
  coupons: Coupon[];
  licenseKeys: LicenseKey[];
  dateFrom?: string;
  dateTo?: string;
}): string => {
  const { orders, coupons, licenseKeys, dateFrom, dateTo } = params;
  const wb = XLSX.utils.book_new();

  // Sort orders newest first
  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Sheet 1: Order-Wise Sales
  const orderHeaders = [
    'Sr. No.',
    'Order ID',
    'Date',
    'Time',
    'Customer Name',
    'Email',
    'Phone',
    'GST No.',
    'Products / Items',
    'Total Qty',
    'Subtotal (INR)',
    'Discount (INR)',
    'Coupon Code',
    'Total Paid (INR)',
    'Payment ID',
    'Payment Status',
    'City',
    'State',
    'Pincode',
    'Assigned Keys'
  ];

  const orderRows = sortedOrders.map((o, idx) => {
    const productsSummary = o.items
      .map(it => `${it.product?.name || 'Item'} (x${it.quantity || 1})`)
      .join(', ');
    const qtySum = o.items.reduce((s, it) => s + Number(it.quantity || 1), 0);
    const inlineKeys = o.items.flatMap(it => it.assignedKeys || []);
    const linkedKeys = licenseKeys
      .filter(k => k.assignedOrderId === o.id)
      .map(k => k.key);
    const allKeys = Array.from(new Set([...inlineKeys, ...linkedKeys])).join(', ');

    return [
      idx + 1,
      o.id,
      toLocalDateStr(o.createdAt),
      formatDisplayTime(o.createdAt),
      o.customerName || 'Anonymous',
      o.customerEmail || '',
      o.customerPhone || '',
      o.customerGst || '',
      productsSummary,
      qtySum,
      round2(o.subtotal),
      round2(o.discount),
      o.couponCode || '',
      round2(o.total),
      o.paymentId || '',
      o.paymentStatus || 'paid',
      o.shippingCity || '',
      o.customerState || '',
      o.shippingPin || '',
      allKeys
    ];
  });

  const totalQty = sortedOrders.reduce(
    (s, o) => s + o.items.reduce((is, it) => is + Number(it.quantity || 1), 0),
    0
  );
  const totalSubtotal = round2(sortedOrders.reduce((s, o) => s + Number(o.subtotal || 0), 0));
  const totalDiscount = round2(sortedOrders.reduce((s, o) => s + Number(o.discount || 0), 0));
  const totalPaid = round2(sortedOrders.reduce((s, o) => s + Number(o.total || 0), 0));

  const orderTotalRow = [
    '',
    'TOTAL',
    `${sortedOrders.length} Orders`,
    '',
    '',
    '',
    '',
    '',
    '',
    totalQty,
    totalSubtotal,
    totalDiscount,
    '',
    totalPaid,
    '',
    '',
    '',
    '',
    '',
    ''
  ];

  const orderSheet = XLSX.utils.aoa_to_sheet([orderHeaders, ...orderRows, orderTotalRow]);
  orderSheet['!cols'] = [
    { wch: 7 },
    { wch: 22 },
    { wch: 12 },
    { wch: 10 },
    { wch: 22 },
    { wch: 28 },
    { wch: 15 },
    { wch: 17 },
    { wch: 36 },
    { wch: 10 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 16 },
    { wch: 22 },
    { wch: 13 },
    { wch: 14 },
    { wch: 14 },
    { wch: 10 },
    { wch: 36 }
  ];
  orderSheet['!autofilter'] = {
    ref: `A1:T${Math.max(1, orderRows.length + 1)}`
  };
  XLSX.utils.book_append_sheet(wb, orderSheet, 'Order-Wise Sales');

  // Sheet 2: Daily Sales Summary
  const dailyMap: Record<string, { orders: number; itemsSold: number; revenue: number }> = {};
  sortedOrders.forEach(o => {
    const day = toLocalDateStr(o.createdAt) || 'Unknown';
    if (!dailyMap[day]) dailyMap[day] = { orders: 0, itemsSold: 0, revenue: 0 };
    dailyMap[day].orders += 1;
    dailyMap[day].itemsSold += o.items.reduce((s, it) => s + Number(it.quantity || 1), 0);
    dailyMap[day].revenue += Number(o.total || 0);
  });
  const dailyRows = Object.entries(dailyMap)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, d]) => [date, d.orders, d.itemsSold, round2(d.revenue)]);
  const dailySheet = XLSX.utils.aoa_to_sheet([
    ['Date', 'Orders', 'Items Sold', 'Revenue (INR)'],
    ...dailyRows,
    ['TOTAL', sortedOrders.length, totalQty, totalPaid]
  ]);
  dailySheet['!cols'] = [{ wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 18 }];
  dailySheet['!autofilter'] = { ref: `A1:D${Math.max(1, dailyRows.length + 1)}` };
  XLSX.utils.book_append_sheet(wb, dailySheet, 'Daily Sales');

  // Sheet 3: Monthly Sales Summary
  const monthlyMap: Record<string, { orders: number; itemsSold: number; revenue: number }> = {};
  sortedOrders.forEach(o => {
    const day = toLocalDateStr(o.createdAt);
    const month = day ? day.slice(0, 7) : 'Unknown';
    if (!monthlyMap[month]) monthlyMap[month] = { orders: 0, itemsSold: 0, revenue: 0 };
    monthlyMap[month].orders += 1;
    monthlyMap[month].itemsSold += o.items.reduce((s, it) => s + Number(it.quantity || 1), 0);
    monthlyMap[month].revenue += Number(o.total || 0);
  });
  const monthlyRows = Object.entries(monthlyMap)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([month, m]) => [month, m.orders, m.itemsSold, round2(m.revenue)]);
  const monthlySheet = XLSX.utils.aoa_to_sheet([
    ['Month (YYYY-MM)', 'Orders', 'Items Sold', 'Revenue (INR)'],
    ...monthlyRows,
    ['TOTAL', sortedOrders.length, totalQty, totalPaid]
  ]);
  monthlySheet['!cols'] = [{ wch: 18 }, { wch: 12 }, { wch: 12 }, { wch: 18 }];
  monthlySheet['!autofilter'] = { ref: `A1:D${Math.max(1, monthlyRows.length + 1)}` };
  XLSX.utils.book_append_sheet(wb, monthlySheet, 'Monthly Sales');

  // Sheet 4: Product-Wise Sales Summary (apportioned actual paid revenue)
  const productMap: Record<string, { category: string; quantity: number; revenue: number }> = {};
  sortedOrders.forEach(o => {
    const baseTotal = o.items.reduce(
      (sum, it) => sum + Number(it.product?.price || 0) * Number(it.quantity || 1),
      0
    );
    const paidTotal = Number(o.total || 0);
    o.items.forEach(it => {
      const name = it.product?.name || 'Unknown Product';
      if (!productMap[name]) {
        productMap[name] = { category: it.product?.category || 'software', quantity: 0, revenue: 0 };
      }
      const lineShare =
        o.items.length === 1
          ? paidTotal
          : baseTotal > 0
          ? paidTotal * ((Number(it.product?.price || 0) * Number(it.quantity || 1)) / baseTotal)
          : 0;
      productMap[name].quantity += Number(it.quantity || 1);
      productMap[name].revenue += lineShare;
    });
  });
  const productRows = Object.entries(productMap)
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .map(([name, p]) => [name, p.category, p.quantity, round2(p.revenue)]);
  const productSheet = XLSX.utils.aoa_to_sheet([
    ['Product Name', 'Category', 'Qty Sold', 'Revenue (INR)'],
    ...productRows,
    ['TOTAL', '', totalQty, totalPaid]
  ]);
  productSheet['!cols'] = [{ wch: 38 }, { wch: 14 }, { wch: 12 }, { wch: 18 }];
  productSheet['!autofilter'] = { ref: `A1:D${Math.max(1, productRows.length + 1)}` };
  XLSX.utils.book_append_sheet(wb, productSheet, 'Product-Wise Sales');

  // Sheet 5: Coupon Usage Summary
  const couponMap: Record<string, { count: number; totalDiscount: number }> = {};
  sortedOrders.forEach(o => {
    if (o.couponCode) {
      const code = o.couponCode.toUpperCase().trim();
      if (!couponMap[code]) couponMap[code] = { count: 0, totalDiscount: 0 };
      couponMap[code].count += 1;
      couponMap[code].totalDiscount += Number(o.discount || 0);
    }
  });
  const allCodes = Array.from(
    new Set([...coupons.map(c => c.code.toUpperCase().trim()), ...Object.keys(couponMap)])
  );
  const couponRows = allCodes
    .map(code => [code, couponMap[code]?.count || 0, round2(couponMap[code]?.totalDiscount || 0)])
    .sort((a, b) => Number(b[1]) - Number(a[1]));
  const couponSheet = XLSX.utils.aoa_to_sheet([
    ['Coupon Code', 'Times Used', 'Total Discount (INR)'],
    ...couponRows
  ]);
  couponSheet['!cols'] = [{ wch: 20 }, { wch: 14 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, couponSheet, 'Coupon Usage');

  const rangeSuffix =
    dateFrom || dateTo
      ? `${safeFilePart(dateFrom || 'start')}_to_${safeFilePart(dateTo || 'today')}`
      : 'All_Dates';

  const fileName = `Veera_Computers_Sales_Report_${rangeSuffix}.xlsx`;
  XLSX.writeFile(wb, fileName);
  return fileName;
};
