import React from 'react';
import { Product } from '../types';
import {
  Mail,
  Infinity as InfinityIcon,
  ShieldCheck,
  Zap,
  Check,
  Headphones,
  Settings2,
} from 'lucide-react';

export interface BoxFeatureItem {
  label: string;
  sub: string;
  icon: 'mail' | 'infinity' | 'shield' | 'zap';
}

export interface SoftwareCardTheme {
  // Primary box copy tailored to exact product name, version, year & license type
  titleLine1: string;
  titleLine2: string; // Big version/year in brand color (e.g. "2024", "2021", "11 Pro")
  pillText: string; // e.g. "Email Bind License Key"
  validityText: string; // e.g. "Lifetime Validity"
  tagline: string; // Short punchy line under validity
  topCornerBadge: string; // Top-right ribbon badge
  spineName: string;
  spineVersion: string;
  spinePill: string;
  spineValidity: string;
  spineBottomUnit: string; // e.g. "1 PC"
  spineBottomSub: string; // e.g. "ACTIVATION"
  features: [BoxFeatureItem, BoxFeatureItem, BoxFeatureItem, BoxFeatureItem];
  included: [string, string, string, string];
  slogan: string;
  // Exact visual styling matching the white + curved swoosh + dark spine reference box
  primaryHex: string;
  secondaryHex: string;
  deepHex: string;
  darkSpineHex: string;
  accentBrightHex: string;
  iconKind:
    | 'project'
    | 'visio'
    | 'windows'
    | 'office'
    | 'm365'
    | 'mac'
    | 'vs'
    | 'server'
    | 'qh'
    | 'k7'
    | 'guardian'
    | 'renewal'
    | 'rma'
    | 'quote';
  // Surrounding catalog card styling (kept clean & pastel-shaded)
  cardBgClass: string;
  cardBorderClass: string;
  namePatchClass: string;
  nameTextClass: string;
  hoverShadowClass: string;
  boxShadowColor: string;
  stageBgClass: string;
}

function FeatureIcon({
  type,
  bg,
}: {
  type: BoxFeatureItem['icon'];
  bg: string;
}) {
  const cls = 'w-[7px] h-[7px] text-white';
  return (
    <span
      className="w-[12px] h-[12px] rounded-full flex items-center justify-center shrink-0 shadow-xs"
      style={{ background: bg }}
    >
      {type === 'mail' && <Mail className={cls} />}
      {type === 'infinity' && <InfinityIcon className={cls} />}
      {type === 'shield' && <ShieldCheck className={cls} />}
      {type === 'zap' && <Zap className={cls} />}
    </span>
  );
}

/**
 * Crisp 3D stacked software emblem modeled after the glossy green "P" tile stack
 * in the attached Project 2024 reference box.
 */
function BrandStackedEmblem({
  kind,
  primary,
  secondary,
  deep,
}: {
  kind: SoftwareCardTheme['iconKind'];
  primary: string;
  secondary: string;
  deep: string;
}) {
  const gradMain = `linear-gradient(145deg, ${secondary} 0%, ${primary} 55%, ${deep} 100%)`;
  const gradBack = `linear-gradient(145deg, ${primary} 0%, ${deep} 100%)`;

  // Stacked geometric tile icons (Project P, Visio V, Office O, VS, QH, K7, G, Mac, Utility)
  const letterMap: Partial<Record<SoftwareCardTheme['iconKind'], string>> = {
    project: 'P',
    visio: 'V',
    office: 'O',
    vs: 'VS',
    qh: 'QH',
    k7: 'K7',
    guardian: 'G',
    mac: 'Mac',
    renewal: 'RM',
    rma: 'R',
    quote: 'SQ',
  };

  if (kind === 'windows') {
    return (
      <div className="relative w-[56px] h-[48px] flex items-center justify-center drop-shadow-[0_6px_10px_rgba(0,0,0,0.22)]">
        <div
          className="absolute right-0.5 top-0 w-[34px] h-[42px] rounded-[6px] opacity-40"
          style={{ background: gradBack }}
        />
        <div
          className="relative grid grid-cols-2 gap-[3px] w-[42px] h-[42px] p-[5px] rounded-[7px] shadow-md"
          style={{
            background: gradMain,
            transform: 'perspective(160px) rotateY(10deg)',
          }}
        >
          <span className="bg-white/95 rounded-[1.5px]" />
          <span className="bg-white/95 rounded-[1.5px]" />
          <span className="bg-white/95 rounded-[1.5px]" />
          <span className="bg-white/95 rounded-[1.5px]" />
        </div>
      </div>
    );
  }

  if (kind === 'm365') {
    return (
      <div className="relative w-[56px] h-[48px] flex items-center justify-center drop-shadow-[0_6px_10px_rgba(0,0,0,0.22)]">
        <div
          className="w-[44px] h-[44px] rounded-2xl flex items-center justify-center shadow-md"
          style={{ background: gradMain }}
        >
          <div className="w-[28px] h-[28px] rounded-full border-[5px] border-white/95 flex items-center justify-center shadow-inner">
            <span className="text-[7px] font-black text-white leading-none">365</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'server') {
    return (
      <div className="relative w-[56px] h-[48px] flex items-center justify-center drop-shadow-[0_6px_10px_rgba(0,0,0,0.22)]">
        <div
          className="w-[44px] h-[42px] rounded-[7px] p-[6px] flex flex-col justify-between shadow-md"
          style={{
            background: gradMain,
            transform: 'perspective(160px) rotateY(10deg)',
          }}
        >
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-[7px] rounded-[2px] bg-white/95 flex items-center justify-between px-1"
            >
              <span className="w-[14px] h-[2px] rounded-full bg-slate-400/70" />
              <span
                className="w-[4px] h-[4px] rounded-full"
                style={{ background: idx === 0 ? '#22c55e' : secondary }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const label = letterMap[kind] || 'P';
  const fontSize = label.length >= 3 ? 'text-[12px]' : label.length === 2 ? 'text-[15px]' : 'text-[22px]';

  return (
    <div className="relative w-[62px] h-[52px] select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.24)]">
      {/* Rear layered glossy tiles matching Project 2024 box emblem */}
      <div
        className="absolute right-[2px] top-[2px] w-[30px] h-[16px] rounded-[4px] shadow-xs opacity-90"
        style={{ background: `linear-gradient(135deg, ${secondary}, ${primary})` }}
      />
      <div
        className="absolute right-[1px] top-[18px] w-[32px] h-[14px] rounded-[4px] shadow-xs"
        style={{ background: `linear-gradient(135deg, ${primary}, ${deep})` }}
      />
      <div
        className="absolute right-[0px] bottom-[3px] w-[38px] h-[15px] rounded-[4px] shadow-sm"
        style={{ background: `linear-gradient(135deg, ${secondary}, ${primary})` }}
      />
      {/* Front primary letter tile */}
      <div
        className={`absolute left-[2px] top-[9px] w-[36px] h-[36px] rounded-[7px] flex items-center justify-center font-black text-white tracking-tighter border border-white/30 shadow-[0_6px_14px_rgba(0,0,0,0.28)] ${fontSize}`}
        style={{ background: gradMain }}
      >
        <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[6px] bg-gradient-to-b from-white/35 to-transparent" />
        <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">{label}</span>
      </div>
    </div>
  );
}

interface PalettePreset {
  primaryHex: string;
  secondaryHex: string;
  deepHex: string;
  darkSpineHex: string;
  accentBrightHex: string;
  cardBgClass: string;
  cardBorderClass: string;
  namePatchClass: string;
  nameTextClass: string;
  hoverShadowClass: string;
  boxShadowColor: string;
  stageBgClass: string;
}

const PALETTES: Record<string, PalettePreset> = {
  green: {
    primaryHex: '#15803d',
    secondaryHex: '#4ade80',
    deepHex: '#064e3b',
    darkSpineHex: '#071c12',
    accentBrightHex: '#4ade80',
    cardBgClass: 'bg-gradient-to-b from-emerald-50 via-[#f2fcf5] to-lime-50/70',
    cardBorderClass: 'border-emerald-200/90 hover:border-emerald-400',
    namePatchClass: 'bg-gradient-to-r from-emerald-100 via-lime-50 to-emerald-100 border-emerald-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(21,128,61,0.12)]',
    nameTextClass: 'text-emerald-950 group-hover:text-emerald-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(21,128,61,0.28)]',
    boxShadowColor: 'rgba(6,78,59,0.40)',
    stageBgClass: 'bg-gradient-to-b from-emerald-50/60 via-white to-emerald-100/45',
  },
  emerald: {
    primaryHex: '#16a34a',
    secondaryHex: '#22c55e',
    deepHex: '#14532d',
    darkSpineHex: '#061a10',
    accentBrightHex: '#86efac',
    cardBgClass: 'bg-gradient-to-b from-green-50 via-[#f4fdf6] to-emerald-50/80',
    cardBorderClass: 'border-green-200/90 hover:border-green-400',
    namePatchClass: 'bg-gradient-to-r from-green-100 via-emerald-50 to-green-100 border-green-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(22,163,74,0.12)]',
    nameTextClass: 'text-green-950 group-hover:text-green-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(22,163,74,0.28)]',
    boxShadowColor: 'rgba(20,83,45,0.40)',
    stageBgClass: 'bg-gradient-to-b from-green-50/60 via-white to-green-100/45',
  },
  orange: {
    primaryHex: '#ea580c',
    secondaryHex: '#fb923c',
    deepHex: '#9a3412',
    darkSpineHex: '#1f0e06',
    accentBrightHex: '#fdba74',
    cardBgClass: 'bg-gradient-to-b from-orange-50 via-[#fff7ef] to-amber-50/80',
    cardBorderClass: 'border-orange-200/90 hover:border-orange-400',
    namePatchClass: 'bg-gradient-to-r from-orange-100 via-amber-50 to-orange-100 border-orange-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(234,88,12,0.12)]',
    nameTextClass: 'text-orange-950 group-hover:text-orange-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(234,88,12,0.28)]',
    boxShadowColor: 'rgba(154,52,18,0.40)',
    stageBgClass: 'bg-gradient-to-b from-orange-50/60 via-white to-amber-100/45',
  },
  amber: {
    primaryHex: '#d97706',
    secondaryHex: '#fbbf24',
    deepHex: '#92400e',
    darkSpineHex: '#1f1306',
    accentBrightHex: '#fcd34d',
    cardBgClass: 'bg-gradient-to-b from-amber-50 via-[#fffbeb] to-orange-50/70',
    cardBorderClass: 'border-amber-200/90 hover:border-amber-400',
    namePatchClass: 'bg-gradient-to-r from-amber-100 via-yellow-50 to-amber-100 border-amber-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(217,119,6,0.12)]',
    nameTextClass: 'text-amber-950 group-hover:text-amber-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(217,119,6,0.26)]',
    boxShadowColor: 'rgba(146,64,14,0.38)',
    stageBgClass: 'bg-gradient-to-b from-amber-50/60 via-white to-amber-100/40',
  },
  red: {
    primaryHex: '#dc2626',
    secondaryHex: '#f87171',
    deepHex: '#991b1b',
    darkSpineHex: '#1f0808',
    accentBrightHex: '#fca5a5',
    cardBgClass: 'bg-gradient-to-b from-red-50 via-[#fff5f5] to-orange-50/70',
    cardBorderClass: 'border-red-200/90 hover:border-red-400',
    namePatchClass: 'bg-gradient-to-r from-red-100 via-rose-50 to-red-100 border-red-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(220,38,38,0.12)]',
    nameTextClass: 'text-red-950 group-hover:text-red-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(220,38,38,0.26)]',
    boxShadowColor: 'rgba(153,27,27,0.40)',
    stageBgClass: 'bg-gradient-to-b from-red-50/55 via-white to-rose-100/40',
  },
  crimson: {
    primaryHex: '#be123c',
    secondaryHex: '#fb7185',
    deepHex: '#881337',
    darkSpineHex: '#1a0714',
    accentBrightHex: '#fda4af',
    cardBgClass: 'bg-gradient-to-b from-rose-50 via-[#fff1f4] to-indigo-50/70',
    cardBorderClass: 'border-rose-200/90 hover:border-rose-400',
    namePatchClass: 'bg-gradient-to-r from-rose-100 via-pink-50 to-rose-100 border-rose-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(190,18,60,0.12)]',
    nameTextClass: 'text-rose-950 group-hover:text-rose-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(190,18,60,0.26)]',
    boxShadowColor: 'rgba(136,19,55,0.40)',
    stageBgClass: 'bg-gradient-to-b from-rose-50/55 via-white to-pink-100/40',
  },
  blue: {
    primaryHex: '#1d4ed8',
    secondaryHex: '#60a5fa',
    deepHex: '#1e3a8a',
    darkSpineHex: '#07122b',
    accentBrightHex: '#60a5fa',
    cardBgClass: 'bg-gradient-to-b from-blue-50 via-[#f2f7ff] to-sky-50/80',
    cardBorderClass: 'border-blue-200/90 hover:border-blue-400',
    namePatchClass: 'bg-gradient-to-r from-blue-100 via-sky-50 to-blue-100 border-blue-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(29,78,216,0.12)]',
    nameTextClass: 'text-blue-950 group-hover:text-blue-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(29,78,216,0.28)]',
    boxShadowColor: 'rgba(30,58,138,0.40)',
    stageBgClass: 'bg-gradient-to-b from-blue-50/60 via-white to-sky-100/45',
  },
  sky: {
    primaryHex: '#0284c7',
    secondaryHex: '#38bdf8',
    deepHex: '#075985',
    darkSpineHex: '#061726',
    accentBrightHex: '#38bdf8',
    cardBgClass: 'bg-gradient-to-b from-sky-50 via-[#f0f9ff] to-cyan-50/80',
    cardBorderClass: 'border-sky-200/90 hover:border-sky-400',
    namePatchClass: 'bg-gradient-to-r from-sky-100 via-cyan-50 to-sky-100 border-sky-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(2,132,199,0.12)]',
    nameTextClass: 'text-sky-950 group-hover:text-sky-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(2,132,199,0.28)]',
    boxShadowColor: 'rgba(7,89,133,0.40)',
    stageBgClass: 'bg-gradient-to-b from-sky-50/60 via-white to-cyan-100/45',
  },
  indigo: {
    primaryHex: '#4338ca',
    secondaryHex: '#818cf8',
    deepHex: '#312e81',
    darkSpineHex: '#0d0c26',
    accentBrightHex: '#a5b4fc',
    cardBgClass: 'bg-gradient-to-b from-indigo-50 via-[#f4f5ff] to-blue-50/80',
    cardBorderClass: 'border-indigo-200/90 hover:border-indigo-400',
    namePatchClass: 'bg-gradient-to-r from-indigo-100 via-violet-50 to-indigo-100 border-indigo-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(67,56,202,0.12)]',
    nameTextClass: 'text-indigo-950 group-hover:text-indigo-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(67,56,202,0.28)]',
    boxShadowColor: 'rgba(49,46,129,0.40)',
    stageBgClass: 'bg-gradient-to-b from-indigo-50/60 via-white to-blue-100/45',
  },
  purple: {
    primaryHex: '#6d28d9',
    secondaryHex: '#c084fc',
    deepHex: '#4c1d95',
    darkSpineHex: '#170a2b',
    accentBrightHex: '#d8b4fe',
    cardBgClass: 'bg-gradient-to-b from-purple-50 via-[#f9f5ff] to-fuchsia-50/75',
    cardBorderClass: 'border-purple-200/90 hover:border-purple-400',
    namePatchClass: 'bg-gradient-to-r from-purple-100 via-fuchsia-50 to-purple-100 border-purple-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(109,40,217,0.12)]',
    nameTextClass: 'text-purple-950 group-hover:text-purple-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(109,40,217,0.28)]',
    boxShadowColor: 'rgba(76,29,149,0.40)',
    stageBgClass: 'bg-gradient-to-b from-purple-50/60 via-white to-fuchsia-100/40',
  },
  magenta: {
    primaryHex: '#be185d',
    secondaryHex: '#f472b6',
    deepHex: '#701a75',
    darkSpineHex: '#21071b',
    accentBrightHex: '#f9a8d4',
    cardBgClass: 'bg-gradient-to-b from-pink-50 via-[#fdf2f8] to-purple-50/75',
    cardBorderClass: 'border-pink-200/90 hover:border-pink-400',
    namePatchClass: 'bg-gradient-to-r from-pink-100 via-rose-50 to-pink-100 border-pink-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(190,24,93,0.12)]',
    nameTextClass: 'text-pink-950 group-hover:text-pink-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(190,24,93,0.28)]',
    boxShadowColor: 'rgba(112,26,117,0.40)',
    stageBgClass: 'bg-gradient-to-b from-pink-50/60 via-white to-purple-100/40',
  },
  teal: {
    primaryHex: '#0f766e',
    secondaryHex: '#2dd4bf',
    deepHex: '#115e59',
    darkSpineHex: '#061c1b',
    accentBrightHex: '#5eead4',
    cardBgClass: 'bg-gradient-to-b from-teal-50 via-[#f0fdfa] to-cyan-50/75',
    cardBorderClass: 'border-teal-200/90 hover:border-teal-400',
    namePatchClass: 'bg-gradient-to-r from-teal-100 via-cyan-50 to-teal-100 border-teal-300/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(15,118,110,0.12)]',
    nameTextClass: 'text-teal-950 group-hover:text-teal-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(15,118,110,0.28)]',
    boxShadowColor: 'rgba(17,94,89,0.40)',
    stageBgClass: 'bg-gradient-to-b from-teal-50/60 via-white to-cyan-100/45',
  },
  slate: {
    primaryHex: '#334155',
    secondaryHex: '#94a3b8',
    deepHex: '#0f172a',
    darkSpineHex: '#090e1a',
    accentBrightHex: '#cbd5e1',
    cardBgClass: 'bg-gradient-to-b from-slate-100 via-[#f8fafc] to-blue-50/60',
    cardBorderClass: 'border-slate-300/90 hover:border-slate-400',
    namePatchClass: 'bg-gradient-to-r from-slate-100 via-white to-slate-100 border-slate-300/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_3px_10px_rgba(15,23,42,0.10)]',
    nameTextClass: 'text-slate-900 group-hover:text-blue-700',
    hoverShadowClass: 'hover:shadow-[0_24px_48px_-12px_rgba(15,23,42,0.24)]',
    boxShadowColor: 'rgba(15,23,42,0.38)',
    stageBgClass: 'bg-gradient-to-b from-slate-100/60 via-white to-slate-200/45',
  },
};

function makeBox(
  paletteKey: keyof typeof PALETTES,
  config: Omit<SoftwareCardTheme, keyof PalettePreset>
): SoftwareCardTheme {
  return {
    ...PALETTES[paletteKey],
    ...config,
  };
}

export function getSoftwareCardTheme(product: Product): SoftwareCardTheme {
  const n = (product.name || '').toLowerCase();

  // 1. QUICK HEAL (5 distinct editions)
  if (n.includes('quick heal')) {
    if (n.includes('total security')) {
      return makeBox('green', {
        titleLine1: 'Quick Heal',
        titleLine2: 'Total',
        pillText: 'Total Security Suite',
        validityText: 'Genuine License',
        tagline: 'Scan. Shield. Bank Safely.',
        topCornerBadge: 'COMPLETE SECURITY',
        spineName: 'Quick Heal',
        spineVersion: 'Total',
        spinePill: 'TOTAL SECURITY KEY',
        spineValidity: 'GENUINE LICENSE',
        spineBottomUnit: '1 PC',
        spineBottomSub: 'SECURITY',
        features: [
          { label: 'Anti-Ransomware', sub: 'Real-time file shield', icon: 'shield' },
          { label: 'Safe Banking', sub: 'Protected transactions', icon: 'zap' },
          { label: 'Instant Key', sub: 'Via email delivery', icon: 'mail' },
          { label: 'Light & Fast', sub: 'Zero PC slowdown', icon: 'infinity' },
        ],
        included: [
          'Quick Heal Total Security',
          'Genuine Product Key',
          'Web & Privacy Guard',
          'Instant Digital Delivery',
        ],
        slogan: 'STAY PROTECTED • BANK SAFE • BROWSE FREE',
        iconKind: 'qh',
      });
    }
    if (n.includes('pro') && n.includes('3 years')) {
      return makeBox('orange', {
        titleLine1: 'Quick Heal',
        titleLine2: 'Pro 3Y',
        pillText: '1 User • 3 Years Key',
        validityText: '3 Years Validity',
        tagline: 'Defend. Speed Up. Stay Safe.',
        topCornerBadge: '3 YEARS PACK',
        spineName: 'Quick Heal',
        spineVersion: 'Pro 3Y',
        spinePill: '1 USER • 3 YEARS',
        spineValidity: '3 YEARS VALIDITY',
        spineBottomUnit: '1 PC',
        spineBottomSub: '3 YEARS',
        features: [
          { label: '3-Year Shield', sub: '36 months coverage', icon: 'infinity' },
          { label: 'Malware Block', sub: 'Live threat defense', icon: 'shield' },
          { label: 'Fast Setup', sub: 'Instant key email', icon: 'mail' },
          { label: 'Web Security', sub: 'Phishing protection', icon: 'zap' },
        ],
        included: [
          'Quick Heal Antivirus Pro',
          '1 User • 3 Years Validity',
          'Official Digital License',
          'Instant Email Delivery',
        ],
        slogan: '3 YEARS SHIELD • ZERO WORRIES • GENUINE KEY',
        iconKind: 'qh',
      });
    }
    const is3U = n.includes('3 users');
    const is2U = n.includes('2 users');
    const users = is3U ? '3 Users' : is2U ? '2 Users' : '1 User';
    const shortU = is3U ? '3 PCs' : is2U ? '2 PCs' : '1 PC';
    return makeBox(is3U ? 'red' : is2U ? 'amber' : 'orange', {
      titleLine1: 'Quick Heal',
      titleLine2: is3U ? 'IS 3U' : is2U ? 'IS 2U' : 'IS 1U',
      pillText: `${users} • 1 Year Key`,
      validityText: '1 Year Validity',
      tagline: 'Browse. Shop. Bank with Ease.',
      topCornerBadge: `${shortU.toUpperCase()} • 1 YEAR`,
      spineName: 'Quick Heal',
      spineVersion: is3U ? 'IS 3U' : is2U ? 'IS 2U' : 'IS 1U',
      spinePill: `${users.toUpperCase()} • 1 YEAR`,
      spineValidity: '1 YEAR VALIDITY',
      spineBottomUnit: shortU.toUpperCase(),
      spineBottomSub: '1 YEAR',
      features: [
        { label: `${users} Pack`, sub: `Covers ${shortU} safely`, icon: 'shield' },
        { label: 'Safe Banking', sub: 'Secure online pay', icon: 'zap' },
        { label: '1 Year Plan', sub: 'Auto threat updates', icon: 'infinity' },
        { label: 'Quick Email', sub: 'Instant key delivery', icon: 'mail' },
      ],
      included: [
        'Quick Heal Internet Sec.',
        `${users} • 1 Year Key`,
        'Browsing & Email Guard',
        'Instant Digital Delivery',
      ],
      slogan: 'SAFE BROWSING • SMART SECURITY • FAST PC',
      iconKind: 'qh',
    });
  }

  // 2. K7 TOTAL SECURITY
  if (n.includes('k7')) {
    return makeBox('crimson', {
      titleLine1: 'K7 Total',
      titleLine2: '10U • 3Y',
      pillText: '10 Users • 3 Years Key',
      validityText: '3 Years Validity',
      tagline: 'Heavy Defense. Zero Slowdown.',
      topCornerBadge: '10 PCS • 3 YEARS',
      spineName: 'K7 Total',
      spineVersion: '10U 3Y',
      spinePill: '10 USERS • 3 YEARS',
      spineValidity: '3 YEARS VALIDITY',
      spineBottomUnit: '10 PCs',
      spineBottomSub: '3 YEARS',
      features: [
        { label: '10 Devices', sub: 'Office & family pack', icon: 'shield' },
        { label: '3 Years Plan', sub: '36 months validity', icon: 'infinity' },
        { label: 'Fast Scanner', sub: 'Ultra-light engine', icon: 'zap' },
        { label: 'Email Key', sub: 'Instant license code', icon: 'mail' },
      ],
      included: [
        'K7 Total Security Full',
        '10 Users • 3 Years Key',
        'USB & Ransomware Guard',
        'Instant Digital Delivery',
      ],
      slogan: 'PROTECT 10 PCS • 3 YEARS • TOTAL DEFENSE',
      iconKind: 'k7',
    });
  }

  // 3. GUARDIAN (2 editions)
  if (n.includes('guardian')) {
    const isNet = n.includes('net secure');
    return makeBox(isNet ? 'teal' : 'sky', {
      titleLine1: 'Guardian',
      titleLine2: isNet ? 'Net Sec' : 'IS 1Y',
      pillText: '1 User • 1 Year Key',
      validityText: '1 Year Validity',
      tagline: 'Detect. Block. Browse Clean.',
      topCornerBadge: '1 USER • 1 YEAR',
      spineName: 'Guardian',
      spineVersion: isNet ? 'NetSec' : 'IS 1Y',
      spinePill: '1 USER • 1 YEAR KEY',
      spineValidity: '1 YEAR VALIDITY',
      spineBottomUnit: '1 PC',
      spineBottomSub: '1 YEAR',
      features: [
        { label: 'Live Shield', sub: 'Virus & spyware block', icon: 'shield' },
        { label: '1 Year Valid', sub: 'Daily definition sync', icon: 'infinity' },
        { label: 'Instant Key', sub: 'Fast email delivery', icon: 'mail' },
        { label: 'Quick Setup', sub: 'Easy 2-min install', icon: 'zap' },
      ],
      included: [
        isNet ? 'Guardian Net Secure' : 'Guardian Internet Sec.',
        '1 User • 1 Year License',
        'Safe Web & Email Shield',
        'Instant Digital Delivery',
      ],
      slogan: 'CLEAN PC • SMART SHIELD • TRUSTED PROTECTION',
      iconKind: 'guardian',
    });
  }

  // 4. WINDOWS SERVER (check BEFORE generic 'windows')
  if (n.includes('server')) {
    const is2025 = n.includes('2025');
    return makeBox(is2025 ? 'indigo' : 'teal', {
      titleLine1: 'Server',
      titleLine2: is2025 ? '2025' : '2022',
      pillText: 'Standard Lifetime Key',
      validityText: 'Lifetime Validity',
      tagline: 'Scale. Secure. Run Enterprise.',
      topCornerBadge: 'STANDARD EDITION',
      spineName: 'Win Server',
      spineVersion: is2025 ? '2025' : '2022',
      spinePill: 'STANDARD LIFETIME KEY',
      spineValidity: 'LIFETIME VALIDITY',
      spineBottomUnit: 'SRV',
      spineBottomSub: 'STANDARD',
      features: [
        { label: 'Standard OS', sub: 'Commercial grade key', icon: 'shield' },
        { label: 'Lifetime Use', sub: 'No annual renewal', icon: 'infinity' },
        { label: 'Email Delivery', sub: 'Key sent instantly', icon: 'mail' },
        { label: 'Ready Setup', sub: 'Clean ISO activation', icon: 'zap' },
      ],
      included: [
        `Windows Server ${is2025 ? '2025' : '2022'} Std`,
        'Genuine Product Key',
        'Lifetime Validity',
        'Instant Digital Delivery',
      ],
      slogan: 'ENTERPRISE POWER • ALWAYS ON • FULL CONTROL',
      iconKind: 'server',
    });
  }

  // 5. MICROSOFT PROJECT (2019 & 2021 — matches the attached green reference box!)
  if (n.includes('project')) {
    const year = n.includes('2021') ? '2021' : '2019';
    return makeBox(year === '2021' ? 'emerald' : 'green', {
      titleLine1: 'Project',
      titleLine2: year,
      pillText: 'Professional License Key',
      validityText: 'Lifetime Validity',
      tagline: 'Plan. Manage. Deliver with Ease.',
      topCornerBadge: 'PRO LICENSE KEY',
      spineName: 'Project',
      spineVersion: year,
      spinePill: 'PROFESSIONAL KEY',
      spineValidity: 'LIFETIME VALIDITY',
      spineBottomUnit: '1 PC',
      spineBottomSub: 'ACTIVATION',
      features: [
        { label: 'Pro Edition', sub: 'Full Gantt & timelines', icon: 'zap' },
        { label: 'Lifetime Valid', sub: 'Use forever, no expiry', icon: 'infinity' },
        { label: '1-Time Active', sub: 'Genuine license key', icon: 'shield' },
        { label: 'Fast Setup', sub: 'Step-by-step guide', icon: 'mail' },
      ],
      included: [
        `Project ${year} Full Version`,
        'Professional License Key',
        'Lifetime Validity',
        'Instant Digital Delivery',
      ],
      slogan: 'UNLOCK PRODUCTIVITY • PLAN SMART • DELIVER SUCCESS',
      iconKind: 'project',
    });
  }

  // 6. MICROSOFT VISIO (2019 & 2021)
  if (n.includes('visio')) {
    const year = n.includes('2021') ? '2021' : '2019';
    return makeBox(year === '2021' ? 'blue' : 'sky', {
      titleLine1: 'Visio',
      titleLine2: year,
      pillText: 'Professional License Key',
      validityText: 'Lifetime Validity',
      tagline: 'Design. Diagram. Simplify Flow.',
      topCornerBadge: 'PRO DIAGRAMMING',
      spineName: 'Visio',
      spineVersion: year,
      spinePill: 'PROFESSIONAL KEY',
      spineValidity: 'LIFETIME VALIDITY',
      spineBottomUnit: '1 PC',
      spineBottomSub: 'ACTIVATION',
      features: [
        { label: 'Pro Templates', sub: 'Flowcharts & CAD maps', icon: 'zap' },
        { label: 'Lifetime Valid', sub: 'One-time purchase', icon: 'infinity' },
        { label: 'Genuine Key', sub: 'Verified activation', icon: 'shield' },
        { label: 'Email Delivery', sub: 'Instant key dispatch', icon: 'mail' },
      ],
      included: [
        `Visio Pro ${year} Full`,
        'Genuine License Key',
        'Lifetime Validity',
        'Instant Digital Delivery',
      ],
      slogan: 'VISUALIZE IDEAS • DIAGRAM FAST • BUILD SMARTER',
      iconKind: 'visio',
    });
  }

  // 7. VISUAL STUDIO 2019 PRO
  if (n.includes('visual studio')) {
    return makeBox('purple', {
      titleLine1: 'Visual Studio',
      titleLine2: '2019',
      pillText: 'Professional IDE Key',
      validityText: 'Lifetime Validity',
      tagline: 'Code. Debug. Ship Faster.',
      topCornerBadge: 'DEVELOPER PRO',
      spineName: 'Vis. Studio',
      spineVersion: '2019',
      spinePill: 'PRO DEVELOPER KEY',
      spineValidity: 'LIFETIME VALIDITY',
      spineBottomUnit: '1 PC',
      spineBottomSub: 'PRO IDE',
      features: [
        { label: 'Pro IDE Suite', sub: '.NET, C++ & Web apps', icon: 'zap' },
        { label: 'Lifetime Valid', sub: 'No monthly billing', icon: 'infinity' },
        { label: 'Genuine Key', sub: 'Official activation', icon: 'shield' },
        { label: 'Instant Mail', sub: 'Delivered in minutes', icon: 'mail' },
      ],
      included: [
        'Visual Studio 2019 Pro',
        'Genuine Developer Key',
        'Lifetime Validity',
        'Instant Digital Delivery',
      ],
      slogan: 'CODE SMARTER • DEBUG FASTER • SHIP WITH POWER',
      iconKind: 'vs',
    });
  }

  // 8. OFFICE & MICROSOFT 365 (7 distinct editions — checked BEFORE generic 'windows')
  if (n.includes('office') || n.includes('365')) {
    if (n.includes('365')) {
      return makeBox('purple', {
        titleLine1: 'Office',
        titleLine2: '365',
        pillText: '5 Devices • 1 Year Plan',
        validityText: '1 Year Validity',
        tagline: 'Win. Mac. Android. iPad.',
        topCornerBadge: '5 DEVICES • 1 YEAR',
        spineName: 'Office',
        spineVersion: '365',
        spinePill: '5 DEVICES • 1 YEAR',
        spineValidity: 'MULTI-PLATFORM',
        spineBottomUnit: '5 DEV',
        spineBottomSub: '1 YEAR',
        features: [
          { label: '5 Devices', sub: 'PC, Mac & Mobile apps', icon: 'zap' },
          { label: '1 Year Cloud', sub: 'Updates & full suite', icon: 'infinity' },
          { label: 'Genuine Plan', sub: 'Secure account setup', icon: 'shield' },
          { label: 'Email Invite', sub: 'Fast digital setup', icon: 'mail' },
        ],
        included: [
          'Office 365 Full Apps',
          '5 Devices • 1 Year',
          'Win / Mac / iPad / Phone',
          'Instant Digital Delivery',
        ],
        slogan: 'WORK ANYWHERE • SYNC FAST • ALL DEVICES',
        iconKind: 'm365',
      });
    }
    if (n.includes('mac') && !n.includes('2024')) {
      return makeBox('slate', {
        titleLine1: 'Office Mac',
        titleLine2: '2021',
        pillText: 'Mac Email Bind Key',
        validityText: 'Lifetime Validity',
        tagline: 'Home & Business for macOS.',
        topCornerBadge: 'MAC BIND KEY',
        spineName: 'Office Mac',
        spineVersion: '2021',
        spinePill: 'MAC EMAIL BIND KEY',
        spineValidity: 'LIFETIME VALIDITY',
        spineBottomUnit: '1 MAC',
        spineBottomSub: 'LIFETIME',
        features: [
          { label: 'Email Bind', sub: 'Linked to MS account', icon: 'mail' },
          { label: 'Lifetime Valid', sub: 'One-time macOS key', icon: 'infinity' },
          { label: 'Native macOS', sub: 'Intel & Apple Silicon', icon: 'shield' },
          { label: 'Easy Install', sub: 'Official setup guide', icon: 'zap' },
        ],
        included: [
          'Office 2021 H&B (Mac)',
          'Email Bind License Key',
          'Lifetime Validity',
          'Instant Digital Delivery',
        ],
        slogan: 'BUILT FOR MAC • BIND FOREVER • WORK PRO',
        iconKind: 'mac',
      });
    }
    if (n.includes('2024')) {
      return makeBox('magenta', {
        titleLine1: 'Office',
        titleLine2: '2024',
        pillText: 'Home & Business Key',
        validityText: 'Win / Mac Lifetime',
        tagline: 'Create. Present. Excel Daily.',
        topCornerBadge: '2024 EDITION',
        spineName: 'Office',
        spineVersion: '2024',
        spinePill: 'HOME & BUSINESS 2024',
        spineValidity: 'LIFETIME VALIDITY',
        spineBottomUnit: '1 DEV',
        spineBottomSub: 'WIN / MAC',
        features: [
          { label: '2024 Suite', sub: 'Word, Excel, Outlook', icon: 'zap' },
          { label: 'Lifetime Valid', sub: 'No recurring fee', icon: 'infinity' },
          { label: 'Win & Mac', sub: '1 device full license', icon: 'shield' },
          { label: 'Email Key', sub: 'Instant key delivery', icon: 'mail' },
        ],
        included: [
          'Office H&B 2024 Full',
          '1 Device Win/Mac Key',
          'Lifetime Validity',
          'Instant Digital Delivery',
        ],
        slogan: 'NEXT-GEN OFFICE • FAST WORK • LIFETIME POWER',
        iconKind: 'office',
      });
    }
    if (n.includes('2021') && n.includes('bind')) {
      return makeBox('magenta', {
        titleLine1: 'Office',
        titleLine2: '2021',
        pillText: 'Email Bind License Key',
        validityText: 'Lifetime Validity',
        tagline: 'Pro Plus • Reinstall Anytime.',
        topCornerBadge: 'EMAIL BIND KEY',
        spineName: 'Office',
        spineVersion: '2021',
        spinePill: 'EMAIL BIND LICENSE',
        spineValidity: 'LIFETIME VALIDITY',
        spineBottomUnit: '1 PC',
        spineBottomSub: 'BIND KEY',
        features: [
          { label: 'Email Bind', sub: 'Secure MS account key', icon: 'mail' },
          { label: 'Lifetime Valid', sub: 'Use forever, no expiry', icon: 'infinity' },
          { label: 'Pro Plus Full', sub: 'Word, Excel, PPT, etc.', icon: 'shield' },
          { label: 'Easy Setup', sub: 'Instant instructions', icon: 'zap' },
        ],
        included: [
          'Office 2021 Pro Plus',
          'Email Bind License Key',
          'Lifetime Validity',
          'Instant Digital Delivery',
        ],
        slogan: 'BIND ONCE • USE FOREVER • FULL PRO PLUS',
        iconKind: 'office',
      });
    }
    if (n.includes('2021') && n.includes('phone')) {
      return makeBox('amber', {
        titleLine1: 'Office',
        titleLine2: '2021',
        pillText: 'Phone Activation Key',
        validityText: 'Lifetime Validity',
        tagline: 'Pro Plus • Genuine 1 PC Key.',
        topCornerBadge: 'PHONE ACTIVATION',
        spineName: 'Office',
        spineVersion: '2021',
        spinePill: 'PHONE ACTIVATION KEY',
        spineValidity: 'LIFETIME VALIDITY',
        spineBottomUnit: '1 PC',
        spineBottomSub: 'PHONE KEY',
        features: [
          { label: 'Phone Active', sub: 'Guided confirmation ID', icon: 'shield' },
          { label: 'Lifetime Valid', sub: 'One-time purchase', icon: 'infinity' },
          { label: 'Full Pro Plus', sub: 'All core Office apps', icon: 'zap' },
          { label: 'Email Dispatch', sub: 'Instant key delivery', icon: 'mail' },
        ],
        included: [
          'Office 2021 Pro Plus',
          'Phone Activation Key',
          'Lifetime Validity',
          'Instant Digital Delivery',
        ],
        slogan: 'COMPLETE SUITE • ONE-TIME PAY • LIFETIME USE',
        iconKind: 'office',
      });
    }
    const is2021 = n.includes('2021');
    return makeBox(is2021 ? 'red' : 'orange', {
      titleLine1: 'Office',
      titleLine2: is2021 ? '2021' : '2019',
      pillText: 'Online Activation Key',
      validityText: 'Lifetime Validity',
      tagline: 'Pro Plus • Word, Excel, PPT.',
      topCornerBadge: 'ONLINE ACTIVATION',
      spineName: 'Office',
      spineVersion: is2021 ? '2021' : '2019',
      spinePill: 'ONLINE ACTIVATION KEY',
      spineValidity: 'LIFETIME VALIDITY',
      spineBottomUnit: '1 PC',
      spineBottomSub: 'ONLINE KEY',
      features: [
        { label: 'Online Active', sub: 'Direct key activation', icon: 'zap' },
        { label: 'Lifetime Valid', sub: 'No monthly renewals', icon: 'infinity' },
        { label: 'Pro Plus Full', sub: 'Complete Office pack', icon: 'shield' },
        { label: 'Instant Email', sub: 'Key sent right away', icon: 'mail' },
      ],
      included: [
        `Office ${is2021 ? '2021' : '2019'} Pro Plus`,
        'Online Activation Key',
        'Lifetime Validity',
        'Instant Digital Delivery',
      ],
      slogan: 'CREATE FAST • WORK SMARTER • PRO PRODUCTIVITY',
      iconKind: 'office',
    });
  }

  // 9. WINDOWS 10 & 11 (4 distinct editions)
  if (n.includes('windows')) {
    const is11 = n.includes('11');
    const isEnt = n.includes('enterprise');
    const ver = is11 ? '11' : '10';
    const editionShort = isEnt ? 'Ent' : 'Pro';
    const editionFull = isEnt ? 'Enterprise OS Key' : 'Retail License Key';
    const palette: keyof typeof PALETTES = is11
      ? isEnt
        ? 'indigo'
        : 'blue'
      : isEnt
      ? 'teal'
      : 'sky';

    return makeBox(palette, {
      titleLine1: 'Windows',
      titleLine2: `${ver} ${editionShort}`,
      pillText: editionFull,
      validityText: 'Lifetime Validity',
      tagline: is11 ? 'Fast. Modern. Ultra-Secure.' : 'Stable. Trusted. Work-Ready.',
      topCornerBadge: `${isEnt ? 'ENTERPRISE' : 'RETAIL'} KEY`,
      spineName: 'Windows',
      spineVersion: `${ver} ${editionShort}`,
      spinePill: editionFull.toUpperCase(),
      spineValidity: 'LIFETIME VALIDITY',
      spineBottomUnit: '1 PC',
      spineBottomSub: '64-BIT OS',
      features: [
        { label: isEnt ? 'Enterprise OS' : 'Pro Features', sub: isEnt ? 'Fleet & policy ready' : 'BitLocker & Remote PC', icon: 'shield' },
        { label: 'Lifetime Valid', sub: 'No expiry, 1-time pay', icon: 'infinity' },
        { label: 'Online Active', sub: 'Official MS updates', icon: 'zap' },
        { label: 'Email Delivery', sub: 'Key sent instantly', icon: 'mail' },
      ],
      included: [
        `Windows ${ver} ${isEnt ? 'Enterprise' : 'Pro'}`,
        editionFull,
        'Lifetime Validity',
        'Instant Digital Delivery',
      ],
      slogan: `GENUINE WINDOWS ${ver} • SECURE OS • FULL SPEED`,
      iconKind: 'windows',
    });
  }

  // 10. BUSINESS / UTILITY SOFTWARE (3 distinct editions)
  if (n.includes('renewal')) {
    return makeBox('teal', {
      titleLine1: 'Renewal',
      titleLine2: 'Manager',
      pillText: '1 User • 1 Year License',
      validityText: '1 Year Validity',
      tagline: 'Track. Alert. Renew on Time.',
      topCornerBadge: 'BUSINESS UTILITY',
      spineName: 'Renewal',
      spineVersion: 'Mgr',
      spinePill: '1 USER • 1 YEAR PLAN',
      spineValidity: '1 YEAR VALIDITY',
      spineBottomUnit: '1 USER',
      spineBottomSub: '1 YEAR',
      features: [
        { label: 'Auto Alerts', sub: 'Never miss renewals', icon: 'zap' },
        { label: '1 Year Plan', sub: 'Full updates included', icon: 'infinity' },
        { label: 'Client Tracker', sub: 'AMC & license logs', icon: 'shield' },
        { label: 'Email Setup', sub: 'Instant activation', icon: 'mail' },
      ],
      included: [
        'Renewal Manager Tool',
        '1 User • 1 Year Plan',
        'Reminder Dashboard',
        'Instant Digital Delivery',
      ],
      slogan: 'TRACK SMART • RENEW FAST • ZERO MISSED DEALS',
      iconKind: 'renewal',
    });
  }
  if (n.includes('replacement')) {
    return makeBox('indigo', {
      titleLine1: 'Replace',
      titleLine2: 'Module',
      pillText: 'RMA & Warranty Tracker',
      validityText: '1 Year Validity',
      tagline: 'Log. Track. Resolve Claims.',
      topCornerBadge: 'RMA SOFTWARE',
      spineName: 'Replace',
      spineVersion: 'RMA',
      spinePill: '1 USER • 1 YEAR PLAN',
      spineValidity: '1 YEAR VALIDITY',
      spineBottomUnit: '1 USER',
      spineBottomSub: '1 YEAR',
      features: [
        { label: 'RMA Tracking', sub: 'Serial & vendor logs', icon: 'shield' },
        { label: '1 Year Plan', sub: 'Support & updates', icon: 'infinity' },
        { label: 'Fast Slips', sub: 'Print customer receipts', icon: 'zap' },
        { label: 'Instant Key', sub: 'Delivered via email', icon: 'mail' },
      ],
      included: [
        'Replacement Module',
        '1 User • 1 Year Plan',
        'Warranty Claim Logs',
        'Instant Digital Delivery',
      ],
      slogan: 'MANAGE RMA • SAVE TIME • DELIGHT CUSTOMERS',
      iconKind: 'rma',
    });
  }

  // Smart Quotation / default business tool
  return makeBox('amber', {
    titleLine1: 'Smart',
    titleLine2: 'Quote',
    pillText: 'GST Quotation Builder',
    validityText: '1 Year Validity',
    tagline: 'Quote. Bill. Close Faster.',
    topCornerBadge: 'GST UTILITY',
    spineName: 'Smart',
    spineVersion: 'Quote',
    spinePill: '1 USER • 1 YEAR PLAN',
    spineValidity: '1 YEAR VALIDITY',
    spineBottomUnit: '1 USER',
    spineBottomSub: '1 YEAR',
    features: [
      { label: 'GST Quotes', sub: 'PDF ready estimates', icon: 'zap' },
      { label: '1 Year Plan', sub: 'Updates & support', icon: 'infinity' },
      { label: 'Client Book', sub: 'Quick rate catalog', icon: 'shield' },
      { label: 'Email Setup', sub: 'Instant key delivery', icon: 'mail' },
    ],
    included: [
      'Smart Quotation Tool',
      '1 User • 1 Year Plan',
      'Branded PDF Export',
      'Instant Digital Delivery',
    ],
    slogan: 'QUOTE FAST • BILL SMART • GROW BUSINESS',
    iconKind: 'quote',
  });
}

/**
 * Standing 3D Physical Retail Software Box modeled precisely on the
 * attached Project 2024 Email Bind reference image:
 * - Deep dark angled left spine with vertical colored name/version, pill, infinity mark & bottom chip
 * - Crisp white front face with curved brand-color swooshes top-right & bottom
 * - Large black software title + brand-colored version/year
 * - Glossy pill badge, divider validity, short tagline & 3D stacked software icon emblem
 * - Right-column floating white KEY FEATURES card + dark WHAT'S INCLUDED card
 * - Dark 4-item bottom trust bar + colored slogan strip
 * - Realistic 3D perspective angle, glossy bevel edge & soft floor contact shadow
 */
export const SoftwareCoverVisual: React.FC<{ product: Product }> = ({ product }) => {
  const t = getSoftwareCardTheme(product);

  const primaryGrad = `linear-gradient(135deg, ${t.primaryHex} 0%, ${t.secondaryHex} 100%)`;
  const pillGrad = `linear-gradient(90deg, ${t.deepHex} 0%, ${t.primaryHex} 60%, ${t.secondaryHex} 100%)`;
  const topEdgeGrad = `linear-gradient(90deg, ${t.darkSpineHex} 0%, ${t.primaryHex} 45%, ${t.secondaryHex} 100%)`;
  const spineBg = `linear-gradient(180deg, #0b1220 0%, ${t.darkSpineHex} 55%, ${t.deepHex} 100%)`;

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex items-center justify-center ${t.stageBgClass}`}
      style={{ perspective: '980px' }}
    >
      {/* Subtle studio radial glow behind the box */}
      <div
        className="pointer-events-none absolute inset-x-4 top-5 bottom-8 rounded-full blur-2xl opacity-55 transition-opacity duration-300 group-hover:opacity-80"
        style={{ background: `radial-gradient(circle, ${t.boxShadowColor} 0%, transparent 72%)` }}
      />

      {/* Realistic elliptical floor contact shadow */}
      <div
        className="pointer-events-none absolute bottom-[14px] left-1/2 -translate-x-1/2 w-[198px] h-[18px] rounded-full blur-[9px] transition-transform duration-300 group-hover:scale-105"
        style={{ background: t.boxShadowColor }}
      />

      {/* 3D Standing Retail Box Wrapper */}
      <div className="relative z-10 flex items-stretch transition-transform duration-300 ease-out [transform:rotateY(10deg)_rotateX(1deg)] group-hover:[transform:rotateY(4deg)_rotateX(0deg)_translateY(-5px)_scale(1.03)]">
        {/* Thin glossy top edge */}
        <div
          className="absolute -top-[5px] left-[19px] right-[1px] h-[6px] origin-bottom [transform:skewX(-68deg)] rounded-tl-[2px] opacity-90"
          style={{ background: topEdgeGrad }}
        />

        {/* Deep Dark Angled Left 3D Spine */}
        <div
          className="relative w-[28px] shrink-0 h-[252px] sm:h-[268px] origin-right [transform:skewY(-9deg)] rounded-l-[3px] border-r border-white/15 flex flex-col items-center justify-between py-2.5 overflow-hidden shadow-[inset_4px_0_10px_rgba(0,0,0,0.45)]"
          style={{ background: spineBg }}
        >
          {/* Spine subtle sheen */}
          <span className="pointer-events-none absolute inset-y-0 left-0 w-[5px] bg-gradient-to-r from-white/15 to-transparent" />

          {/* Vertical Software Name + Colored Version/Year */}
          <div className="flex-1 flex items-center justify-center w-full overflow-hidden">
            <div className="[writing-mode:vertical-rl] rotate-180 flex items-center gap-1 whitespace-nowrap">
              <span className="text-[11px] font-black tracking-tight text-white">
                {t.spineName}
              </span>
              <span
                className="text-[11px] font-black tracking-tight"
                style={{ color: t.accentBrightHex }}
              >
                {t.spineVersion}
              </span>
            </div>
          </div>

          {/* Vertical Spine Pill */}
          <div
            className="px-[2.5px] py-1.5 rounded-full border border-white/25 my-1"
            style={{ background: `${t.primaryHex}cc` }}
          >
            <span className="[writing-mode:vertical-rl] rotate-180 block text-[5px] font-extrabold tracking-[0.06em] text-white uppercase whitespace-nowrap">
              {t.spinePill}
            </span>
          </div>

          {/* Spine Infinity Validity */}
          <div className="flex flex-col items-center gap-[1px] my-1">
            <InfinityIcon className="w-[10px] h-[10px]" style={{ color: t.accentBrightHex }} />
            <span className="text-[3.8px] font-extrabold text-white/85 uppercase text-center leading-[1.1] px-0.5">
              {t.spineValidity}
            </span>
          </div>

          {/* Bottom Bright Accent Unit Badge (e.g. 1 PC ACTIVATION) */}
          <div
            className="w-full py-1 px-0.5 text-center border-t border-white/20"
            style={{ background: primaryGrad }}
          >
            <span className="block text-[7.5px] font-black text-white leading-none">
              {t.spineBottomUnit}
            </span>
            <span className="block text-[3.8px] font-bold text-white/90 uppercase tracking-tight leading-tight mt-[1px]">
              {t.spineBottomSub}
            </span>
          </div>
        </div>

        {/* MAIN WHITE FRONT COVER (matches Project 2024 Email Bind reference precisely) */}
        <div
          className="relative w-[198px] sm:w-[212px] h-[252px] sm:h-[268px] rounded-r-[4px] overflow-hidden bg-gradient-to-br from-[#ffffff] via-[#f8fafc] to-[#eef2f6] border border-slate-200/90 flex flex-col justify-between"
          style={{
            boxShadow: `10px 14px 26px ${t.boxShadowColor}, inset 1px 0 0 rgba(255,255,255,0.95)`,
          }}
        >
          {/* Subtle dotted geometric tech arc behind left hero */}
          <div
            className="pointer-events-none absolute -left-8 bottom-12 w-32 h-32 rounded-full border border-dashed opacity-20"
            style={{ borderColor: t.primaryHex }}
          />
          <div
            className="pointer-events-none absolute -left-5 bottom-16 w-24 h-24 rounded-full border border-dotted opacity-25"
            style={{ borderColor: t.primaryHex }}
          />

          {/* Top-Right Curved Brand Swoosh Ribbon */}
          <div
            className="pointer-events-none absolute -top-[18px] -right-[16px] w-[112px] h-[54px] rounded-bl-[38px] shadow-sm"
            style={{ background: `linear-gradient(135deg, ${t.secondaryHex} 0%, ${t.primaryHex} 55%, ${t.deepHex} 100%)` }}
          />
          <div
            className="pointer-events-none absolute -top-[14px] right-[18px] w-[82px] h-[42px] rounded-bl-[36px] border-b-[2px] border-white/40 opacity-50"
            style={{ background: t.secondaryHex }}
          />

          {/* Top-Right Corner Icon + Short Badge */}
          <div className="relative z-20 flex justify-end pt-[5px] pr-[6px]">
            <div className="flex items-center gap-1 max-w-[82px]">
              <span className="w-[13px] h-[13px] rounded-full bg-white/20 border border-white/60 flex items-center justify-center shrink-0">
                <Mail className="w-[7px] h-[7px] text-white" />
              </span>
              <span className="text-[4.8px] font-black uppercase tracking-[0.04em] text-white leading-[1.15] text-left">
                {t.topCornerBadge}
              </span>
            </div>
          </div>

          {/* Center Main Grid: Left Hero Column + Right Features/Included Cards */}
          <div className="relative z-10 flex-1 grid grid-cols-[1.08fr_0.92fr] gap-1.5 px-2 pt-0.5 pb-1 items-center">
            {/* LEFT HERO COLUMN */}
            <div className="flex flex-col items-start justify-between h-full py-0.5">
              <div className="w-full">
                {/* Big Bold Black Title + Huge Colored Version/Year */}
                <div className="text-[19px] sm:text-[20px] font-black tracking-[-0.04em] text-slate-950 leading-[0.94]">
                  {t.titleLine1}
                </div>
                <div
                  className="text-[22px] sm:text-[24px] font-black tracking-[-0.04em] leading-[0.95] mt-[1px]"
                  style={{ color: t.primaryHex }}
                >
                  {t.titleLine2}
                </div>

                {/* Glossy Rounded Gradient Pill Badge */}
                <div
                  className="mt-1.5 inline-flex items-center justify-center px-1.5 py-[2.5px] rounded-full text-[5.8px] font-black text-white shadow-sm w-full text-center tracking-tight"
                  style={{ background: pillGrad }}
                >
                  {t.pillText}
                </div>

                {/* Thin Decorative Divider + Validity */}
                <div className="mt-1.5 flex items-center justify-center gap-1 w-full">
                  <span className="flex-1 h-[0.75px] bg-slate-300" />
                  <span className="text-[6.2px] font-extrabold text-slate-900 whitespace-nowrap">
                    {t.validityText}
                  </span>
                  <span className="flex-1 h-[0.75px] bg-slate-300" />
                </div>

                {/* Short Punchy Tagline */}
                <p className="mt-1 text-[5.2px] font-semibold text-slate-600 text-center leading-tight">
                  {t.tagline}
                </p>
              </div>

              {/* 3D Stacked Software Brand Emblem */}
              <div className="w-full flex items-center justify-center pt-1 pb-0.5">
                <BrandStackedEmblem
                  kind={t.iconKind}
                  primary={t.primaryHex}
                  secondary={t.secondaryHex}
                  deep={t.deepHex}
                />
              </div>
            </div>

            {/* RIGHT COLUMN: KEY FEATURES + WHAT'S INCLUDED */}
            <div className="flex flex-col justify-center gap-1.5 pt-2">
              {/* Floating White KEY FEATURES Card */}
              <div className="rounded-[7px] bg-white/95 border border-slate-200/90 shadow-[0_3px_8px_rgba(15,23,42,0.08)] p-[4.5px]">
                <div className="text-[5.5px] font-black uppercase tracking-[0.06em] text-slate-900 border-b border-slate-100 pb-[2px] mb-[3px]">
                  Key Features
                </div>
                <div className="space-y-[3px]">
                  {t.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-1 leading-none">
                      <FeatureIcon type={feat.icon} bg={t.primaryHex} />
                      <div className="min-w-0">
                        <div className="text-[5.2px] font-extrabold text-slate-900 truncate">
                          {feat.label}
                        </div>
                        <div className="text-[4.2px] text-slate-500 truncate mt-[0.5px]">
                          {feat.sub}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dark WHAT'S INCLUDED Card */}
              <div
                className="rounded-[7px] border border-slate-700/80 shadow-[0_4px_10px_rgba(0,0,0,0.22)] p-[4.5px]"
                style={{ background: 'linear-gradient(160deg, #111827 0%, #030712 100%)' }}
              >
                <div className="text-[5px] font-black uppercase tracking-[0.06em] text-white border-b border-white/15 pb-[2px] mb-[3px]">
                  What&apos;s Included
                </div>
                <div className="space-y-[2.5px]">
                  {t.included.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1 leading-none">
                      <span
                        className="w-[7.5px] h-[7.5px] rounded-full flex items-center justify-center shrink-0"
                        style={{ background: t.accentBrightHex }}
                      >
                        <Check className="w-[5px] h-[5px] text-slate-950 stroke-[3.5]" />
                      </span>
                      <span className="text-[4.6px] font-semibold text-white/92 truncate">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Dark Wave + 4-Item Trust Bar + Colored Slogan Strip */}
          <div className="relative z-10 w-full">
            {/* Decorative swooshing wave edge */}
            <div
              className="w-full h-[5px]"
              style={{
                background: `linear-gradient(90deg, ${t.deepHex} 0%, ${t.primaryHex} 38%, ${t.secondaryHex} 72%, ${t.primaryHex} 100%)`,
              }}
            />

            {/* Dark 4-Feature Micro Bar */}
            <div className="bg-[#09111f] px-1.5 py-[4px] grid grid-cols-4 gap-0.5 border-t border-white/10">
              <div className="flex flex-col items-center justify-center gap-[1px] border-r border-white/10">
                <Mail className="w-[7.5px] h-[7.5px]" style={{ color: t.accentBrightHex }} />
                <span className="text-[3.5px] font-bold text-white/85 uppercase text-center leading-tight">
                  Instant
                  <br />
                  Email
                </span>
              </div>
              <div className="flex flex-col items-center justify-center gap-[1px] border-r border-white/10">
                <ShieldCheck className="w-[7.5px] h-[7.5px]" style={{ color: t.accentBrightHex }} />
                <span className="text-[3.5px] font-bold text-white/85 uppercase text-center leading-tight">
                  Genuine
                  <br />
                  License
                </span>
              </div>
              <div className="flex flex-col items-center justify-center gap-[1px] border-r border-white/10">
                <Settings2 className="w-[7.5px] h-[7.5px]" style={{ color: t.accentBrightHex }} />
                <span className="text-[3.5px] font-bold text-white/85 uppercase text-center leading-tight">
                  Easy
                  <br />
                  Setup
                </span>
              </div>
              <div className="flex flex-col items-center justify-center gap-[1px]">
                <Headphones className="w-[7.5px] h-[7.5px]" style={{ color: t.accentBrightHex }} />
                <span className="text-[3.5px] font-bold text-white/85 uppercase text-center leading-tight">
                  24/7
                  <br />
                  Support
                </span>
              </div>
            </div>

            {/* Colored Bottom Slogan Strip */}
            <div
              className="py-[3.5px] px-1.5 text-center"
              style={{
                background: `linear-gradient(90deg, ${t.deepHex} 0%, ${t.primaryHex} 50%, ${t.deepHex} 100%)`,
              }}
            >
              <span className="block text-[4.5px] font-black tracking-[0.06em] text-white uppercase truncate">
                {t.slogan}
              </span>
            </div>
          </div>

          {/* Glossy diagonal retail plastic wrap sheen */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(122deg,rgba(255,255,255,0.42)_0%,rgba(255,255,255,0.06)_28%,transparent_48%,rgba(255,255,255,0.12)_76%,transparent_94%)]" />
          {/* Left edge bevel crease highlight */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-r from-white/75 to-transparent" />
        </div>
      </div>
    </div>
  );
};
