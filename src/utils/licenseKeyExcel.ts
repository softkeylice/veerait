/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';
import { LicenseKey, Product } from '../types';

export interface ParsedLicenseKeyRow {
  productId: string;
  productName: string;
  key: string;
  status: 'available' | 'sold';
  matchedBy: 'id' | 'name' | 'default';
}

export interface SpreadsheetParseResult {
  rows: ParsedLicenseKeyRow[];
  skippedEmpty: number;
  skippedDuplicates: number;
  unmatchedProductCount: number;
  totalRows: number;
  sheetName: string;
}

const normalize = (value: unknown): string =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

const cleanCell = (value: unknown): string => String(value ?? '').trim();

const getSoftwareProducts = (products: Product[]): Product[] => {
  const software = products.filter(p => p.category === 'software');
  return [...software].sort((a, b) => {
    const catCompare = (a.brandCategory || '').localeCompare(b.brandCategory || '');
    if (catCompare !== 0) return catCompare;
    return a.name.localeCompare(b.name);
  });
};

/**
 * Generates and downloads a ready-to-fill Excel (.xlsx) template containing
 * every software product currently listed on the website.
 */
export const downloadSampleLicenseKeysExcel = (
  products: Product[],
  licenseKeys: LicenseKey[] = []
): number => {
  const softwareProducts = getSoftwareProducts(products);
  const workbook = XLSX.utils.book_new();

  // Sheet 1: Primary upload sheet pre-populated with all website software products
  const uploadRows: (string | number)[][] = [
    ['Sr. No.', 'Product ID', 'Software Name', 'Category', 'License Key', 'Status', 'Notes'],
    ...softwareProducts.map((p, idx) => [
      idx + 1,
      p.id,
      p.name,
      p.brandCategory || 'Software',
      '',
      'available',
      'Enter key in License Key column (blank rows skipped automatically)'
    ])
  ];

  const uploadSheet = XLSX.utils.aoa_to_sheet(uploadRows);
  uploadSheet['!cols'] = [
    { wch: 8 },
    { wch: 28 },
    { wch: 38 },
    { wch: 28 },
    { wch: 36 },
    { wch: 13 },
    { wch: 52 }
  ];
  uploadSheet['!autofilter'] = {
    ref: `A1:G${Math.max(1, uploadRows.length)}`
  };
  XLSX.utils.book_append_sheet(workbook, uploadSheet, 'Upload Keys');

  // Sheet 2: Complete Software Reference Catalog with live stock counts
  const refRows: (string | number)[][] = [
    ['Sr. No.', 'Product ID', 'Software Name', 'Category', 'Price (INR)', 'MRP (INR)', 'Available Keys', 'Sold Keys'],
    ...softwareProducts.map((p, idx) => {
      const productKeys = licenseKeys.filter(k => k.productId === p.id);
      const avail = productKeys.filter(k => k.status === 'available').length;
      const sold = productKeys.filter(k => k.status === 'sold' || k.status === 'assigned').length;
      return [
        idx + 1,
        p.id,
        p.name,
        p.brandCategory || 'Software',
        p.price || 0,
        p.originalPrice || 0,
        avail,
        sold
      ];
    })
  ];

  const refSheet = XLSX.utils.aoa_to_sheet(refRows);
  refSheet['!cols'] = [
    { wch: 8 },
    { wch: 28 },
    { wch: 38 },
    { wch: 28 },
    { wch: 13 },
    { wch: 13 },
    { wch: 15 },
    { wch: 12 }
  ];
  refSheet['!autofilter'] = {
    ref: `A1:H${Math.max(1, refRows.length)}`
  };
  XLSX.utils.book_append_sheet(workbook, refSheet, 'Software List');

  // Sheet 3: Bilingual Instructions
  const guideRows: string[][] = [
    ['Step', 'Instruction (English / Hinglish)'],
    ['1', 'Open the "Upload Keys" sheet — all website software products are already listed there.'],
    ['2', 'Type or paste each genuine key in the "License Key" column for the matching software row.'],
    ['3', 'Jis software ke liye abhi key nahi hai uska row blank chhod sakte hain — blank rows auto-skip ho jayenge.'],
    ['4', 'Ek hi software ke multiple keys add karne ke liye us software ki row copy karke niche paste karein aur alag key dalein.'],
    ['5', '"Status" column me "available" (default) ya "sold" likh sakte hain.'],
    ['6', 'Save the file (.xlsx or .xls or .csv) and upload it in Admin Panel > Software Keys > Excel Import.'],
    ['7', 'Duplicate keys already present in the pool or repeated in the sheet are skipped automatically.']
  ];
  const guideSheet = XLSX.utils.aoa_to_sheet(guideRows);
  guideSheet['!cols'] = [{ wch: 8 }, { wch: 92 }];
  XLSX.utils.book_append_sheet(workbook, guideSheet, 'Instructions');

  const dateStamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `Veera_Computers_Software_Keys_Sample_${dateStamp}.xlsx`);
  return softwareProducts.length;
};

/**
 * Generates and downloads a CSV template with all website software products.
 */
export const downloadSampleLicenseKeysCsv = (products: Product[]): number => {
  const softwareProducts = getSoftwareProducts(products);
  const escapeCsv = (v: string) => `"${String(v).replace(/"/g, '""')}"`;

  const lines = [
    'Product ID,Software Name,License Key,Status',
    ...softwareProducts.map(p => [escapeCsv(p.id), escapeCsv(p.name), '""', 'available'].join(','))
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `Veera_Computers_Software_Keys_Sample_${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return softwareProducts.length;
};

const matchProduct = (
  rawProductId: string,
  rawProductName: string,
  softwareProducts: Product[],
  defaultProductId: string
): { productId: string; productName: string; matchedBy: 'id' | 'name' | 'default' } => {
  const idNorm = normalize(rawProductId);
  const nameNorm = normalize(rawProductName);

  if (idNorm) {
    const byId = softwareProducts.find(p => normalize(p.id) === idNorm);
    if (byId) return { productId: byId.id, productName: byId.name, matchedBy: 'id' };
    // Also allow people who put software name inside the first column
    const idAsExactName = softwareProducts.find(p => normalize(p.name) === idNorm);
    if (idAsExactName) return { productId: idAsExactName.id, productName: idAsExactName.name, matchedBy: 'name' };
  }

  if (nameNorm) {
    const byExactName = softwareProducts.find(p => normalize(p.name) === nameNorm);
    if (byExactName) return { productId: byExactName.id, productName: byExactName.name, matchedBy: 'name' };
    const byPartialName = softwareProducts.find(
      p => normalize(p.name).includes(nameNorm) || nameNorm.includes(normalize(p.name))
    );
    if (byPartialName) return { productId: byPartialName.id, productName: byPartialName.name, matchedBy: 'name' };
  }

  if (idNorm) {
    const byPartialId = softwareProducts.find(
      p => normalize(p.name).includes(idNorm) || idNorm.includes(normalize(p.name))
    );
    if (byPartialId) return { productId: byPartialId.id, productName: byPartialId.name, matchedBy: 'name' };
  }

  const fallbackProduct =
    softwareProducts.find(p => p.id === defaultProductId) || softwareProducts[0];
  return {
    productId: fallbackProduct?.id || defaultProductId || '',
    productName: fallbackProduct?.name || 'Unknown Product',
    matchedBy: 'default'
  };
};

const findColIndex = (headers: string[], predicates: ((h: string) => boolean)[]): number => {
  for (const predicate of predicates) {
    const idx = headers.findIndex(predicate);
    if (idx !== -1) return idx;
  }
  return -1;
};

/**
 * Parses uploaded .xlsx, .xls, or .csv files into validated, deduplicated license key rows.
 * Skips blank rows (e.g. unfilled software rows from the sample template) cleanly.
 */
export const parseLicenseKeysSpreadsheet = async (
  file: File,
  products: Product[],
  defaultProductId: string,
  existingKeys: LicenseKey[]
): Promise<SpreadsheetParseResult> => {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('No worksheets found inside the uploaded spreadsheet.');
  }

  // Prefer "Upload Keys" sheet if present, otherwise first non-instruction/non-reference sheet
  const preferredSheetName =
    workbook.SheetNames.find(name => normalize(name) === 'upload keys') ||
    workbook.SheetNames.find(
      name => !['instructions', 'software list', 'guide'].includes(normalize(name))
    ) ||
    workbook.SheetNames[0];

  const worksheet = workbook.Sheets[preferredSheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
    header: 1,
    defval: '',
    blankrows: false
  });

  if (!matrix || matrix.length === 0) {
    return {
      rows: [],
      skippedEmpty: 0,
      skippedDuplicates: 0,
      unmatchedProductCount: 0,
      totalRows: 0,
      sheetName: preferredSheetName
    };
  }

  const softwareProducts = getSoftwareProducts(products);
  const existingKeySet = new Set(existingKeys.map(k => normalize(k.key)));
  const seenInUpload = new Set<string>();

  // Detect header row (check first 3 rows in case user added a title line)
  let headerRowIdx = -1;
  for (let i = 0; i < Math.min(3, matrix.length); i++) {
    const cells = (matrix[i] || []).map(c => normalize(c));
    const looksLikeHeader = cells.some(
      c =>
        c.includes('product') ||
        c.includes('software') ||
        c.includes('license') ||
        c === 'key' ||
        c.includes('key string') ||
        c.includes('key code') ||
        c === 'status'
    );
    if (looksLikeHeader) {
      headerRowIdx = i;
      break;
    }
  }

  const hasHeader = headerRowIdx !== -1;
  const startRow = hasHeader ? headerRowIdx + 1 : 0;
  const headers = hasHeader ? (matrix[headerRowIdx] || []).map(c => normalize(c)) : [];

  let productIdCol = -1;
  let productNameCol = -1;
  let keyCol = -1;
  let statusCol = -1;

  if (hasHeader) {
    productIdCol = findColIndex(headers, [
      h => h === 'product id' || h === 'product_id' || h === 'productid' || h === 'sku',
      h => h.includes('product') && h.includes('id')
    ]);
    productNameCol = findColIndex(headers, [
      h => h === 'software name' || h === 'product name' || h === 'software' || h === 'product',
      h => h.includes('software') || (h.includes('product') && !h.includes('id'))
    ]);
    keyCol = findColIndex(headers, [
      h => h === 'license key' || h === 'key' || h === 'license code' || h === 'key string' || h === 'code' || h === 'token',
      h => h.includes('license') || h.includes('key') || h.includes('serial') || h.includes('code')
    ]);
    statusCol = findColIndex(headers, [
      h => h === 'status' || h === 'state',
      h => h.includes('status')
    ]);
  }

  const rows: ParsedLicenseKeyRow[] = [];
  let skippedEmpty = 0;
  let skippedDuplicates = 0;
  let unmatchedProductCount = 0;

  for (let i = startRow; i < matrix.length; i++) {
    const rawRow = matrix[i] || [];
    if (!Array.isArray(rawRow) || rawRow.length === 0) continue;

    let rawProductId = '';
    let rawProductName = '';
    let rawKey = '';
    let rawStatus = 'available';

    if (hasHeader && keyCol !== -1) {
      rawProductId = productIdCol !== -1 ? cleanCell(rawRow[productIdCol]) : '';
      rawProductName = productNameCol !== -1 ? cleanCell(rawRow[productNameCol]) : '';
      rawKey = cleanCell(rawRow[keyCol]);
      rawStatus = statusCol !== -1 ? cleanCell(rawRow[statusCol]) : 'available';
    } else {
      // Fallback for headerless sheets
      const nonEmptyCount = rawRow.filter(c => cleanCell(c) !== '').length;
      if (nonEmptyCount === 0) continue;

      if (rawRow.length === 1 || (nonEmptyCount === 1 && cleanCell(rawRow[0]) !== '')) {
        rawKey = cleanCell(rawRow[0]);
      } else if (rawRow.length >= 4 && /^\d+$/.test(cleanCell(rawRow[0]))) {
        // Matches our template column layout even if header was removed
        rawProductId = cleanCell(rawRow[1]);
        rawProductName = cleanCell(rawRow[2]);
        rawKey = cleanCell(rawRow[4]);
        rawStatus = cleanCell(rawRow[5]) || 'available';
      } else {
        rawProductId = cleanCell(rawRow[0]);
        rawKey = cleanCell(rawRow[1]);
        rawStatus = cleanCell(rawRow[2]) || 'available';
      }
    }

    if (!rawKey) {
      skippedEmpty++;
      continue;
    }

    const keyNorm = normalize(rawKey);
    if (existingKeySet.has(keyNorm) || seenInUpload.has(keyNorm)) {
      skippedDuplicates++;
      continue;
    }
    seenInUpload.add(keyNorm);

    const matched = matchProduct(rawProductId, rawProductName, softwareProducts, defaultProductId);
    if (matched.matchedBy === 'default' && (rawProductId || rawProductName)) {
      unmatchedProductCount++;
    }

    const statusLower = normalize(rawStatus);
    const parsedStatus: 'available' | 'sold' =
      statusLower === 'sold' || statusLower === 'assigned' || statusLower === 'used'
        ? 'sold'
        : 'available';

    rows.push({
      productId: matched.productId,
      productName: matched.productName,
      key: rawKey,
      status: parsedStatus,
      matchedBy: matched.matchedBy
    });
  }

  return {
    rows,
    skippedEmpty,
    skippedDuplicates,
    unmatchedProductCount,
    totalRows: Math.max(0, matrix.length - startRow),
    sheetName: preferredSheetName
  };
};
