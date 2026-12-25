/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Coupon, PromoBanner, LicenseKey } from '../types';
import { CATALOG_CATEGORIES, CATALOG_PRODUCTS, CATALOG_VERSION } from './pcdealsCatalog';

export { CATALOG_VERSION };
export const INITIAL_CATEGORIES = CATALOG_CATEGORIES;
export const INITIAL_PRODUCTS = CATALOG_PRODUCTS;

export const INITIAL_COUPONS: Coupon[] = [
  {
    code: 'VEERA20',
    discountType: 'percentage',
    value: 20,
    minSpend: 1500.00,
    expiryDate: '2026-12-31',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    usageLimit: 500,
    active: true,
    usageCount: 0
  },
  {
    code: 'SAVER10',
    discountType: 'percentage',
    value: 10,
    minSpend: 500.00,
    expiryDate: '2026-12-31',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    usageLimit: 500,
    active: true,
    usageCount: 0
  }
];

export const INITIAL_BANNERS: PromoBanner[] = [
  {
    id: 'banner-1',
    title: 'Authentic Software License Keys',
    subtitle: 'Genuine Antivirus, Windows OS, Microsoft Office, Server & Combo Software Licenses.',
    image: '',
    linkText: 'Shop Software Licenses',
    active: true,
    themeColor: 'from-slate-900 to-indigo-950 text-white'
  },
  {
    id: 'banner-2',
    title: 'Antivirus & Internet Security',
    subtitle: 'Quick Heal, Net Protector, K7, Guardian, Kaspersky, ESET & McAfee genuine keys.',
    image: '',
    linkText: 'Explore Antivirus Software',
    active: true,
    themeColor: 'from-neutral-900 to-emerald-950 text-emerald-100'
  }
];

export const INITIAL_LICENSE_KEYS: LicenseKey[] = [];
