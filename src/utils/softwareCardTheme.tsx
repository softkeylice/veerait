/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Product } from '../types';
import { ShoppingCart, Laptop, ShieldCheck, Clock, Server } from 'lucide-react';

export interface BoxAppItem {
  code: string;
  label: string;
  bg: string;
  accent?: string;
}

export interface SoftwareCardTheme {
  // Brand header (top-left)
  brandKind: 'microsoft' | 'quickheal' | 'k7' | 'guardian' | 'netprotector' | 'kaspersky' | 'eset' | 'mcafee' | 'veera';
  brandName: string;
  // Top-right platform pill & device line
  platformBadge: string;
  deviceLine: string;
  // Exact 3-line bold retail box typography
  titleLine1: string; // Dark charcoal (e.g. "Office")
  titleLine2: string; // Brand accent color (e.g. "Home & Business")
  titleLine3: string; // Dark charcoal version/year (e.g. "2024")
  accentHex: string;
  secondaryHex: string;
  deepHex: string;
  platformHex: string;
  // Left spine copy
  spineTitle: string;
  spineAccent: string;
  spineYear: string;
  // Included apps / modules list (bottom-left vertical stack)
  apps: BoxAppItem[];
  // Hero 3D emblem on bottom-right
  heroKind:
    | 'office'
    | 'm365'
    | 'win11'
    | 'win10'
    | 'project'
    | 'visio'
    | 'vs'
    | 'server22'
    | 'server25'
    | 'qh'
    | 'k7'
    | 'guardian'
    | 'np'
    | 'kaspersky'
    | 'eset'
    | 'mcafee'
    | 'af'
    | 'combo'
    | 'renewal'
    | 'rma'
    | 'quote';
  // Bottom 2-column footer (exact retail box layout)
  footerLeftIcon: 'cart' | 'shield' | 'clock';
  footerLeftLine1: string;
  footerLeftLine2: string;
  footerRightIcon: 'laptop' | 'server';
  footerRightLine1: string;
  footerRightLine2: string;
  // Surrounding catalog card styling (kept clean & cohesive)
  cardBgClass: string;
  cardBorderClass: string;
  namePatchClass: string;
  nameTextClass: string;
  hoverShadowClass: string;
  boxShadowColor: string;
  stageBgClass: string;
}

type CardSurfaceKey =
  | 'blue'
  | 'sky'
  | 'orange'
  | 'red'
  | 'green'
  | 'indigo'
  | 'purple'
  | 'teal'
  | 'amber'
  | 'slate';

const SURFACES: Record<
  CardSurfaceKey,
  Pick<
    SoftwareCardTheme,
    | 'cardBgClass'
    | 'cardBorderClass'
    | 'namePatchClass'
    | 'nameTextClass'
    | 'hoverShadowClass'
    | 'boxShadowColor'
    | 'stageBgClass'
  >
> = {
  blue: {
    cardBgClass: 'bg-gradient-to-b from-[#f7fbff] via-white to-[#eef5ff]',
    cardBorderClass: 'border-blue-100/90 hover:border-blue-300',
    namePatchClass: 'bg-gradient-to-b from-blue-50 to-blue-100/70 border-blue-200/80',
    nameTextClass: 'text-[#0b3a78] group-hover:text-blue-700',
    hoverShadowClass: 'hover:shadow-[0_18px_36px_-14px_rgba(0,103,184,0.28)]',
    boxShadowColor: 'rgba(15, 23, 42, 0.22)',
    stageBgClass: 'bg-gradient-to-b from-[#ffffff] via-[#f8fafc] to-[#eef2f7]',
  },
  sky: {
    cardBgClass: 'bg-gradient-to-b from-[#f5fbff] via-white to-[#eaf5ff]',
    cardBorderClass: 'border-sky-100/90 hover:border-sky-300',
    namePatchClass: 'bg-gradient-to-b from-sky-50 to-sky-100/70 border-sky-200/80',
    nameTextClass: 'text-[#07416b] group-hover:text-sky-700',
    hoverShadowClass: 'hover:shadow-[0_18px_36px_-14px_rgba(2,132,199,0.28)]',
    boxShadowColor: 'rgba(15, 23, 42, 0.22)',
    stageBgClass: 'bg-gradient-to-b from-[#ffffff] via-[#f8fbfd] to-[#ebf2f8]',
  },
  orange: {
    cardBgClass: 'bg-gradient-to-b from-[#fffaf6] via-white to-[#fff1e6]',
    cardBorderClass: 'border-orange-100/90 hover:border-orange-300',
    namePatchClass: 'bg-gradient-to-b from-orange-50 to-orange-100/70 border-orange-200/80',
    nameTextClass: 'text-[#7c2d12] group-hover:text-orange-700',
    hoverShadowClass: 'hover:shadow-[0_18px_36px_-14px_rgba(216,59,1,0.25)]',
    boxShadowColor: 'rgba(15, 23, 42, 0.22)',
    stageBgClass: 'bg-gradient-to-b from-[#ffffff] via-[#fcfaf8] to-[#f3efeb]',
  },
  red: {
    cardBgClass: 'bg-gradient-to-b from-[#fff8f8] via-white to-[#ffecee]',
    cardBorderClass: 'border-rose-100/90 hover:border-rose-300',
    namePatchClass: 'bg-gradient-to-b from-rose-50 to-rose-100/70 border-rose-200/80',
    nameTextClass: 'text-[#881337] group-hover:text-rose-700',
    hoverShadowClass: 'hover:shadow-[0_18px_36px_-14px_rgba(225,29,72,0.25)]',
    boxShadowColor: 'rgba(15, 23, 42, 0.22)',
    stageBgClass: 'bg-gradient-to-b from-[#ffffff] via-[#fcf9fa] to-[#f3edf0]',
  },
  green: {
    cardBgClass: 'bg-gradient-to-b from-[#f5fcf8] via-white to-[#e9f7ef]',
    cardBorderClass: 'border-emerald-100/90 hover:border-emerald-300',
    namePatchClass: 'bg-gradient-to-b from-emerald-50 to-emerald-100/70 border-emerald-200/80',
    nameTextClass: 'text-[#14532d] group-hover:text-emerald-700',
    hoverShadowClass: 'hover:shadow-[0_18px_36px_-14px_rgba(33,115,70,0.25)]',
    boxShadowColor: 'rgba(15, 23, 42, 0.22)',
    stageBgClass: 'bg-gradient-to-b from-[#ffffff] via-[#f8fcf9] to-[#ecf3ef]',
  },
  indigo: {
    cardBgClass: 'bg-gradient-to-b from-[#f6f7ff] via-white to-[#ecefff]',
    cardBorderClass: 'border-indigo-100/90 hover:border-indigo-300',
    namePatchClass: 'bg-gradient-to-b from-indigo-50 to-indigo-100/70 border-indigo-200/80',
    nameTextClass: 'text-[#283573] group-hover:text-indigo-700',
    hoverShadowClass: 'hover:shadow-[0_18px_36px_-14px_rgba(57,85,163,0.26)]',
    boxShadowColor: 'rgba(15, 23, 42, 0.22)',
    stageBgClass: 'bg-gradient-to-b from-[#ffffff] via-[#f8f9fc] to-[#edf0f7]',
  },
  purple: {
    cardBgClass: 'bg-gradient-to-b from-[#faf6ff] via-white to-[#f2ebff]',
    cardBorderClass: 'border-purple-100/90 hover:border-purple-300',
    namePatchClass: 'bg-gradient-to-b from-purple-50 to-purple-100/70 border-purple-200/80',
    nameTextClass: 'text-[#4c1d6e] group-hover:text-purple-700',
    hoverShadowClass: 'hover:shadow-[0_18px_36px_-14px_rgba(104,33,122,0.26)]',
    boxShadowColor: 'rgba(15, 23, 42, 0.22)',
    stageBgClass: 'bg-gradient-to-b from-[#ffffff] via-[#faf8fc] to-[#f0edf5]',
  },
  teal: {
    cardBgClass: 'bg-gradient-to-b from-[#f4fcfc] via-white to-[#e6f7f6]',
    cardBorderClass: 'border-teal-100/90 hover:border-teal-300',
    namePatchClass: 'bg-gradient-to-b from-teal-50 to-teal-100/70 border-teal-200/80',
    nameTextClass: 'text-[#134e4a] group-hover:text-teal-700',
    hoverShadowClass: 'hover:shadow-[0_18px_36px_-14px_rgba(13,148,136,0.25)]',
    boxShadowColor: 'rgba(15, 23, 42, 0.22)',
    stageBgClass: 'bg-gradient-to-b from-[#ffffff] via-[#f7fbfb] to-[#eaf2f2]',
  },
  amber: {
    cardBgClass: 'bg-gradient-to-b from-[#fffcf5] via-white to-[#fff5df]',
    cardBorderClass: 'border-amber-100/90 hover:border-amber-300',
    namePatchClass: 'bg-gradient-to-b from-amber-50 to-amber-100/70 border-amber-200/80',
    nameTextClass: 'text-[#78350f] group-hover:text-amber-700',
    hoverShadowClass: 'hover:shadow-[0_18px_36px_-14px_rgba(217,119,6,0.24)]',
    boxShadowColor: 'rgba(15, 23, 42, 0.22)',
    stageBgClass: 'bg-gradient-to-b from-[#ffffff] via-[#fcfbf7] to-[#f4f1ea]',
  },
  slate: {
    cardBgClass: 'bg-gradient-to-b from-[#f8fafc] via-white to-[#eef2f6]',
    cardBorderClass: 'border-slate-200 hover:border-slate-400',
    namePatchClass: 'bg-gradient-to-b from-slate-100 to-slate-200/60 border-slate-300/80',
    nameTextClass: 'text-slate-900 group-hover:text-blue-700',
    hoverShadowClass: 'hover:shadow-[0_18px_36px_-14px_rgba(30,41,59,0.24)]',
    boxShadowColor: 'rgba(15, 23, 42, 0.22)',
    stageBgClass: 'bg-gradient-to-b from-[#ffffff] via-[#f7f9fc] to-[#ebeff5]',
  },
};

function makeTheme(
  surface: CardSurfaceKey,
  cfg: Omit<
    SoftwareCardTheme,
    | 'cardBgClass'
    | 'cardBorderClass'
    | 'namePatchClass'
    | 'nameTextClass'
    | 'hoverShadowClass'
    | 'boxShadowColor'
    | 'stageBgClass'
  >
): SoftwareCardTheme {
  return { ...SURFACES[surface], ...cfg };
}

// Authentic Office Suite app icon stacks (Word, Excel, PowerPoint, Outlook, OneNote, Access)
const OFFICE_HB_APPS: BoxAppItem[] = [
  { code: 'W', label: 'Word', bg: '#185abd', accent: '#41a5ee' },
  { code: 'X', label: 'Excel', bg: '#107c41', accent: '#33c481' },
  { code: 'P', label: 'PowerPoint', bg: '#d24726', accent: '#ff8f6b' },
  { code: 'O', label: 'Outlook', bg: '#0078d4', accent: '#50e6ff' },
  { code: 'N', label: 'OneNote', bg: '#7719aa', accent: '#c07be8' },
];

const OFFICE_PRO_APPS: BoxAppItem[] = [
  { code: 'W', label: 'Word', bg: '#185abd', accent: '#41a5ee' },
  { code: 'X', label: 'Excel', bg: '#107c41', accent: '#33c481' },
  { code: 'P', label: 'PowerPoint', bg: '#d24726', accent: '#ff8f6b' },
  { code: 'O', label: 'Outlook', bg: '#0078d4', accent: '#50e6ff' },
  { code: 'A', label: 'Access', bg: '#a4373a', accent: '#e08095' },
];

const OFFICE_365_APPS: BoxAppItem[] = [
  { code: 'W', label: 'Word', bg: '#185abd', accent: '#41a5ee' },
  { code: 'X', label: 'Excel', bg: '#107c41', accent: '#33c481' },
  { code: 'P', label: 'PowerPoint', bg: '#d24726', accent: '#ff8f6b' },
  { code: 'O', label: 'Outlook', bg: '#0078d4', accent: '#50e6ff' },
  { code: 'C', label: 'OneDrive', bg: '#0364b8', accent: '#28a8ea' },
];

const AV_APPS = (accent: string, deep: string): BoxAppItem[] => [
  { code: 'AV', label: 'AntiVirus', bg: deep, accent },
  { code: 'RW', label: 'Ransomware', bg: '#0f172a', accent },
  { code: 'WS', label: 'Web Shield', bg: '#0369a1', accent: '#38bdf8' },
  { code: 'SB', label: 'Safe Bank', bg: '#047857', accent: '#34d399' },
  { code: 'US', label: 'USB Guard', bg: '#b45309', accent: '#fbbf24' },
];

const WIN_APPS: BoxAppItem[] = [
  { code: 'DF', label: 'Defender', bg: '#0067b8', accent: '#50e6ff' },
  { code: 'BL', label: 'BitLocker', bg: '#1e3a8a', accent: '#60a5fa' },
  { code: 'RD', label: 'Remote PC', bg: '#0284c7', accent: '#7dd3fc' },
  { code: 'HV', label: 'Hyper-V', bg: '#0f766e', accent: '#2dd4bf' },
];

const SERVER_APPS: BoxAppItem[] = [
  { code: 'AD', label: 'Active Dir', bg: '#1e40af', accent: '#60a5fa' },
  { code: 'HV', label: 'Hyper-V', bg: '#0f766e', accent: '#2dd4bf' },
  { code: 'ST', label: 'Storage', bg: '#334155', accent: '#94a3b8' },
  { code: 'SC', label: 'Security', bg: '#0369a1', accent: '#38bdf8' },
];

export function getSoftwareCardTheme(product: Product): SoftwareCardTheme {
  const n = (product.name || '').toLowerCase();
  const cat = (product.brandCategory || '').toLowerCase();
  const usersMatch = n.match(/(\d+)\s*(?:users?|pcs?|devices?)/i);
  const yearsMatch = n.match(/(\d+)\s*(?:years?|yrs?)/i);
  const userNum = usersMatch ? usersMatch[1] : '1';
  const yearNum = yearsMatch ? yearsMatch[1] : '1';
  const userUnitText = n.includes('device')
    ? `${userNum} Device${userNum === '1' ? '' : 's'}`
    : n.includes('pc')
      ? `${userNum} PC${userNum === '1' ? '' : 's'}`
      : `${userNum} User${userNum === '1' ? '' : 's'}`;
  const yearShort = yearsMatch ? `${yearNum}Y` : n.includes('lifetime') ? 'Life' : '1Y';
  const yearFull = yearsMatch ? `${yearNum} Year${yearNum === '1' ? '' : 's'}` : 'Lifetime';
  const isRenewal = n.includes('renewal') || n.includes('upgrade');

  // =========================================================================
  // 0. SUPER SAVER COMBO BUNDLES (check BEFORE individual brands!)
  // =========================================================================
  if (cat === 'super saver combo' || n.includes('+')) {
    const isOff21 = n.includes('21') || n.includes('2021');
    const isWin11 = n.includes('11');
    const isPhone = n.includes('phone');
    const isAV = n.includes('quick heal') || n.includes('k7') || n.includes('np');
    const avLabel = n.includes('quick heal')
      ? (n.includes('total') ? 'QH Total' : 'QH Pro')
      : n.includes('k7')
        ? 'K7 Total'
        : n.includes('np')
          ? 'NP Total'
          : (isOff21 ? 'Office 2021' : 'Office 2019');
    return makeTheme(isAV ? 'amber' : 'indigo', {
      brandKind: 'microsoft',
      brandName: 'Combo Pack',
      platformBadge: 'Super Saver',
      deviceLine: isPhone ? 'Phone Act.' : '1 PC • Bundle',
      titleLine1: isWin11 ? 'Win 11 Pro' : 'Win 10 Pro',
      titleLine2: `+ ${avLabel}`,
      titleLine3: isPhone ? 'Offline' : 'Combo Pack',
      accentHex: isAV ? '#d97706' : '#4338ca',
      secondaryHex: '#f59e0b',
      deepHex: isAV ? '#92400e' : '#312e81',
      platformHex: isAV ? '#d97706' : '#4338ca',
      spineTitle: isWin11 ? 'Win 11' : 'Win 10',
      spineAccent: '+ Combo',
      spineYear: isAV ? 'AV' : (isOff21 ? '2021' : '2019'),
      apps: isAV ? AV_APPS('#fbbf24', '#d97706') : OFFICE_PRO_APPS,
      heroKind: 'combo',
      footerLeftIcon: 'cart',
      footerLeftLine1: '2-in-1 Bundle',
      footerLeftLine2: 'value license',
      footerRightIcon: 'laptop',
      footerRightLine1: 'For 1 PC',
      footerRightLine2: 'Instant Delivery',
    });
  }

  // =========================================================================
  // 1. MICROSOFT OFFICE (all editions incl. 2016 Bind & 365 Family)
  // =========================================================================
  if (n.includes('office')) {
    if (n.includes('365')) {
      const isFamily = n.includes('family') || n.includes('6 device');
      return makeTheme('purple', {
        brandKind: 'microsoft',
        brandName: 'Microsoft',
        platformBadge: 'Win / Mac',
        deviceLine: isFamily ? '6 Devices' : '5 Devices',
        titleLine1: 'Microsoft',
        titleLine2: isFamily ? '365 Family' : 'Office',
        titleLine3: isFamily ? '6 Devices' : '365',
        accentHex: '#68217a',
        secondaryHex: '#0078d4',
        deepHex: '#4c1d6e',
        platformHex: '#5c2d91',
        spineTitle: 'Microsoft',
        spineAccent: isFamily ? '365 Family' : 'Office',
        spineYear: '365',
        apps: OFFICE_365_APPS,
        heroKind: 'm365',
        footerLeftIcon: 'clock',
        footerLeftLine1: '1 Year',
        footerLeftLine2: 'subscription',
        footerRightIcon: 'laptop',
        footerRightLine1: 'For 5 Devices',
        footerRightLine2: 'Win, Mac, iOS, Android',
      });
    }

    if (n.includes('2024') && (n.includes('home') || n.includes('hb'))) {
      return makeTheme('blue', {
        brandKind: 'microsoft',
        brandName: 'Microsoft',
        platformBadge: 'Win / Mac',
        deviceLine: '1 Device',
        titleLine1: 'Office',
        titleLine2: 'Home & Business',
        titleLine3: '2024',
        accentHex: '#0067b8',
        secondaryHex: '#ff6a00',
        deepHex: '#004e8c',
        platformHex: '#0067b8',
        spineTitle: 'Office',
        spineAccent: 'Home & Business',
        spineYear: '2024',
        apps: OFFICE_HB_APPS,
        heroKind: 'office',
        footerLeftIcon: 'cart',
        footerLeftLine1: 'One-time',
        footerLeftLine2: 'purchase',
        footerRightIcon: 'laptop',
        footerRightLine1: 'For 1 Device',
        footerRightLine2: 'Windows 10+ or Mac',
      });
    }

    if (n.includes('mac') && (n.includes('home') || n.includes('hb'))) {
      return makeTheme('orange', {
        brandKind: 'microsoft',
        brandName: 'Microsoft',
        platformBadge: 'Mac',
        deviceLine: '1 Mac',
        titleLine1: 'Office',
        titleLine2: 'Home & Business',
        titleLine3: '2021',
        accentHex: '#0067b8',
        secondaryHex: '#e85d04',
        deepHex: '#1f2937',
        platformHex: '#334155',
        spineTitle: 'Office',
        spineAccent: 'Home & Business',
        spineYear: '2021 Mac',
        apps: OFFICE_HB_APPS,
        heroKind: 'office',
        footerLeftIcon: 'cart',
        footerLeftLine1: 'One-time',
        footerLeftLine2: 'bind key',
        footerRightIcon: 'laptop',
        footerRightLine1: 'For 1 Mac',
        footerRightLine2: 'macOS supported',
      });
    }

    if (n.includes('2019')) {
      return makeTheme('orange', {
        brandKind: 'microsoft',
        brandName: 'Microsoft',
        platformBadge: 'Windows',
        deviceLine: '1 PC',
        titleLine1: 'Office',
        titleLine2: 'Professional Plus',
        titleLine3: '2019',
        accentHex: '#d83b01',
        secondaryHex: '#ff8c00',
        deepHex: '#a52a00',
        platformHex: '#0067b8',
        spineTitle: 'Office',
        spineAccent: 'Prof. Plus',
        spineYear: '2019',
        apps: OFFICE_PRO_APPS,
        heroKind: 'office',
        footerLeftIcon: 'cart',
        footerLeftLine1: 'One-time',
        footerLeftLine2: 'online key',
        footerRightIcon: 'laptop',
        footerRightLine1: 'For 1 PC',
        footerRightLine2: 'Windows 10 or later',
      });
    }

    if (n.includes('phone')) {
      return makeTheme('amber', {
        brandKind: 'microsoft',
        brandName: 'Microsoft',
        platformBadge: 'Windows',
        deviceLine: '1 PC',
        titleLine1: 'Office',
        titleLine2: 'Professional Plus',
        titleLine3: '2021',
        accentHex: '#c2410c',
        secondaryHex: '#f59e0b',
        deepHex: '#9a3412',
        platformHex: '#0067b8',
        spineTitle: 'Office',
        spineAccent: 'Pro Plus Phone',
        spineYear: '2021',
        apps: OFFICE_PRO_APPS,
        heroKind: 'office',
        footerLeftIcon: 'cart',
        footerLeftLine1: 'Phone',
        footerLeftLine2: 'activation',
        footerRightIcon: 'laptop',
        footerRightLine1: 'For 1 PC',
        footerRightLine2: 'Lifetime validity',
      });
    }

    if (n.includes('bind')) {
      return makeTheme('red', {
        brandKind: 'microsoft',
        brandName: 'Microsoft',
        platformBadge: 'Windows',
        deviceLine: '1 PC',
        titleLine1: 'Office',
        titleLine2: 'Pro Plus Bind',
        titleLine3: '2021',
        accentHex: '#b91c1c',
        secondaryHex: '#f97316',
        deepHex: '#7f1d1d',
        platformHex: '#0067b8',
        spineTitle: 'Office',
        spineAccent: 'Pro Plus Bind',
        spineYear: '2021',
        apps: OFFICE_PRO_APPS,
        heroKind: 'office',
        footerLeftIcon: 'cart',
        footerLeftLine1: 'Account bind',
        footerLeftLine2: 'lifetime key',
        footerRightIcon: 'laptop',
        footerRightLine1: 'For 1 PC',
        footerRightLine2: 'Windows 10 or later',
      });
    }

    // Default: Office 2021 Pro Plus Online
    return makeTheme('orange', {
      brandKind: 'microsoft',
      brandName: 'Microsoft',
      platformBadge: 'Windows',
      deviceLine: '1 PC',
      titleLine1: 'Office',
      titleLine2: 'Professional Plus',
      titleLine3: '2021',
      accentHex: '#0067b8',
      secondaryHex: '#ff6a00',
      deepHex: '#004e8c',
      platformHex: '#0067b8',
      spineTitle: 'Office',
      spineAccent: 'Prof. Plus',
      spineYear: '2021',
      apps: OFFICE_PRO_APPS,
      heroKind: 'office',
      footerLeftIcon: 'cart',
      footerLeftLine1: 'One-time',
      footerLeftLine2: 'online key',
      footerRightIcon: 'laptop',
      footerRightLine1: 'For 1 PC',
      footerRightLine2: 'Windows 10 or later',
    });
  }

  // =========================================================================
  // 2. WINDOWS 10 & 11 (4 editions)
  // =========================================================================
  if (n.includes('windows') && !n.includes('server')) {
    const is11 = n.includes('11');
    const isEnt = n.includes('enterprise');
    return makeTheme(is11 ? 'blue' : 'sky', {
      brandKind: 'microsoft',
      brandName: 'Microsoft',
      platformBadge: isEnt ? 'Enterprise' : '64-Bit OS',
      deviceLine: '1 PC',
      titleLine1: 'Windows',
      titleLine2: isEnt ? 'Enterprise' : 'Professional',
      titleLine3: is11 ? '11' : '10',
      accentHex: isEnt ? '#1d4ed8' : is11 ? '#0067b8' : '#0284c7',
      secondaryHex: is11 ? '#38bdf8' : '#0ea5e9',
      deepHex: is11 ? '#003e73' : '#075985',
      platformHex: isEnt ? '#1e3a8a' : '#0067b8',
      spineTitle: 'Windows',
      spineAccent: isEnt ? 'Enterprise' : 'Pro',
      spineYear: is11 ? '11' : '10',
      apps: WIN_APPS,
      heroKind: is11 ? 'win11' : 'win10',
      footerLeftIcon: 'cart',
      footerLeftLine1: 'One-time',
      footerLeftLine2: 'lifetime key',
      footerRightIcon: 'laptop',
      footerRightLine1: 'For 1 PC',
      footerRightLine2: is11 ? 'Windows 11 64-bit' : 'Windows 10 32/64-bit',
    });
  }

  // =========================================================================
  // 3. WINDOWS SERVER (2 editions)
  // =========================================================================
  if (n.includes('server')) {
    const is2025 = n.includes('2025');
    return makeTheme(is2025 ? 'indigo' : 'slate', {
      brandKind: 'microsoft',
      brandName: 'Microsoft',
      platformBadge: 'Server',
      deviceLine: '1 Server',
      titleLine1: 'Windows Server',
      titleLine2: 'Standard',
      titleLine3: is2025 ? '2025' : '2022',
      accentHex: is2025 ? '#2563eb' : '#1e40af',
      secondaryHex: '#38bdf8',
      deepHex: '#0f172a',
      platformHex: '#1e3a8a',
      spineTitle: 'Win Server',
      spineAccent: 'Standard',
      spineYear: is2025 ? '2025' : '2022',
      apps: SERVER_APPS,
      heroKind: is2025 ? 'server25' : 'server22',
      footerLeftIcon: 'cart',
      footerLeftLine1: 'One-time',
      footerLeftLine2: 'lifetime key',
      footerRightIcon: 'server',
      footerRightLine1: 'For 1 Server',
      footerRightLine2: '64-bit Server Edition',
    });
  }

  // =========================================================================
  // 4. MICROSOFT PROJECT (2 editions)
  // =========================================================================
  if (n.includes('project')) {
    const is2021 = n.includes('2021');
    return makeTheme('green', {
      brandKind: 'microsoft',
      brandName: 'Microsoft',
      platformBadge: 'Windows',
      deviceLine: '1 PC',
      titleLine1: 'Project',
      titleLine2: 'Professional',
      titleLine3: is2021 ? '2021' : '2019',
      accentHex: '#217346',
      secondaryHex: '#34d399',
      deepHex: '#14532d',
      platformHex: '#217346',
      spineTitle: 'Project',
      spineAccent: 'Professional',
      spineYear: is2021 ? '2021' : '2019',
      apps: [
        { code: 'GN', label: 'Gantt Charts', bg: '#217346', accent: '#4ade80' },
        { code: 'TL', label: 'Timeline', bg: '#166534', accent: '#86efac' },
        { code: 'RS', label: 'Resources', bg: '#047857', accent: '#34d399' },
        { code: 'RP', label: 'BI Reports', bg: '#0f766e', accent: '#2dd4bf' },
      ],
      heroKind: 'project',
      footerLeftIcon: 'cart',
      footerLeftLine1: 'One-time',
      footerLeftLine2: 'purchase',
      footerRightIcon: 'laptop',
      footerRightLine1: 'For 1 PC',
      footerRightLine2: 'Windows 10 or later',
    });
  }

  // =========================================================================
  // 5. MICROSOFT VISIO (2 editions)
  // =========================================================================
  if (n.includes('visio')) {
    const is2021 = n.includes('2021');
    return makeTheme('indigo', {
      brandKind: 'microsoft',
      brandName: 'Microsoft',
      platformBadge: 'Windows',
      deviceLine: '1 PC',
      titleLine1: 'Visio',
      titleLine2: 'Professional',
      titleLine3: is2021 ? '2021' : '2019',
      accentHex: '#3955a3',
      secondaryHex: '#60a5fa',
      deepHex: '#1e3a8a',
      platformHex: '#3955a3',
      spineTitle: 'Visio',
      spineAccent: 'Professional',
      spineYear: is2021 ? '2021' : '2019',
      apps: [
        { code: 'FC', label: 'Flowcharts', bg: '#3955a3', accent: '#93c5fd' },
        { code: 'OC', label: 'Org Charts', bg: '#2563eb', accent: '#60a5fa' },
        { code: 'NW', label: 'Network', bg: '#1d4ed8', accent: '#38bdf8' },
        { code: 'FP', label: 'Floor Plans', bg: '#4338ca', accent: '#818cf8' },
      ],
      heroKind: 'visio',
      footerLeftIcon: 'cart',
      footerLeftLine1: 'One-time',
      footerLeftLine2: 'lifetime key',
      footerRightIcon: 'laptop',
      footerRightLine1: 'For 1 PC',
      footerRightLine2: 'Windows 10 or later',
    });
  }

  // =========================================================================
  // 6. VISUAL STUDIO 2019 PRO
  // =========================================================================
  if (n.includes('visual studio')) {
    return makeTheme('purple', {
      brandKind: 'microsoft',
      brandName: 'Microsoft',
      platformBadge: 'Developer',
      deviceLine: '1 PC',
      titleLine1: 'Visual Studio',
      titleLine2: 'Professional',
      titleLine3: '2019',
      accentHex: '#68217a',
      secondaryHex: '#a855f7',
      deepHex: '#3b0764',
      platformHex: '#68217a',
      spineTitle: 'Visual Studio',
      spineAccent: 'Pro',
      spineYear: '2019',
      apps: [
        { code: 'IS', label: 'IntelliSense', bg: '#68217a', accent: '#d8b4fe' },
        { code: 'DB', label: 'Debugger', bg: '#7e22ce', accent: '#c084fc' },
        { code: 'GT', label: 'Git Ready', bg: '#581c87', accent: '#a855f7' },
        { code: 'AZ', label: 'Azure Cloud', bg: '#0078d4', accent: '#38bdf8' },
      ],
      heroKind: 'vs',
      footerLeftIcon: 'cart',
      footerLeftLine1: 'One-time',
      footerLeftLine2: 'lifetime key',
      footerRightIcon: 'laptop',
      footerRightLine1: 'For 1 PC',
      footerRightLine2: 'Windows 10 / 11',
    });
  }

  // =========================================================================
  // 6B. WINDOWS SERVER 2012/2016/2019/CAL (override fallback before AV)
  // =========================================================================
  if (cat === 'windows server' || n.includes('cal license')) {
    const isCal = n.includes('cal');
    const yr = n.includes('2025') ? '2025' : n.includes('2022') ? '2022' : n.includes('2019') ? '2019' : n.includes('2016') ? '2016' : '2012 R2';
    const isDC = n.includes('data center') || n.includes('datacenter');
    return makeTheme(isDC ? 'indigo' : 'blue', {
      brandKind: 'microsoft',
      brandName: 'Microsoft',
      platformBadge: 'Server',
      deviceLine: isCal ? '50 Users CAL' : (isDC ? 'Datacenter' : 'Standard'),
      titleLine1: isCal ? 'Server CAL' : 'Windows Server',
      titleLine2: isCal ? '50 Users' : (isDC ? 'Datacenter' : 'Standard'),
      titleLine3: isCal ? 'License' : yr,
      accentHex: isDC ? '#3730a3' : '#0369a1',
      secondaryHex: '#38bdf8',
      deepHex: '#0f172a',
      platformHex: isDC ? '#3730a3' : '#0369a1',
      spineTitle: 'Win Server',
      spineAccent: isDC ? 'DC' : 'Std',
      spineYear: isCal ? 'CAL' : yr,
      apps: SERVER_APPS,
      heroKind: yr === '2025' ? 'server25' : 'server22',
      footerLeftIcon: 'cart',
      footerLeftLine1: 'Lifetime',
      footerLeftLine2: 'server key',
      footerRightIcon: 'server',
      footerRightLine1: isCal ? '50 Users CAL' : (isDC ? 'Datacenter' : 'Standard'),
      footerRightLine2: 'Instant Delivery',
    });
  }

  // =========================================================================
  // 7. QUICK HEAL (Pro / Total Sec / Internet Sec / Server / Mobile / Anti Fraud)
  // =========================================================================
  if (n.includes('anti fraud')) {
    return makeTheme('orange', {
      brandKind: 'quickheal',
      brandName: 'Quick Heal',
      platformBadge: 'Mobile',
      deviceLine: `${userUnitText} • ${yearShort}`,
      titleLine1: 'Quick Heal',
      titleLine2: 'Anti Fraud',
      titleLine3: 'Mobile Shield',
      accentHex: '#c2410c',
      secondaryHex: '#f97316',
      deepHex: '#1e1b4b',
      platformHex: '#c2410c',
      spineTitle: 'QH',
      spineAccent: 'Anti Fraud',
      spineYear: yearShort,
      apps: AV_APPS('#fb923c', '#7c2d12'),
      heroKind: 'af',
      footerLeftIcon: 'shield',
      footerLeftLine1: yearFull,
      footerLeftLine2: 'scam protection',
      footerRightIcon: 'laptop',
      footerRightLine1: userUnitText,
      footerRightLine2: 'Android / Mobile',
    });
  }

  if (n.includes('quick heal')) {
    const isTotal = n.includes('total');
    const isServer = n.includes('server');
    const isMobile = n.includes('mobile');
    const isPro = n.includes('pro') && !n.includes('protection');
    const editionLine = isMobile
      ? 'Mobile Security'
      : isServer
        ? 'Server Edition'
        : isTotal
          ? (isRenewal ? 'TS Renewal' : 'Total Security')
          : isPro
            ? (isRenewal ? 'Pro Renewal' : 'AntiVirus Pro')
            : (isRenewal ? 'IS Renewal' : 'Internet Sec.');
    const surfaceKey: CardSurfaceKey = isTotal ? 'green' : isServer ? 'indigo' : isMobile ? 'teal' : isPro ? 'orange' : 'red';
    const accent = isTotal ? '#15803d' : isServer ? '#3730a3' : isMobile ? '#0f766e' : isPro ? '#ea580c' : '#e11d48';
    const deep = isTotal ? '#14532d' : isServer ? '#1e1b4b' : isMobile ? '#115e59' : isPro ? '#9a3412' : '#9f1239';
    return makeTheme(surfaceKey, {
      brandKind: 'quickheal',
      brandName: 'Quick Heal',
      platformBadge: isServer ? 'Server' : isMobile ? 'Mobile' : isRenewal ? 'Renewal' : 'Windows',
      deviceLine: `${userUnitText} • ${yearShort}`,
      titleLine1: 'Quick Heal',
      titleLine2: editionLine,
      titleLine3: `${userNum}U • ${yearShort}`,
      accentHex: accent,
      secondaryHex: '#fb923c',
      deepHex: deep,
      platformHex: accent,
      spineTitle: 'Quick Heal',
      spineAccent: editionLine,
      spineYear: `${userNum}U ${yearShort}`,
      apps: AV_APPS('#fb923c', accent),
      heroKind: 'qh',
      footerLeftIcon: isRenewal ? 'clock' : 'shield',
      footerLeftLine1: yearFull,
      footerLeftLine2: isRenewal ? 'renewal key' : 'security key',
      footerRightIcon: isServer ? 'server' : 'laptop',
      footerRightLine1: `For ${userUnitText}`,
      footerRightLine2: isServer ? 'Windows Server' : isMobile ? 'Android Mobile' : 'Windows PC',
    });
  }

  // =========================================================================
  // 8. NET PROTECTOR (NPAV)
  // =========================================================================
  if (n.includes('net protector') || n.startsWith('np ')) {
    const isZ = n.includes('z-security');
    const isPro = n.includes('pro');
    return makeTheme('sky', {
      brandKind: 'netprotector',
      brandName: 'Net Protector',
      platformBadge: 'Windows',
      deviceLine: `${userUnitText} • ${yearShort}`,
      titleLine1: 'NPAV',
      titleLine2: isZ ? 'Z-Security' : isPro ? 'AntiVirus Pro' : 'Total Security',
      titleLine3: `${userNum}U • ${yearShort}`,
      accentHex: '#0284c7',
      secondaryHex: '#38bdf8',
      deepHex: '#0c4a6e',
      platformHex: '#0369a1',
      spineTitle: 'NPAV',
      spineAccent: isZ ? 'Z-Sec' : isPro ? 'Pro' : 'Total',
      spineYear: `${userNum}U ${yearShort}`,
      apps: AV_APPS('#38bdf8', '#0369a1'),
      heroKind: 'np',
      footerLeftIcon: 'shield',
      footerLeftLine1: yearFull,
      footerLeftLine2: 'protection',
      footerRightIcon: 'laptop',
      footerRightLine1: `For ${userUnitText}`,
      footerRightLine2: 'Windows PC',
    });
  }

  // =========================================================================
  // 9. K7 KEYS (Premium / IS / Total Security)
  // =========================================================================
  if (n.includes('k7')) {
    const ed = n.includes('premium') ? 'Premium' : n.includes('internet') ? 'Internet Sec.' : 'Total Security';
    return makeTheme('red', {
      brandKind: 'k7',
      brandName: 'K7 Security',
      platformBadge: 'Windows',
      deviceLine: `${userUnitText} • ${yearShort}`,
      titleLine1: 'K7',
      titleLine2: ed,
      titleLine3: `${userNum}U • ${yearShort}`,
      accentHex: '#dc2626',
      secondaryHex: '#f87171',
      deepHex: '#991b1b',
      platformHex: '#dc2626',
      spineTitle: 'K7',
      spineAccent: ed,
      spineYear: `${userNum}U ${yearShort}`,
      apps: AV_APPS('#f87171', '#b91c1c'),
      heroKind: 'k7',
      footerLeftIcon: 'clock',
      footerLeftLine1: yearFull,
      footerLeftLine2: 'protection',
      footerRightIcon: 'laptop',
      footerRightLine1: `For ${userUnitText}`,
      footerRightLine2: 'Windows PC Pack',
    });
  }

  // =========================================================================
  // 10. GUARDIAN (Net Secure / IS / Total Security)
  // =========================================================================
  if (n.includes('guardian')) {
    const ed = n.includes('net secure') ? 'Net Secure' : n.includes('total') ? 'Total Security' : 'Internet Sec.';
    return makeTheme(n.includes('total') ? 'amber' : 'blue', {
      brandKind: 'guardian',
      brandName: 'Guardian',
      platformBadge: 'Windows',
      deviceLine: `${userUnitText} • ${yearShort}`,
      titleLine1: 'Guardian',
      titleLine2: ed,
      titleLine3: yearFull,
      accentHex: n.includes('total') ? '#d97706' : '#1d4ed8',
      secondaryHex: '#f59e0b',
      deepHex: n.includes('total') ? '#92400e' : '#1e3a8a',
      platformHex: n.includes('total') ? '#d97706' : '#1d4ed8',
      spineTitle: 'Guardian',
      spineAccent: ed,
      spineYear: `${userNum}U ${yearShort}`,
      apps: AV_APPS('#f59e0b', '#1d4ed8'),
      heroKind: 'guardian',
      footerLeftIcon: 'clock',
      footerLeftLine1: yearFull,
      footerLeftLine2: 'validity',
      footerRightIcon: 'laptop',
      footerRightLine1: `For ${userUnitText}`,
      footerRightLine2: 'Windows PC',
    });
  }

  // =========================================================================
  // 11. KASPERSKY (AV / Standard / IS / Plus / TS / Premium)
  // =========================================================================
  if (n.includes('kaspersky')) {
    const ed = n.includes('premium')
      ? 'Premium'
      : n.includes('total')
        ? 'Total Security'
        : n.includes('plus')
          ? 'Plus'
          : n.includes('internet')
            ? 'Internet Sec.'
            : n.includes('standard')
              ? 'Standard'
              : 'Antivirus';
    return makeTheme('teal', {
      brandKind: 'kaspersky',
      brandName: 'Kaspersky',
      platformBadge: 'Windows',
      deviceLine: `${userUnitText} • ${yearShort}`,
      titleLine1: 'Kaspersky',
      titleLine2: ed,
      titleLine3: `${userNum}D • ${yearShort}`,
      accentHex: '#009688',
      secondaryHex: '#10b981',
      deepHex: '#064e3b',
      platformHex: '#00796b',
      spineTitle: 'Kaspersky',
      spineAccent: ed,
      spineYear: `${userNum}U ${yearShort}`,
      apps: AV_APPS('#10b981', '#047857'),
      heroKind: 'kaspersky',
      footerLeftIcon: 'shield',
      footerLeftLine1: yearFull,
      footerLeftLine2: 'cyber shield',
      footerRightIcon: 'laptop',
      footerRightLine1: `For ${userUnitText}`,
      footerRightLine2: 'Instant Key',
    });
  }

  // =========================================================================
  // 12. ESET (NOD32 / Internet Security)
  // =========================================================================
  if (n.includes('eset')) {
    const isIS = n.includes('internet');
    return makeTheme('sky', {
      brandKind: 'eset',
      brandName: 'ESET',
      platformBadge: 'Windows',
      deviceLine: `${userUnitText} • ${yearShort}`,
      titleLine1: 'ESET',
      titleLine2: isIS ? 'Internet Sec.' : 'NOD32 AV',
      titleLine3: yearFull,
      accentHex: '#0891b2',
      secondaryHex: '#22d3ee',
      deepHex: '#164e63',
      platformHex: '#0e7490',
      spineTitle: 'ESET',
      spineAccent: isIS ? 'IS' : 'NOD32',
      spineYear: yearShort,
      apps: AV_APPS('#22d3ee', '#0e7490'),
      heroKind: 'eset',
      footerLeftIcon: 'shield',
      footerLeftLine1: yearFull,
      footerLeftLine2: 'lightweight AV',
      footerRightIcon: 'laptop',
      footerRightLine1: `For ${userUnitText}`,
      footerRightLine2: 'Windows PC',
    });
  }

  // =========================================================================
  // 13. MCAFEE (Internet Security / Total Protection)
  // =========================================================================
  if (n.includes('mcafee')) {
    const isTP = n.includes('total');
    return makeTheme('red', {
      brandKind: 'mcafee',
      brandName: 'McAfee',
      platformBadge: 'Windows',
      deviceLine: `${userUnitText} • ${yearShort}`,
      titleLine1: 'McAfee',
      titleLine2: isTP ? 'Total Protect' : 'Internet Sec.',
      titleLine3: yearFull,
      accentHex: '#c01818',
      secondaryHex: '#ef4444',
      deepHex: '#7f1d1d',
      platformHex: '#b91c1c',
      spineTitle: 'McAfee',
      spineAccent: isTP ? 'Total' : 'IS',
      spineYear: yearShort,
      apps: AV_APPS('#ef4444', '#b91c1c'),
      heroKind: 'mcafee',
      footerLeftIcon: 'shield',
      footerLeftLine1: yearFull,
      footerLeftLine2: 'protection',
      footerRightIcon: 'laptop',
      footerRightLine1: `For ${userUnitText}`,
      footerRightLine2: 'Windows PC',
    });
  }

  // =========================================================================
  // 10. BUSINESS / UTILITY SOFTWARE (3 editions)
  // =========================================================================
  if (n.includes('renewal')) {
    return makeTheme('teal', {
      brandKind: 'veera',
      brandName: 'Veera Soft',
      platformBadge: 'Business',
      deviceLine: '1 User • 1Y',
      titleLine1: 'Renewal',
      titleLine2: 'Manager',
      titleLine3: '1 User',
      accentHex: '#0d9488',
      secondaryHex: '#2dd4bf',
      deepHex: '#115e59',
      platformHex: '#0d9488',
      spineTitle: 'Renewal',
      spineAccent: 'Manager',
      spineYear: '1U 1Y',
      apps: [
        { code: 'AL', label: 'Alerts', bg: '#0d9488', accent: '#5eead4' },
        { code: 'CL', label: 'Clients', bg: '#0f766e', accent: '#2dd4bf' },
        { code: 'WA', label: 'Reminders', bg: '#15803d', accent: '#4ade80' },
        { code: 'RP', label: 'Reports', bg: '#0369a1', accent: '#38bdf8' },
      ],
      heroKind: 'renewal',
      footerLeftIcon: 'clock',
      footerLeftLine1: '1 Year',
      footerLeftLine2: 'license',
      footerRightIcon: 'laptop',
      footerRightLine1: 'For 1 User',
      footerRightLine2: 'Windows Desktop',
    });
  }

  if (n.includes('replacement')) {
    return makeTheme('indigo', {
      brandKind: 'veera',
      brandName: 'Veera Soft',
      platformBadge: 'Business',
      deviceLine: '1 User • 1Y',
      titleLine1: 'Replacement',
      titleLine2: 'Module',
      titleLine3: '1 User',
      accentHex: '#4f46e5',
      secondaryHex: '#818cf8',
      deepHex: '#312e81',
      platformHex: '#4f46e5',
      spineTitle: 'Replacement',
      spineAccent: 'Module',
      spineYear: '1U 1Y',
      apps: [
        { code: 'SN', label: 'Serial Log', bg: '#4f46e5', accent: '#a5b4fc' },
        { code: 'RM', label: 'RMA Track', bg: '#4338ca', accent: '#818cf8' },
        { code: 'WR', label: 'Warranty', bg: '#0369a1', accent: '#38bdf8' },
        { code: 'PR', label: 'Slip Print', bg: '#0f766e', accent: '#2dd4bf' },
      ],
      heroKind: 'rma',
      footerLeftIcon: 'clock',
      footerLeftLine1: '1 Year',
      footerLeftLine2: 'license',
      footerRightIcon: 'laptop',
      footerRightLine1: 'For 1 User',
      footerRightLine2: 'Windows Desktop',
    });
  }

  // Smart Quotation / fallback
  return makeTheme('blue', {
    brandKind: 'veera',
    brandName: 'Veera Soft',
    platformBadge: 'Business',
    deviceLine: '1 User • 1Y',
    titleLine1: 'Smart',
    titleLine2: 'Quotation',
    titleLine3: '1 User',
    accentHex: '#2563eb',
    secondaryHex: '#38bdf8',
    deepHex: '#1e3a8a',
    platformHex: '#2563eb',
    spineTitle: 'Smart',
    spineAccent: 'Quotation',
    spineYear: '1U 1Y',
    apps: [
      { code: 'QT', label: 'Quotes', bg: '#2563eb', accent: '#93c5fd' },
      { code: 'GS', label: 'GST Ready', bg: '#0d9488', accent: '#5eead4' },
      { code: 'PD', label: 'PDF Share', bg: '#dc2626', accent: '#fca5a5' },
      { code: 'WA', label: 'WhatsApp', bg: '#16a34a', accent: '#86efac' },
    ],
    heroKind: 'quote',
    footerLeftIcon: 'clock',
    footerLeftLine1: '1 Year',
    footerLeftLine2: 'license',
    footerRightIcon: 'laptop',
    footerRightLine1: 'For 1 User',
    footerRightLine2: 'Windows Desktop',
  });
}

/** Tiny brand mark for top-left header and top of the left spine */
function BrandMark({ kind, size = 'md' }: { kind: SoftwareCardTheme['brandKind']; size?: 'sm' | 'md' }) {
  const px = size === 'sm' ? 10 : 14;
  if (kind === 'microsoft') {
    return (
      <svg width={px} height={px} viewBox="0 0 24 24" className="shrink-0">
        <rect x="1" y="1" width="10" height="10" fill="#f25022" />
        <rect x="13" y="1" width="10" height="10" fill="#7fba00" />
        <rect x="1" y="13" width="10" height="10" fill="#00a4ef" />
        <rect x="13" y="13" width="10" height="10" fill="#ffb900" />
      </svg>
    );
  }
  if (kind === 'quickheal') {
    return (
      <svg width={px} height={px} viewBox="0 0 24 24" className="shrink-0">
        <path d="M12 2L4 5v6c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V5l-8-3z" fill="#ea580c" />
        <path d="M10.8 14.8l-2.5-2.5 1.2-1.2 1.3 1.3 3.7-3.7 1.2 1.2-4.9 4.9z" fill="#fff" />
      </svg>
    );
  }
  if (kind === 'k7') {
    return (
      <svg width={px} height={px} viewBox="0 0 24 24" className="shrink-0">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#dc2626" />
        <text x="12" y="16" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="900" fontFamily="sans-serif">K7</text>
      </svg>
    );
  }
  if (kind === 'guardian') {
    return (
      <svg width={px} height={px} viewBox="0 0 24 24" className="shrink-0">
        <path d="M12 2L4 5v6c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V5l-8-3z" fill="#1d4ed8" />
        <circle cx="12" cy="12" r="4" fill="#f59e0b" />
      </svg>
    );
  }
  if (kind === 'netprotector') {
    return (
      <svg width={px} height={px} viewBox="0 0 24 24" className="shrink-0">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#0284c7" />
        <text x="12" y="15.5" textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="900" fontFamily="sans-serif">NP</text>
      </svg>
    );
  }
  if (kind === 'kaspersky') {
    return (
      <svg width={px} height={px} viewBox="0 0 24 24" className="shrink-0">
        <path d="M12 2L4 6.5v11L12 22l8-4.5v-11L12 2z" fill="#009688" />
        <text x="12" y="15.5" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="900" fontFamily="sans-serif">k</text>
      </svg>
    );
  }
  if (kind === 'eset') {
    return (
      <svg width={px} height={px} viewBox="0 0 24 24" className="shrink-0">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#0891b2" />
        <text x="12" y="15.5" textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="900" fontFamily="sans-serif">ES</text>
      </svg>
    );
  }
  if (kind === 'mcafee') {
    return (
      <svg width={px} height={px} viewBox="0 0 24 24" className="shrink-0">
        <path d="M4 3l8 4 8-4v13l-8 5-8-5V3z" fill="#c01818" />
        <text x="12" y="15" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="900" fontFamily="sans-serif">M</text>
      </svg>
    );
  }
  return (
    <svg width={px} height={px} viewBox="0 0 24 24" className="shrink-0">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#2563eb" />
      <text x="12" y="16" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="900" fontFamily="sans-serif">V</text>
    </svg>
  );
}

/** Crisp mini app tile icon matching Word/Excel/PowerPoint/Outlook/OneNote style */
function MiniAppIcon({ app }: { app: BoxAppItem }) {
  return (
    <div className="flex items-center gap-[5px] min-w-0">
      <span
        className="relative w-[14px] h-[14px] rounded-[3px] flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.2)] overflow-hidden"
        style={{ background: app.bg }}
      >
        <span
          className="absolute right-0 top-0 bottom-0 w-[45%] opacity-55"
          style={{ background: app.accent || 'rgba(255,255,255,0.35)' }}
        />
        <span className="relative z-10 text-[6px] font-black text-white leading-none tracking-tight">
          {app.code}
        </span>
      </span>
      <span className="text-[7px] font-semibold text-[#262626] truncate leading-none">
        {app.label}
      </span>
    </div>
  );
}

/**
 * Large vibrant 3D hero emblem on the bottom-right of each white retail box,
 * modeled after the iconic 3D orange-magenta Office ribbon in the reference image.
 */
function HeroBrandEmblem({
  kind,
  accent,
  secondary,
  deep,
}: {
  kind: SoftwareCardTheme['heroKind'];
  accent: string;
  secondary: string;
  deep: string;
}) {
  if (kind === 'office') {
    return (
      <svg viewBox="0 0 120 120" className="w-[74px] h-[74px] sm:w-[82px] sm:h-[82px] drop-shadow-[0_8px_12px_rgba(234,88,12,0.28)]">
        <defs>
          <linearGradient id="offRight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff5f1f" />
            <stop offset="55%" stopColor="#ff3b00" />
            <stop offset="100%" stopColor="#d91e36" />
          </linearGradient>
          <linearGradient id="offLeft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c81e6a" />
            <stop offset="50%" stopColor="#e81d62" />
            <stop offset="100%" stopColor="#ff4d2e" />
          </linearGradient>
          <linearGradient id="offTop" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#ff7a00" />
          </linearGradient>
        </defs>
        {/* Top angled bar */}
        <path d="M18 33 L76 11 L98 21 L42 44 Z" fill="url(#offTop)" />
        {/* Left vertical leg */}
        <path d="M18 33 L36 39 L36 82 L18 75 Z" fill="url(#offLeft)" />
        {/* Bottom sweeping lip */}
        <path d="M18 89 L76 109 L98 99 L42 80 Z" fill="#dc2626" />
        {/* Front tall right ribbon */}
        <path d="M74 11 L102 22 C106 24 108 28 108 32 L108 88 C108 93 105 97 100 99 L74 109 L74 22 Z" fill="url(#offRight)" />
        {/* Inner dark shadow fold */}
        <path d="M74 22 L74 96 L42 84 L42 35 Z" fill="#ffffff" opacity="0.06" />
        {/* Bright glossy left highlight on right pillar */}
        <path d="M74 11 L82 14 L82 106 L74 109 Z" fill="#fff" opacity="0.18" />
      </svg>
    );
  }

  if (kind === 'm365') {
    return (
      <svg viewBox="0 0 120 120" className="w-[74px] h-[74px] sm:w-[82px] sm:h-[82px] drop-shadow-[0_8px_12px_rgba(92,45,145,0.28)]">
        <defs>
          <linearGradient id="m365a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6b5ce7" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="m365b" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
          <linearGradient id="m365c" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
        <path d="M60 12 C86 12 106 30 106 58 L78 58 C78 46 70 38 60 38 C49 38 40 46 40 58 C40 68 47 75 56 77 L56 105 C30 102 14 82 14 58 C14 31 35 12 60 12 Z" fill="url(#m365a)" />
        <path d="M106 58 C106 86 85 106 56 106 L56 78 C69 78 78 70 78 58 Z" fill="url(#m365b)" />
        <path d="M60 12 C42 12 28 21 20 35 L45 45 C49 40 54 38 60 38 Z" fill="url(#m365c)" opacity="0.92" />
      </svg>
    );
  }

  if (kind === 'win11' || kind === 'server25') {
    return (
      <svg viewBox="0 0 120 120" className="w-[70px] h-[70px] sm:w-[78px] sm:h-[78px] drop-shadow-[0_8px_12px_rgba(0,103,184,0.28)]">
        <defs>
          <linearGradient id="win11g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={secondary} />
            <stop offset="100%" stopColor={accent} />
          </linearGradient>
        </defs>
        <rect x="14" y="14" width="43" height="43" rx="3" fill="url(#win11g)" />
        <rect x="63" y="14" width="43" height="43" rx="3" fill={accent} />
        <rect x="14" y="63" width="43" height="43" rx="3" fill={accent} />
        <rect x="63" y="63" width="43" height="43" rx="3" fill={deep} />
      </svg>
    );
  }

  if (kind === 'win10' || kind === 'server22') {
    return (
      <svg viewBox="0 0 120 120" className="w-[70px] h-[70px] sm:w-[78px] sm:h-[78px] drop-shadow-[0_8px_12px_rgba(2,132,199,0.28)]">
        <defs>
          <linearGradient id="win10g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={secondary} />
            <stop offset="100%" stopColor={accent} />
          </linearGradient>
        </defs>
        <path d="M16 29 L55 23 L55 57 L16 57 Z" fill="url(#win10g)" />
        <path d="M61 22 L106 15 L106 57 L61 57 Z" fill={accent} />
        <path d="M16 63 L55 63 L55 97 L16 91 Z" fill={accent} />
        <path d="M61 63 L106 63 L106 105 L61 98 Z" fill={deep} />
      </svg>
    );
  }

  if (kind === 'project' || kind === 'visio') {
    const letter = kind === 'project' ? 'P' : 'V';
    return (
      <svg viewBox="0 0 120 120" className="w-[72px] h-[72px] sm:w-[80px] sm:h-[80px] drop-shadow-[0_8px_12px_rgba(15,23,42,0.24)]">
        <rect x="46" y="16" width="58" height="32" rx="6" fill={secondary} opacity="0.92" />
        <rect x="42" y="46" width="62" height="30" rx="6" fill={accent} />
        <rect x="34" y="72" width="58" height="32" rx="6" fill={deep} />
        <rect x="14" y="34" width="56" height="56" rx="10" fill={accent} stroke="#fff" strokeWidth="2.5" />
        <text x="42" y="74" textAnchor="middle" fill="#fff" fontSize="34" fontWeight="900" fontFamily="sans-serif">
          {letter}
        </text>
      </svg>
    );
  }

  if (kind === 'vs') {
    return (
      <svg viewBox="0 0 120 120" className="w-[72px] h-[72px] sm:w-[80px] sm:h-[80px] drop-shadow-[0_8px_12px_rgba(104,33,122,0.28)]">
        <path d="M88 16 L106 24 L106 96 L88 104 L42 66 L22 82 L14 77 L14 43 L22 38 L42 54 Z" fill={accent} />
        <path d="M88 16 L88 104 L42 60 Z" fill={deep} opacity="0.55" />
        <path d="M88 38 L88 82 L58 60 Z" fill="#f8fafc" />
      </svg>
    );
  }

  if (kind === 'qh' || kind === 'k7' || kind === 'guardian' || kind === 'np' || kind === 'kaspersky' || kind === 'eset' || kind === 'mcafee' || kind === 'af' || kind === 'combo') {
    const labelMap: Record<string, string> = {
      qh: 'QH',
      k7: 'K7',
      guardian: 'G',
      np: 'NP',
      kaspersky: 'K',
      eset: 'ESET',
      mcafee: 'M',
      af: 'AF',
      combo: '+',
    };
    const label = labelMap[kind] || 'V';
    return (
      <svg viewBox="0 0 120 120" className="w-[72px] h-[72px] sm:w-[80px] sm:h-[80px] drop-shadow-[0_8px_14px_rgba(15,23,42,0.24)]">
        <defs>
          <linearGradient id={`sh_${kind}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={secondary} />
            <stop offset="55%" stopColor={accent} />
            <stop offset="100%" stopColor={deep} />
          </linearGradient>
        </defs>
        <path
          d="M60 10 L102 26 L102 58 C102 82 84 102 60 112 C36 102 18 82 18 58 L18 26 Z"
          fill={`url(#sh_${kind})`}
          stroke="#ffffff"
          strokeWidth="3"
        />
        <path
          d="M60 18 L92 31 L92 56 C92 75 78 92 60 101 L60 18 Z"
          fill="#ffffff"
          opacity="0.14"
        />
        <text
          x="60"
          y="70"
          textAnchor="middle"
          fill="#ffffff"
          fontSize={label.length === 1 ? '42' : '30'}
          fontWeight="900"
          fontFamily="sans-serif"
          letterSpacing="-1"
        >
          {label}
        </text>
      </svg>
    );
  }

  // Business Utility Software 3D glossy emblem
  const badgeText = kind === 'renewal' ? 'RM' : kind === 'rma' ? 'RMA' : 'SQ';
  return (
    <svg viewBox="0 0 120 120" className="w-[72px] h-[72px] sm:w-[80px] sm:h-[80px] drop-shadow-[0_8px_12px_rgba(15,23,42,0.22)]">
      <defs>
        <linearGradient id={`ut_${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={secondary} />
          <stop offset="100%" stopColor={deep} />
        </linearGradient>
      </defs>
      <rect x="20" y="18" width="80" height="84" rx="18" fill={`url(#ut_${kind})`} stroke="#ffffff" strokeWidth="2.5" />
      <rect x="28" y="26" width="64" height="32" rx="10" fill="#ffffff" opacity="0.16" />
      <text
        x="60"
        y="71"
        textAnchor="middle"
        fill="#ffffff"
        fontSize={badgeText.length === 3 ? '24' : '32'}
        fontWeight="900"
        fontFamily="sans-serif"
      >
        {badgeText}
      </text>
    </svg>
  );
}

/**
 * Clean, authentic 3D retail software packing box modeled closely after the linked
 * Microsoft Office Home & Business 2024 retail box reference.
 */
export const SoftwareCoverVisual: React.FC<{ product: Product }> = ({ product }) => {
  const t = getSoftwareCardTheme(product);

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex items-center justify-center ${t.stageBgClass}`}
      style={{ perspective: '1050px' }}
    >
      {/* Clean studio floor contact shadow beneath the upright box */}
      <div
        className="pointer-events-none absolute bottom-[14px] left-1/2 -translate-x-1/2 w-[198px] h-[16px] rounded-full blur-[10px] opacity-65 transition-transform duration-300 group-hover:scale-105"
        style={{ background: t.boxShadowColor }}
      />

      {/* Upright 3D Retail Packing Box */}
      <div className="relative z-10 flex items-stretch transition-transform duration-300 ease-out [transform:rotateY(10deg)_rotateX(1deg)] group-hover:[transform:rotateY(3deg)_rotateX(0deg)_translateY(-5px)_scale(1.03)]">
        {/* LEFT LIGHT-GRAY ANGLED SPINE (with dark charcoal top & bottom caps) */}
        <div
          className="relative w-[22px] sm:w-[24px] shrink-0 h-[254px] sm:h-[270px] origin-right [transform:skewY(-9deg)] bg-gradient-to-r from-[#dfe2e5] via-[#eceff1] to-[#e4e7ea] border-l border-[#cfd4d8] flex flex-col justify-between overflow-hidden"
          style={{
            boxShadow: 'inset 3px 0 6px rgba(0,0,0,0.08)',
          }}
        >
          {/* Dark gray top cap edge */}
          <div className="w-full h-[9px] bg-gradient-to-b from-[#6b6e72] to-[#5a5d61] shrink-0" />

          {/* Tiny brand logo mark on upper spine */}
          <div className="flex justify-center pt-3">
            <BrandMark kind={t.brandKind} size="sm" />
          </div>

          {/* Vertical rotated Product Title + Accent Edition + Year */}
          <div className="flex-1 flex items-center justify-center w-full overflow-hidden py-2">
            <div className="[writing-mode:vertical-rl] flex items-center gap-[3px] whitespace-nowrap leading-none">
              <span className="text-[7.5px] font-extrabold text-[#232323] tracking-tight">
                {t.spineTitle}
              </span>
              <span
                className="text-[7.5px] font-extrabold tracking-tight"
                style={{ color: t.accentHex }}
              >
                {t.spineAccent}
              </span>
              {t.spineYear && (
                <span className="text-[7.5px] font-extrabold text-[#232323] tracking-tight">
                  {t.spineYear}
                </span>
              )}
            </div>
          </div>

          {/* Dark gray bottom cap edge */}
          <div className="w-full h-[8px] bg-gradient-to-b from-[#5d6064] to-[#4f5256] shrink-0" />
        </div>

        {/* MAIN WHITE FRONT BOX COVER (exact Office H&B 2024 proportions) */}
        <div
          className="relative w-[198px] sm:w-[214px] h-[254px] sm:h-[270px] bg-white border-r border-slate-200/80 flex flex-col justify-between overflow-hidden"
          style={{
            boxShadow: '12px 14px 26px rgba(15,23,42,0.18), inset 1px 0 0 rgba(255,255,255,0.95)',
          }}
        >
          {/* Dark gray top cap edge */}
          <div className="w-full h-[9px] bg-gradient-to-b from-[#74777b] to-[#63666a] shrink-0" />

          {/* Main white body content */}
          <div className="relative flex-1 flex flex-col justify-between px-3 pt-2.5 pb-1.5 bg-gradient-to-b from-[#ffffff] via-[#fdfdfe] to-[#f9fafb]">
            {/* Top Header Row: Brand logo + wordmark on left, Platform pill + device count on right */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 pt-0.5 min-w-0">
                <BrandMark kind={t.brandKind} size="md" />
                <span className="text-[11px] font-semibold text-[#5a5a5a] tracking-tight truncate leading-none">
                  {t.brandName}
                </span>
              </div>
              <div className="flex flex-col items-end shrink-0">
                <span
                  className="px-1.5 py-[2px] rounded-[1.5px] text-[6.5px] font-bold text-white leading-none whitespace-nowrap"
                  style={{ background: t.platformHex }}
                >
                  {t.platformBadge}
                </span>
                <span className="text-[7px] font-bold text-[#2b2b2b] mt-[3px] leading-none whitespace-nowrap">
                  {t.deviceLine}
                </span>
              </div>
            </div>

            {/* Huge Clean 3-Line Retail Box Title */}
            <div className="mt-1.5 mb-1">
              <div className="text-[20px] sm:text-[22px] font-bold text-[#262626] leading-[0.96] tracking-[-0.03em] truncate">
                {t.titleLine1}
              </div>
              <div
                className="text-[15px] sm:text-[16px] font-bold leading-[1.06] tracking-[-0.025em] mt-[1px] truncate"
                style={{ color: t.accentHex }}
              >
                {t.titleLine2}
              </div>
              <div className="text-[17px] sm:text-[19px] font-bold text-[#262626] leading-[0.98] tracking-[-0.025em] mt-[1px] truncate">
                {t.titleLine3}
              </div>
            </div>

            {/* Split Middle Showcase: Left vertical mini app icons + Right large vibrant 3D emblem */}
            <div className="relative flex-1 grid grid-cols-[1fr_auto] items-end gap-1 pb-2">
              <div className="space-y-[5px] pb-0.5 z-10 min-w-0">
                {t.apps.map((app, idx) => (
                  <React.Fragment key={idx}>
                    <MiniAppIcon app={app} />
                  </React.Fragment>
                ))}
              </div>
              <div className="relative z-10 flex items-end justify-end -mr-0.5 -mb-0.5">
                <HeroBrandEmblem
                  kind={t.heroKind}
                  accent={t.accentHex}
                  secondary={t.secondaryHex}
                  deep={t.deepHex}
                />
              </div>
            </div>

            {/* Subtle soft-gray curved wave + clean 2-column footer strip */}
            <div className="relative -mx-3 -mb-1.5 pt-2 pb-2 px-3 bg-gradient-to-t from-[#e8ebee] via-[#f1f3f5] to-[#f8f9fa] border-t border-slate-200/70">
              {/* Gentle decorative SVG wave */}
              <svg
                viewBox="0 0 220 14"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -top-[12px] left-0 w-full h-[13px]"
              >
                <path
                  d="M0,12 C55,2 130,15 220,3 L220,14 L0,14 Z"
                  fill="#f3f5f7"
                />
              </svg>

              <div className="relative z-10 grid grid-cols-[0.95fr_auto_1.05fr] items-center gap-2">
                {/* Left Footer Item */}
                <div className="flex items-center gap-1.5 min-w-0">
                  {t.footerLeftIcon === 'cart' && (
                    <ShoppingCart className="w-[14px] h-[14px] text-[#262626] shrink-0 stroke-[1.8]" />
                  )}
                  {t.footerLeftIcon === 'shield' && (
                    <ShieldCheck className="w-[14px] h-[14px] text-[#262626] shrink-0 stroke-[1.8]" />
                  )}
                  {t.footerLeftIcon === 'clock' && (
                    <Clock className="w-[14px] h-[14px] text-[#262626] shrink-0 stroke-[1.8]" />
                  )}
                  <div className="leading-[1.12] min-w-0">
                    <div className="text-[6.2px] font-bold text-[#222] truncate">{t.footerLeftLine1}</div>
                    <div className="text-[5.8px] font-semibold text-[#444] truncate">{t.footerLeftLine2}</div>
                  </div>
                </div>

                {/* Thin Vertical Divider */}
                <span className="w-[1px] h-[18px] bg-slate-400/70 shrink-0" />

                {/* Right Footer Item */}
                <div className="flex items-center gap-1.5 min-w-0">
                  {t.footerRightIcon === 'server' ? (
                    <Server className="w-[14px] h-[14px] text-[#262626] shrink-0 stroke-[1.8]" />
                  ) : (
                    <Laptop className="w-[14px] h-[14px] text-[#262626] shrink-0 stroke-[1.8]" />
                  )}
                  <div className="leading-[1.12] min-w-0">
                    <div className="text-[6.2px] font-bold text-[#222] truncate">{t.footerRightLine1}</div>
                    <div className="text-[5.4px] font-medium text-[#4a4a4a] truncate">{t.footerRightLine2}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Dark gray bottom cap edge */}
          <div className="w-full h-[8px] bg-gradient-to-b from-[#66696d] to-[#54575b] shrink-0" />

          {/* Very subtle realistic matte studio wrap sheen */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgba(255,255,255,0.22)_0%,transparent_38%,rgba(255,255,255,0.08)_72%,transparent_94%)]" />
        </div>
      </div>
    </div>
  );
};
