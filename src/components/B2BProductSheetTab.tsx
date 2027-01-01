import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import {
  FileSpreadsheet,
  Save,
  RotateCcw,
  Search,
  ChevronDown,
  ChevronRight,
  Download,
  Database,
  AlertTriangle,
  Plus,
  Trash2,
  X,
  CheckCircle2,
  RefreshCw,
  Layers
} from 'lucide-react';
import { Product, DealerSettings } from '../types';
import { getProductCashbackPerKey, getProductCashbackMode, DEFAULT_DEALER_SETTINGS, CashbackDiscountMode } from '../utils/dealerSettings';

interface B2BProductSheetTabProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  dealerSettings?: DealerSettings;
  addNotification: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

interface SheetDraftRow {
  id: string;
  name: string;
  brandCategory: string;
  description: string;
  validity: string;
  usersDevices: string;
  originalPrice: number;
  price: number;
  cashbackRedeemPerKey: number;
  cashbackMode: CashbackDiscountMode;
  stock: number;
  bulkTiers: { quantity: number; discountPercentage: number; price?: number }[];
}

function buildRowFromProduct(p: Product, fallbackCb: number): SheetDraftRow {
  const specs = p.specs || {};
  return {
    id: p.id,
    name: p.name || '',
    brandCategory: p.brandCategory || specs['Category'] || (p.category === 'hardware' ? 'Hardware' : 'Software'),
    description: p.description || '',
    validity: specs['Validity'] || '',
    usersDevices: specs['Users / Devices'] || '',
    originalPrice: Number(p.originalPrice || 0),
    price: Number(p.price || 0),
    cashbackRedeemPerKey: getProductCashbackPerKey(p, fallbackCb),
    cashbackMode: getProductCashbackMode(p),
    stock: Number(p.stock || 0),
    bulkTiers: Array.isArray(p.bulkTiers) ? p.bulkTiers.map(t => ({ ...t })) : []
  };
}

function isRowDifferent(base: SheetDraftRow, draft: SheetDraftRow): boolean {
  if (
    base.name !== draft.name ||
    base.brandCategory !== draft.brandCategory ||
    base.description !== draft.description ||
    base.validity !== draft.validity ||
    base.usersDevices !== draft.usersDevices ||
    Number(base.originalPrice) !== Number(draft.originalPrice) ||
    Number(base.price) !== Number(draft.price) ||
    Number(base.cashbackRedeemPerKey) !== Number(draft.cashbackRedeemPerKey) ||
    base.cashbackMode !== draft.cashbackMode ||
    Number(base.stock) !== Number(draft.stock)
  ) {
    return true;
  }
  const bTiers = JSON.stringify(base.bulkTiers || []);
  const dTiers = JSON.stringify(draft.bulkTiers || []);
  return bTiers !== dTiers;
}

const COL_WIDTHS_STORAGE_KEY = 'veerait_b2b_sheet_col_widths_v2';

const DEFAULT_COL_WIDTHS: number[] = [
  44,  // #
  230, // Product Name
  132, // Category
  132, // Validity / Users
  185, // Details / Description
  90,  // MRP (₹)
  90,  // Offer (₹)
  76,  // Disc (%)
  82,  // Disc (₹)
  96,  // CB Amt (₹)
  112, // CB Mode (Per Key / Flat)
  94,  // Net After CB
  98,  // Dealer CB
  84,  // Prepaid
  148, // Bulk Tiers
  68,  // Stock
  48   // Act
];

const COL_MIN_WIDTHS: number[] = [
  36, 90, 70, 75, 80, 62, 62, 56, 56, 68, 86, 64, 64, 60, 75, 50, 40
];

function loadSavedColWidths(): number[] {
  try {
    const raw = localStorage.getItem(COL_WIDTHS_STORAGE_KEY);
    if (!raw) return [...DEFAULT_COL_WIDTHS];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === DEFAULT_COL_WIDTHS.length) {
      return parsed.map((val, i) => {
        const n = Number(val);
        if (!Number.isFinite(n)) return DEFAULT_COL_WIDTHS[i];
        return Math.max(COL_MIN_WIDTHS[i], Math.min(800, Math.round(n)));
      });
    }
  } catch {
    // ignore storage errors
  }
  return [...DEFAULT_COL_WIDTHS];
}

export default function B2BProductSheetTab({
  products,
  setProducts,
  dealerSettings = DEFAULT_DEALER_SETTINGS,
  addNotification
}: B2BProductSheetTabProps) {
  const fallbackCb = Number(dealerSettings?.cashbackRedeemPerKey ?? 50);
  const dealerPct = Number(dealerSettings?.dealerDiscountPct ?? 20);
  const prepaidPct = dealerSettings?.prepaidDiscountEnabled ? Number(dealerSettings?.prepaidDiscountPct ?? 2) : 0;

  const [drafts, setDrafts] = useState<Record<string, SheetDraftRow>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'software' | 'hardware'>('software');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [cbModeFilter, setCbModeFilter] = useState<'all' | 'cap_100' | 'per_key' | 'flat'>('all');
  const [modifiedOnly, setModifiedOnly] = useState(false);
  const [collapsedCats, setCollapsedCats] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [lastSavedInfo, setLastSavedInfo] = useState<{ count: number; mysql: boolean; time: string } | null>(null);
  const [bulkModalProductId, setBulkModalProductId] = useState<string | null>(null);
  const [colWidths, setColWidths] = useState<number[]>(() => loadSavedColWidths());
  const [resizingColIdx, setResizingColIdx] = useState<number | null>(null);
  const resizeStateRef = useRef<{ colIdx: number; startX: number; startWidth: number } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(COL_WIDTHS_STORAGE_KEY, JSON.stringify(colWidths));
    } catch {
      // ignore storage errors
    }
  }, [colWidths]);

  const handleColResizeStart = useCallback(
    (colIdx: number, e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const startX = e.clientX;
      const startWidth = colWidths[colIdx] ?? DEFAULT_COL_WIDTHS[colIdx];
      resizeStateRef.current = { colIdx, startX, startWidth };
      setResizingColIdx(colIdx);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      const onPointerMove = (moveEvent: PointerEvent) => {
        const st = resizeStateRef.current;
        if (!st) return;
        const delta = moveEvent.clientX - st.startX;
        const minW = COL_MIN_WIDTHS[st.colIdx] ?? 48;
        const nextW = Math.max(minW, Math.min(800, Math.round(st.startWidth + delta)));
        setColWidths(prev => {
          if (prev[st.colIdx] === nextW) return prev;
          const copy = [...prev];
          copy[st.colIdx] = nextW;
          return copy;
        });
      };

      const onPointerUp = () => {
        resizeStateRef.current = null;
        setResizingColIdx(null);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    },
    [colWidths]
  );

  const resetColumnWidth = useCallback((colIdx: number) => {
    setColWidths(prev => {
      const copy = [...prev];
      copy[colIdx] = DEFAULT_COL_WIDTHS[colIdx];
      return copy;
    });
  }, []);

  const resetAllColWidths = useCallback(() => {
    setColWidths([...DEFAULT_COL_WIDTHS]);
    addNotification('Column Widths Reset', 'All columns restored to default Excel widths.', 'info');
  }, [addNotification]);

  const totalTableWidth = useMemo(() => colWidths.reduce((sum, w) => sum + w, 0), [colWidths]);
  const hasCustomWidths = useMemo(
    () => colWidths.some((w, i) => w !== DEFAULT_COL_WIDTHS[i]),
    [colWidths]
  );

  const baseMap = useMemo(() => {
    const map = new Map<string, { product: Product; base: SheetDraftRow }>();
    for (const p of products) {
      map.set(p.id, { product: p, base: buildRowFromProduct(p, fallbackCb) });
    }
    return map;
  }, [products, fallbackCb]);

  const getRow = useCallback(
    (p: Product): SheetDraftRow => {
      if (drafts[p.id]) return drafts[p.id];
      return baseMap.get(p.id)?.base || buildRowFromProduct(p, fallbackCb);
    },
    [drafts, baseMap, fallbackCb]
  );

  const dirtyIds = useMemo(() => {
    const ids: string[] = [];
    for (const [id, draft] of Object.entries(drafts) as Array<[string, SheetDraftRow]>) {
      const entry = baseMap.get(id);
      if (entry && isRowDifferent(entry.base, draft)) {
        ids.push(id);
      }
    }
    return ids;
  }, [drafts, baseMap]);

  const updateField = <K extends keyof SheetDraftRow>(p: Product, field: K, value: SheetDraftRow[K]) => {
    setDrafts(prev => {
      const current = prev[p.id] || baseMap.get(p.id)?.base || buildRowFromProduct(p, fallbackCb);
      const next = { ...current, [field]: value };
      const base = baseMap.get(p.id)?.base;
      if (base && !isRowDifferent(base, next)) {
        const copy = { ...prev };
        delete copy[p.id];
        return copy;
      }
      return { ...prev, [p.id]: next };
    });
  };

  // Editing Discount % recalculates Offer Price from MRP (or MRP from Offer Price if MRP is 0)
  const updateDiscountPct = (p: Product, rawPct: string) => {
    const pct = Math.max(0, Math.min(99, Number(rawPct) || 0));
    const current = getRow(p);
    const mrp = Number(current.originalPrice || 0);
    if (mrp > 0) {
      const nextOffer = Math.max(0, Math.round(mrp * (1 - pct / 100)));
      updateField(p, 'price', nextOffer);
    } else if (current.price > 0 && pct > 0) {
      const nextMrp = Math.round(current.price / (1 - pct / 100));
      updateField(p, 'originalPrice', nextMrp);
    }
  };

  const resetRow = (productId: string) => {
    setDrafts(prev => {
      if (!prev[productId]) return prev;
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
  };

  const resetAll = () => {
    setDrafts({});
    addNotification('Changes Discarded', 'All unsaved spreadsheet edits were reverted.', 'info');
  };

  const allCategories = useMemo(() => {
    const cats = new Set<string>();
    for (const p of products) {
      if (typeFilter !== 'all' && String(p.category || 'software').toLowerCase() !== typeFilter) continue;
      const row = getRow(p);
      cats.add(row.brandCategory || 'General');
    }
    return Array.from(cats).sort((a, b) => a.localeCompare(b));
  }, [products, typeFilter, getRow]);

  const groupedRows = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const groups = new Map<string, Array<{ product: Product; row: SheetDraftRow; isDirty: boolean }>>();

    for (const p of products) {
      const pType = String(p.category || 'software').toLowerCase();
      if (typeFilter !== 'all' && pType !== typeFilter) continue;
      const row = getRow(p);
      const catName = row.brandCategory || 'General';
      if (categoryFilter !== 'all' && catName !== categoryFilter) continue;
      if (cbModeFilter !== 'all' && row.cashbackMode !== cbModeFilter) continue;
      const base = baseMap.get(p.id)?.base;
      const isDirty = base ? isRowDifferent(base, row) : false;
      if (modifiedOnly && !isDirty) continue;
      if (q) {
        const hay = `${row.name} ${catName} ${row.validity} ${row.usersDevices} ${row.description} ${row.cashbackMode} ${p.id}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      const list = groups.get(catName) || [];
      list.push({ product: p, row, isDirty });
      groups.set(catName, list);
    }

    return Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [products, typeFilter, categoryFilter, cbModeFilter, modifiedOnly, searchQuery, getRow, baseMap]);

  const stats = useMemo(() => {
    let total = 0;
    let discSum = 0;
    let discCount = 0;
    let minCb = Infinity;
    let maxCb = 0;
    let flatCount = 0;
    let perKeyCount = 0;
    let cap100Count = 0;
    for (const [, list] of groupedRows) {
      for (const { row } of list) {
        total += 1;
        if (row.cashbackMode === 'flat') flatCount += 1;
        else if (row.cashbackMode === 'cap_100') cap100Count += 1;
        else perKeyCount += 1;
        if (row.originalPrice > row.price && row.originalPrice > 0) {
          discSum += ((row.originalPrice - row.price) / row.originalPrice) * 100;
          discCount += 1;
        }
        minCb = Math.min(minCb, row.cashbackRedeemPerKey);
        maxCb = Math.max(maxCb, row.cashbackRedeemPerKey);
      }
    }
    return {
      total,
      categories: groupedRows.length,
      avgDisc: discCount > 0 ? Math.round((discSum / discCount) * 10) / 10 : 0,
      minCb: minCb === Infinity ? 0 : minCb,
      maxCb,
      flatCount,
      perKeyCount,
      cap100Count
    };
  }, [groupedRows]);

  const toggleAllCollapsed = (collapse: boolean) => {
    const next: Record<string, boolean> = {};
    for (const [cat] of groupedRows) next[cat] = collapse;
    setCollapsedCats(next);
  };

  const handleSaveToLiveSql = async () => {
    if (dirtyIds.length === 0) {
      addNotification('No Changes', 'Edit any cell in the sheet first before saving.', 'info');
      return;
    }

    // Validate numeric inputs
    const payloadUpdates = dirtyIds.map(id => {
      const r = drafts[id];
      return {
        id: r.id,
        name: r.name.trim(),
        brandCategory: r.brandCategory.trim() || 'Software',
        description: r.description,
        validity: r.validity.trim(),
        usersDevices: r.usersDevices.trim(),
        originalPrice: Math.max(0, Math.round((Number(r.originalPrice) || 0) * 100) / 100),
        price: Math.max(0, Math.round((Number(r.price) || 0) * 100) / 100),
        cashbackRedeemPerKey: Math.max(0, Math.round((Number(r.cashbackRedeemPerKey) || 0) * 100) / 100),
        cashbackMode: r.cashbackMode === 'flat' ? 'flat' : r.cashbackMode === 'cap_100' ? 'cap_100' : 'per_key',
        stock: Math.max(0, Math.floor(Number(r.stock) || 0)),
        bulkTiers: (r.bulkTiers || []).map(t => ({
          quantity: Math.max(1, Math.floor(Number(t.quantity) || 1)),
          discountPercentage: Math.max(0, Math.min(99, Number(t.discountPercentage) || 0)),
          price: t.price !== undefined ? Math.max(0, Math.round(Number(t.price) || 0)) : undefined
        }))
      };
    });

    const invalidName = payloadUpdates.find(u => !u.name);
    if (invalidName) {
      addNotification('Validation Error', 'Product Name cannot be empty.', 'error');
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem('session_token') || localStorage.getItem('admin_session_token') || '';
      const csrfToken =
        document.cookie
          .split('; ')
          .find(row => row.startsWith('csrf_token='))
          ?.split('=')[1] ||
        localStorage.getItem('csrf_token') ||
        '';

      const res = await fetch('/api/admin/products/bulk-update-sheet', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({ updates: payloadUpdates })
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        addNotification('Save Failed', data?.error || 'Could not save sheet edits.', 'error');
        return;
      }

      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
      setDrafts({});
      const timeStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      setLastSavedInfo({ count: data.updatedCount || payloadUpdates.length, mysql: Boolean(data.savedToMysql), time: timeStr });
      addNotification(
        data.savedToMysql ? 'Saved to Live Hostinger MySQL' : 'Saved to Store Database',
        `${data.updatedCount || payloadUpdates.length} product(s) updated with Cash Back, Discount & details${data.savedToMysql ? ' directly in live Hostinger SQL' : ''}.`,
        'success'
      );
    } catch {
      addNotification('Network Error', 'Failed to reach server while saving product sheet.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      const XLSX = await import('xlsx');
      const rows: any[] = [];
      let sno = 1;
      const summaryRows: any[] = [];
      groupedRows.forEach(([cat, list], idx) => {
        let minP = Infinity, maxP = 0, minCb = Infinity, maxCb = 0, discSum = 0;
        for (const { row } of list) {
          const mrp = Number(row.originalPrice || 0);
          const offer = Number(row.price || 0);
          const discAmt = mrp > offer && offer > 0 ? Math.round((mrp - offer) * 100) / 100 : 0;
          const discPct = mrp > offer && mrp > 0 ? Math.round(((mrp - offer) / mrp) * 1000) / 10 : 0;
          const cb = Number(row.cashbackRedeemPerKey || 0);
          const netAfterCb = offer > 0 ? Math.max(0, Math.round((offer - cb) * 100) / 100) : 0;
          const dealerEarn = offer > 0 ? Math.round(offer * (dealerPct / 100) * 100) / 100 : 0;
          const prepaidDisc = offer > 0 && prepaidPct > 0 ? Math.round(offer * (prepaidPct / 100) * 100) / 100 : 0;
          const tiersStr =
            row.bulkTiers.length > 0
              ? [...row.bulkTiers]
                  .sort((a, b) => a.quantity - b.quantity)
                  .map(t => `${t.quantity}U: Rs.${t.price ?? Math.round(offer * (1 - (t.discountPercentage || 0) / 100))}`)
                  .join(' | ')
              : offer > 0
              ? `1U: Rs.${offer}`
              : '';

          rows.push({
            'S.No.': sno++,
            'Category': cat,
            'Product Name': row.name,
            'Validity': row.validity,
            'Users / Devices': row.usersDevices,
            'Description': row.description,
            'MRP Price (Rs)': mrp,
            'Offer Price (Rs)': offer,
            'Discount (Rs)': discAmt,
            'Discount (%)': discPct,
            'Cash Back Amt (Rs)': cb,
            'CB Mode': row.cashbackMode === 'flat' ? 'Flat' : row.cashbackMode === 'cap_100' ? 'Cap Rs.100' : 'Per Key',
            'Net Price After CB (Rs)': netAfterCb,
            [`Dealer CB Earned (${dealerPct}%) (Rs)`]: dealerEarn,
            [`Prepaid Discount (${prepaidPct}%) (Rs)`]: prepaidDisc,
            'Bulk Offer Tiers': tiersStr,
            'Stock': row.stock
          });
          if (offer > 0) {
            minP = Math.min(minP, offer);
            maxP = Math.max(maxP, offer);
          }
          minCb = Math.min(minCb, cb);
          maxCb = Math.max(maxCb, cb);
          discSum += discPct;
        }
        summaryRows.push({
          'S.No.': idx + 1,
          'Category': cat,
          'Total Products': list.length,
          'Min Offer Price (Rs)': minP === Infinity ? 0 : minP,
          'Max Offer Price (Rs)': maxP,
          'Min Cash Back / Key (Rs)': minCb === Infinity ? 0 : minCb,
          'Max Cash Back / Key (Rs)': maxCb,
          'Avg Discount (%)': list.length > 0 ? Math.round((discSum / list.length) * 10) / 10 : 0
        });
      });

      const wb = XLSX.utils.book_new();
      const ws1 = XLSX.utils.json_to_sheet(rows);
      ws1['!cols'] = [
        { wch: 6 }, { wch: 18 }, { wch: 44 }, { wch: 12 }, { wch: 16 }, { wch: 36 },
        { wch: 14 }, { wch: 14 }, { wch: 13 }, { wch: 12 }, { wch: 18 }, { wch: 12 }, { wch: 19 },
        { wch: 22 }, { wch: 20 }, { wch: 38 }, { wch: 8 }
      ];
      XLSX.utils.book_append_sheet(wb, ws1, 'Category Product Sheet');
      const ws2 = XLSX.utils.json_to_sheet(summaryRows);
      ws2['!cols'] = [{ wch: 6 }, { wch: 22 }, { wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 20 }, { wch: 20 }, { wch: 16 }];
      XLSX.utils.book_append_sheet(wb, ws2, 'Category Summary');

      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'veerait_b2b_category_sheet.xlsx';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1000);
      addNotification('Excel Exported', `${rows.length} products exported category-wise with live edits.`, 'success');
    } catch {
      const a = document.createElement('a');
      a.href = '/api/store/cashback-excel';
      a.download = 'veerait_software_cashback_list.xlsx';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => document.body.removeChild(a), 500);
    }
  };

  const activeBulkProduct = bulkModalProductId ? products.find(p => p.id === bulkModalProductId) || null : null;
  const activeBulkRow = activeBulkProduct ? getRow(activeBulkProduct) : null;

  return (
    <div className="space-y-4">
      {/* Compact KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Products</span>
          <span className="text-lg font-black text-slate-900 font-mono">{stats.total}</span>
          <span className="text-[10px] text-slate-500 ml-1.5">in {stats.categories} categories</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Avg MRP Discount</span>
          <span className="text-lg font-black text-blue-700 font-mono">{stats.avgDisc}%</span>
          <span className="text-[10px] text-slate-500 ml-1.5">live calc</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Cash Back Mode</span>
          <span className="text-xs font-black text-amber-700 font-mono">{stats.cap100Count} Cap₹100</span>
          <span className="text-xs font-black text-indigo-700 ml-1 font-mono">• {stats.flatCount} Flat</span>
          <span className="text-xs font-black text-emerald-700 ml-1 font-mono">• {stats.perKeyCount} Key</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Dealer / Prepaid Policy</span>
          <span className="text-sm font-black text-slate-900 font-mono">{dealerPct}% CB</span>
          <span className="text-[10px] text-slate-500 ml-1.5">• {prepaidPct}% Prepaid</span>
        </div>
        <div className={`border rounded-xl px-4 py-3 ${dirtyIds.length > 0 ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200'}`}>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Unsaved Edits</span>
          <span className={`text-lg font-black font-mono ${dirtyIds.length > 0 ? 'text-amber-700' : 'text-slate-700'}`}>
            {dirtyIds.length} rows
          </span>
          {lastSavedInfo && dirtyIds.length === 0 && (
            <span className="text-[10px] text-emerald-700 font-semibold ml-1.5">
              Saved {lastSavedInfo.time}
            </span>
          )}
        </div>
      </div>

      {/* Excel Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search product, category, validity..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>

            <select
              value={typeFilter}
              onChange={e => {
                setTypeFilter(e.target.value as any);
                setCategoryFilter('all');
              }}
              className="px-2.5 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="software">Software Keys</option>
              <option value="hardware">Hardware</option>
              <option value="all">All Products</option>
            </select>

            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-[200px]"
            >
              <option value="all">All Categories ({allCategories.length})</option>
              {allCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <select
              value={cbModeFilter}
              onChange={e => setCbModeFilter(e.target.value as 'all' | 'cap_100' | 'per_key' | 'flat')}
              className="px-2.5 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              title="Filter by Wallet / Cash Back discount mode"
            >
              <option value="all">All CB Modes</option>
              <option value="cap_100">Cap ₹100 Only</option>
              <option value="flat">Flat Only</option>
              <option value="per_key">Per Key Only</option>
            </select>

            <button
              type="button"
              onClick={() => setModifiedOnly(v => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                modifiedOnly
                  ? 'bg-amber-100 border-amber-400 text-amber-900'
                  : 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Edited Only ({dirtyIds.length})
            </button>

            <button
              type="button"
              onClick={() => toggleAllCollapsed(false)}
              className="px-2 py-1.5 text-[11px] font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() => toggleAllCollapsed(true)}
              className="px-2 py-1.5 text-[11px] font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Collapse All
            </button>
            {hasCustomWidths && (
              <button
                type="button"
                onClick={resetAllColWidths}
                className="px-2 py-1.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 border border-indigo-200 rounded-lg cursor-pointer"
                title="Reset all column widths to default"
              >
                Reset Widths
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportExcel}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Excel (.xlsx)</span>
            </button>

            {dirtyIds.length > 0 && (
              <button
                type="button"
                disabled={saving}
                onClick={resetAll}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Discard ({dirtyIds.length})</span>
              </button>
            )}

            <button
              type="button"
              disabled={saving || dirtyIds.length === 0}
              onClick={handleSaveToLiveSql}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 text-white rounded-lg text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saving ? 'Saving SQL...' : `Save to Live SQL${dirtyIds.length > 0 ? ` (${dirtyIds.length})` : ''}`}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 border-t border-slate-100 pt-2">
          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>
              <strong>Cap ₹100 Rule:</strong> CB×Qty ≤ ₹100 ho to Per Key (e.g. ₹40×1=₹40, ₹40×2=₹80), aur ₹100 se zyada ho to <strong>Flat ₹100</strong> (e.g. ₹40×3/4/5=₹100). Column border drag karke width adjust karein; save karte hi <strong>live Hostinger MySQL</strong> me update hoga.
            </span>
          </div>
          {lastSavedInfo && (
            <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Last save: {lastSavedInfo.count} rows ({lastSavedInfo.mysql ? 'Hostinger MySQL' : 'Local DB'}) at {lastSavedInfo.time}
            </span>
          )}
        </div>
      </div>

      {/* Category-Wise Excel Grid */}
      <div className="bg-white border border-slate-300 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto max-h-[68vh]">
          <table
            className="border-collapse text-left text-[11px] table-fixed"
            style={{ width: `${totalTableWidth}px`, minWidth: `${totalTableWidth}px` }}
          >
            <colgroup>
              {colWidths.map((w, idx) => (
                <col key={idx} style={{ width: `${w}px` }} />
              ))}
            </colgroup>
            <thead className="sticky top-0 z-20 bg-slate-900 text-slate-100 select-none">
              <tr>
                {[
                  { label: '#', cls: 'text-center px-1.5' },
                  { label: 'Product Name', cls: 'px-2.5' },
                  { label: 'Category', cls: 'px-2' },
                  { label: 'Validity / Users', cls: 'px-2' },
                  { label: 'Details / Description', cls: 'px-2' },
                  { label: 'MRP (₹)', cls: 'text-right px-2' },
                  { label: 'Offer (₹)', cls: 'text-right px-2' },
                  { label: 'Disc (%)', cls: 'text-right px-2' },
                  { label: 'Disc (₹)', cls: 'text-right px-2 bg-slate-800' },
                  { label: 'CB Amt (₹)', cls: 'text-right px-2 bg-emerald-950 text-emerald-200' },
                  { label: 'CB Mode', cls: 'text-center px-2 bg-indigo-950 text-indigo-200' },
                  { label: 'Net After CB', cls: 'text-right px-2 bg-slate-800' },
                  { label: `Dealer CB (${dealerPct}%)`, cls: 'text-right px-2 bg-slate-800' },
                  { label: `Prepaid (${prepaidPct}%)`, cls: 'text-right px-2 bg-slate-800' },
                  { label: 'Bulk Tiers', cls: 'px-2' },
                  { label: 'Stock', cls: 'text-right px-2' },
                  { label: 'Act', cls: 'text-center px-1.5' }
                ].map((col, idx) => (
                  <th
                    key={idx}
                    className={`relative border-r border-slate-700 py-2.5 font-bold overflow-hidden text-ellipsis whitespace-nowrap group ${col.cls}`}
                  >
                    <span className="block truncate">{col.label}</span>
                    <div
                      onPointerDown={e => handleColResizeStart(idx, e)}
                      onDoubleClick={() => resetColumnWidth(idx)}
                      title="Drag to resize column • Double-click to reset"
                      className={`absolute top-0 right-0 h-full w-2.5 -mr-1 cursor-col-resize z-30 flex items-center justify-center touch-none ${
                        resizingColIdx === idx
                          ? 'bg-sky-400/50'
                          : 'hover:bg-sky-400/35'
                      }`}
                    >
                      <span
                        className={`block h-full w-[2px] transition-colors ${
                          resizingColIdx === idx
                            ? 'bg-sky-400'
                            : 'bg-transparent group-hover:bg-slate-400/60'
                        }`}
                      />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groupedRows.length === 0 && (
                <tr>
                  <td colSpan={17} className="px-6 py-12 text-center text-slate-500">
                    <FileSpreadsheet className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold">No products match your filter.</p>
                  </td>
                </tr>
              )}
              {groupedRows.map(([catName, list]) => {
                const isCollapsed = Boolean(collapsedCats[catName]);
                const catAvgDisc = (() => {
                  let s = 0, c = 0;
                  for (const { row } of list) {
                    if (row.originalPrice > row.price && row.originalPrice > 0) {
                      s += ((row.originalPrice - row.price) / row.originalPrice) * 100;
                      c += 1;
                    }
                  }
                  return c > 0 ? Math.round((s / c) * 10) / 10 : 0;
                })();
                const catMinCb = Math.min(...list.map(x => x.row.cashbackRedeemPerKey));
                const catMaxCb = Math.max(...list.map(x => x.row.cashbackRedeemPerKey));
                const catCap100Count = list.filter(x => x.row.cashbackMode === 'cap_100').length;
                const catFlatCount = list.filter(x => x.row.cashbackMode === 'flat').length;
                const catDirtyCount = list.filter(x => x.isDirty).length;

                return (
                  <React.Fragment key={catName}>
                    {/* Category Group Header Row */}
                    <tr
                      onClick={() => setCollapsedCats(prev => ({ ...prev, [catName]: !prev[catName] }))}
                      className="bg-indigo-50/90 hover:bg-indigo-100/80 border-y border-indigo-200 cursor-pointer select-none"
                    >
                      <td colSpan={17} className="px-3 py-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 font-black text-indigo-950 text-xs">
                            {isCollapsed ? (
                              <ChevronRight className="w-4 h-4 text-indigo-600" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-indigo-600" />
                            )}
                            <Layers className="w-3.5 h-3.5 text-indigo-600" />
                            <span>{catName}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-indigo-200 text-indigo-700">
                              {list.length} {list.length === 1 ? 'item' : 'items'}
                            </span>
                            {catCap100Count > 0 && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900">
                                {catCap100Count} Cap ₹100
                              </span>
                            )}
                            {catFlatCount > 0 && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 border border-indigo-300 text-indigo-900">
                                {catFlatCount} Flat
                              </span>
                            )}
                            {catDirtyCount > 0 && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">
                                {catDirtyCount} edited
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-[10px] font-bold text-indigo-900 font-mono">
                            <span>Avg Disc: {catAvgDisc}%</span>
                            <span className="text-emerald-800">CB Amt: ₹{catMinCb}{catMaxCb !== catMinCb ? `–₹${catMaxCb}` : ''}</span>
                          </div>
                        </div>
                      </td>
                    </tr>

                    {/* Product Rows */}
                    {!isCollapsed &&
                      list.map(({ product, row, isDirty }, rowIdx) => {
                        const mrp = Number(row.originalPrice || 0);
                        const offer = Number(row.price || 0);
                        const discAmt = mrp > offer && offer > 0 ? Math.round((mrp - offer) * 100) / 100 : 0;
                        const discPct = mrp > offer && mrp > 0 ? Math.round(((mrp - offer) / mrp) * 1000) / 10 : 0;
                        const cb = Number(row.cashbackRedeemPerKey || 0);
                        const cbWarning = offer > 0 && cb > offer;
                        const netAfterCb = offer > 0 ? Math.max(0, Math.round((offer - cb) * 100) / 100) : 0;
                        const dealerEarn = offer > 0 ? Math.round(offer * (dealerPct / 100) * 100) / 100 : 0;
                        const prepaidDisc = offer > 0 && prepaidPct > 0 ? Math.round(offer * (prepaidPct / 100) * 100) / 100 : 0;

                        const cellInputBase =
                          'w-full bg-transparent px-1.5 py-1 text-[11px] rounded border border-transparent hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:outline-none transition-colors';

                        return (
                          <tr
                            key={product.id}
                            className={`border-b border-slate-200 transition-colors ${
                              isDirty
                                ? 'bg-amber-50/75'
                                : rowIdx % 2 === 0
                                ? 'bg-white hover:bg-slate-50/80'
                                : 'bg-slate-50/45 hover:bg-slate-100/60'
                            }`}
                          >
                            <td className="border-r border-slate-200 px-1.5 py-1 text-center font-mono text-slate-400">
                              {rowIdx + 1}
                            </td>
                            <td className="border-r border-slate-200 px-1 py-0.5">
                              <input
                                type="text"
                                value={row.name}
                                onChange={e => updateField(product, 'name', e.target.value)}
                                className={`${cellInputBase} font-semibold text-slate-900`}
                              />
                            </td>
                            <td className="border-r border-slate-200 px-1 py-0.5">
                              <input
                                type="text"
                                list="b2b-sheet-categories-datalist"
                                value={row.brandCategory}
                                onChange={e => updateField(product, 'brandCategory', e.target.value)}
                                className={`${cellInputBase} text-slate-700`}
                              />
                            </td>
                            <td className="border-r border-slate-200 px-1 py-0.5 space-y-0.5">
                              <input
                                type="text"
                                value={row.validity}
                                placeholder="Validity"
                                onChange={e => updateField(product, 'validity', e.target.value)}
                                className={`${cellInputBase} text-slate-700 py-0.5`}
                              />
                              <input
                                type="text"
                                value={row.usersDevices}
                                placeholder="Users/Devices"
                                onChange={e => updateField(product, 'usersDevices', e.target.value)}
                                className={`${cellInputBase} text-[10px] text-slate-500 py-0.5`}
                              />
                            </td>
                            <td className="border-r border-slate-200 px-1 py-0.5">
                              <input
                                type="text"
                                value={row.description}
                                placeholder="Short details..."
                                onChange={e => updateField(product, 'description', e.target.value)}
                                className={`${cellInputBase} text-slate-600`}
                              />
                            </td>
                            <td className="border-r border-slate-200 px-1 py-0.5">
                              <input
                                type="number"
                                min={0}
                                step="1"
                                value={row.originalPrice}
                                onChange={e => updateField(product, 'originalPrice', Math.max(0, Number(e.target.value) || 0))}
                                className={`${cellInputBase} text-right font-mono text-slate-600`}
                              />
                            </td>
                            <td className="border-r border-slate-200 px-1 py-0.5">
                              <input
                                type="number"
                                min={0}
                                step="1"
                                value={row.price}
                                onChange={e => updateField(product, 'price', Math.max(0, Number(e.target.value) || 0))}
                                className={`${cellInputBase} text-right font-mono font-bold text-slate-900`}
                              />
                            </td>
                            <td className="border-r border-slate-200 px-1 py-0.5">
                              <input
                                type="number"
                                min={0}
                                max={99}
                                step="0.5"
                                value={discPct}
                                onChange={e => updateDiscountPct(product, e.target.value)}
                                className={`${cellInputBase} text-right font-mono text-blue-700 font-bold`}
                              />
                            </td>
                            <td className="border-r border-slate-200 px-2 py-1 text-right font-mono text-slate-500 bg-slate-50/70 overflow-hidden truncate whitespace-nowrap">
                              ₹{discAmt.toLocaleString('en-IN')}
                            </td>
                            <td className={`border-r border-slate-200 px-1 py-0.5 ${cbWarning ? 'bg-red-50' : 'bg-emerald-50/60'}`}>
                              <div className="flex items-center gap-0.5">
                                {cbWarning && (
                                  <span title="Cash Back is higher than Offer Price" className="shrink-0 inline-flex">
                                    <AlertTriangle className="w-3 h-3 text-red-600" />
                                  </span>
                                )}
                                <input
                                  type="number"
                                  min={0}
                                  step="1"
                                  value={row.cashbackRedeemPerKey}
                                  onChange={e =>
                                    updateField(product, 'cashbackRedeemPerKey', Math.max(0, Number(e.target.value) || 0))
                                  }
                                  title={
                                    row.cashbackMode === 'flat'
                                      ? 'Flat Wallet Discount (applied once regardless of quantity)'
                                      : row.cashbackMode === 'cap_100'
                                        ? 'Cap ₹100 Rule: qty × amount if ≤ ₹100, else Flat ₹100'
                                        : 'Per Key Wallet Discount (quantity × amount)'
                                  }
                                  className={`${cellInputBase} text-right font-mono font-black ${
                                    cbWarning ? 'text-red-700' : 'text-emerald-800'
                                  }`}
                                />
                              </div>
                            </td>
                            <td
                              className={`border-r border-slate-200 px-1 py-0.5 ${
                                row.cashbackMode === 'flat'
                                  ? 'bg-indigo-50/80'
                                  : row.cashbackMode === 'cap_100'
                                    ? 'bg-amber-50/80'
                                    : 'bg-emerald-50/40'
                              }`}
                            >
                              <select
                                value={row.cashbackMode}
                                onChange={e => {
                                  const val = e.target.value;
                                  updateField(
                                    product,
                                    'cashbackMode',
                                    val === 'flat' ? 'flat' : val === 'cap_100' ? 'cap_100' : 'per_key'
                                  );
                                }}
                                title="Cap ₹100: qty × CB up to ₹100, else Flat ₹100 • Flat: always 1× CB • Per Key: always qty × CB"
                                className={`w-full px-1 py-1 text-[10.5px] font-bold rounded border focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer ${
                                  row.cashbackMode === 'flat'
                                    ? 'bg-indigo-100/90 border-indigo-300 text-indigo-900'
                                    : row.cashbackMode === 'cap_100'
                                      ? 'bg-amber-100/90 border-amber-300 text-amber-900'
                                      : 'bg-emerald-100/80 border-emerald-300 text-emerald-900'
                                }`}
                              >
                                <option value="cap_100">Cap ₹100</option>
                                <option value="flat">Flat</option>
                                <option value="per_key">Per Key</option>
                              </select>
                            </td>
                            <td className="border-r border-slate-200 px-2 py-1 text-right font-mono font-bold text-slate-800 bg-slate-50/70 overflow-hidden truncate whitespace-nowrap">
                              ₹{netAfterCb.toLocaleString('en-IN')}
                            </td>
                            <td className="border-r border-slate-200 px-2 py-1 text-right font-mono text-indigo-700 bg-slate-50/70 overflow-hidden truncate whitespace-nowrap">
                              ₹{dealerEarn.toLocaleString('en-IN')}
                            </td>
                            <td className="border-r border-slate-200 px-2 py-1 text-right font-mono text-slate-600 bg-slate-50/70 overflow-hidden truncate whitespace-nowrap">
                              ₹{prepaidDisc.toLocaleString('en-IN')}
                            </td>
                            <td className="border-r border-slate-200 px-1.5 py-1">
                              <button
                                type="button"
                                onClick={() => setBulkModalProductId(product.id)}
                                className="w-full text-left px-1.5 py-1 rounded border border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/60 text-[10px] font-mono text-slate-700 truncate cursor-pointer"
                                title="Click to edit bulk offer tiers"
                              >
                                {row.bulkTiers.length > 0
                                  ? [...row.bulkTiers]
                                      .sort((a, b) => a.quantity - b.quantity)
                                      .map(t => `${t.quantity}U:₹${t.price ?? Math.round(offer * (1 - (t.discountPercentage || 0) / 100))}`)
                                      .join(' | ')
                                  : '+ Add tiers'}
                              </button>
                            </td>
                            <td className="border-r border-slate-200 px-1 py-0.5">
                              <input
                                type="number"
                                min={0}
                                step="1"
                                value={row.stock}
                                onChange={e => updateField(product, 'stock', Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                                className={`${cellInputBase} text-right font-mono text-slate-700`}
                              />
                            </td>
                            <td className="px-1 py-1 text-center">
                              {isDirty ? (
                                <button
                                  type="button"
                                  onClick={() => resetRow(product.id)}
                                  title="Undo row changes"
                                  className="p-1 text-amber-700 hover:bg-amber-200/70 rounded cursor-pointer"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Category suggestions datalist */}
      <datalist id="b2b-sheet-categories-datalist">
        {allCategories.map(cat => (
          <option key={cat} value={cat} />
        ))}
      </datalist>

      {/* Bulk Offer Tiers Mini Editor Modal */}
      {activeBulkProduct && activeBulkRow && (
        <div className="fixed inset-0 z-[1100] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider">Bulk Offer Tiers</h4>
                <p className="text-[11px] text-slate-300 truncate max-w-sm">{activeBulkRow.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setBulkModalProductId(null)}
                className="p-1 text-slate-300 hover:text-white rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="text-[11px] text-slate-600">
                Base Offer Price: <strong className="font-mono text-slate-900">₹{activeBulkRow.price.toLocaleString('en-IN')}</strong>
              </div>
              {activeBulkRow.bulkTiers.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">No bulk tiers added yet.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {activeBulkRow.bulkTiers.map((tier, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 border border-slate-200 rounded-lg p-2">
                      <div className="col-span-3">
                        <label className="text-[9px] font-bold uppercase text-slate-400 block">Qty (Units)</label>
                        <input
                          type="number"
                          min={1}
                          value={tier.quantity}
                          onChange={e => {
                            const next = activeBulkRow.bulkTiers.map((t, i) =>
                              i === idx ? { ...t, quantity: Math.max(1, Math.floor(Number(e.target.value) || 1)) } : t
                            );
                            updateField(activeBulkProduct, 'bulkTiers', next);
                          }}
                          className="w-full px-2 py-1 text-xs font-mono border border-slate-300 rounded bg-white"
                        />
                      </div>
                      <div className="col-span-4">
                        <label className="text-[9px] font-bold uppercase text-slate-400 block">Unit Price (₹)</label>
                        <input
                          type="number"
                          min={0}
                          value={tier.price ?? Math.round(activeBulkRow.price * (1 - (tier.discountPercentage || 0) / 100))}
                          onChange={e => {
                            const newPrice = Math.max(0, Math.round(Number(e.target.value) || 0));
                            const pct =
                              activeBulkRow.price > 0
                                ? Math.max(0, Math.round(((activeBulkRow.price - newPrice) / activeBulkRow.price) * 1000) / 10)
                                : 0;
                            const next = activeBulkRow.bulkTiers.map((t, i) =>
                              i === idx ? { ...t, price: newPrice, discountPercentage: pct } : t
                            );
                            updateField(activeBulkProduct, 'bulkTiers', next);
                          }}
                          className="w-full px-2 py-1 text-xs font-mono font-bold border border-slate-300 rounded bg-white"
                        />
                      </div>
                      <div className="col-span-3">
                        <label className="text-[9px] font-bold uppercase text-slate-400 block">Disc (%)</label>
                        <input
                          type="number"
                          min={0}
                          max={99}
                          step="0.5"
                          value={tier.discountPercentage}
                          onChange={e => {
                            const pct = Math.max(0, Math.min(99, Number(e.target.value) || 0));
                            const newPrice = Math.round(activeBulkRow.price * (1 - pct / 100));
                            const next = activeBulkRow.bulkTiers.map((t, i) =>
                              i === idx ? { ...t, discountPercentage: pct, price: newPrice } : t
                            );
                            updateField(activeBulkProduct, 'bulkTiers', next);
                          }}
                          className="w-full px-2 py-1 text-xs font-mono text-blue-700 border border-slate-300 rounded bg-white"
                        />
                      </div>
                      <div className="col-span-2 flex justify-end pt-3">
                        <button
                          type="button"
                          onClick={() => {
                            const next = activeBulkRow.bulkTiers.filter((_, i) => i !== idx);
                            updateField(activeBulkProduct, 'bulkTiers', next);
                          }}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    const lastQty = activeBulkRow.bulkTiers.reduce((m, t) => Math.max(m, t.quantity), 0);
                    const nextQty = lastQty === 0 ? 5 : lastQty + 5;
                    const next = [
                      ...activeBulkRow.bulkTiers,
                      { quantity: nextQty, discountPercentage: 5, price: Math.round(activeBulkRow.price * 0.95) }
                    ];
                    updateField(activeBulkProduct, 'bulkTiers', next);
                  }}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Tier</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBulkModalProductId(null)}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
              <p className="text-[10px] text-slate-500">
                After clicking Done, press <strong>Save to Live SQL</strong> in the sheet toolbar to persist changes to Hostinger MySQL.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
