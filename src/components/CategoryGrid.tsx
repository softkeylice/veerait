import React from 'react';
import { ShieldCheck, RefreshCw, Wrench, FileText, Server, Monitor } from 'lucide-react';

interface CategoryGridProps {
  onSelectSubcategory: (subcat: string | null) => void;
  selectedSubcategory: string | null;
  productsCount: { [key: string]: number };
}

export interface BrandCategory {
  name: string;
  slug: string;
  shortLabel?: string;
  glowClass?: string;
  groundShadowClass?: string;
  accentTextClass?: string;
  shadowTintClass?: string;
  logo: React.ReactNode;
}

/* 1. Antivirus & Internet Security — Quick Heal · K7 · Guardian shields */
const AntivirusVersionIcons = () => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#fff5eb] via-[#ffefe1] to-[#ffe4d6] flex items-center justify-center p-3 overflow-hidden select-none">
    <div className="pointer-events-none absolute -top-6 -left-6 w-24 h-24 rounded-full bg-orange-300/45 blur-xl" />
    <div className="pointer-events-none absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-rose-300/40 blur-xl" />

    <div className="relative z-10 flex items-end justify-center -space-x-2">
      {/* Left Shield: K7 */}
      <div className="relative -rotate-8 mb-1 w-[50px] h-[62px] rounded-t-xl rounded-b-[26px] bg-gradient-to-b from-rose-500 via-red-600 to-rose-900 border-2 border-white shadow-lg flex flex-col items-center justify-center">
        <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[10px] bg-gradient-to-b from-white/35 to-transparent" />
        <span className="relative text-[14px] font-black text-white tracking-tight leading-none">K7</span>
        <span className="relative mt-0.5 text-[6px] font-extrabold text-rose-100 uppercase">10U·3Y</span>
      </div>

      {/* Center Main Shield: Quick Heal */}
      <div className="relative z-20 w-[62px] h-[76px] rounded-t-2xl rounded-b-[32px] bg-gradient-to-b from-orange-400 via-orange-500 to-red-600 border-2 border-white shadow-[0_10px_22px_rgba(234,88,12,0.42)] flex flex-col items-center justify-center">
        <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[14px] bg-gradient-to-b from-white/40 to-transparent" />
        <ShieldCheck className="relative w-5 h-5 text-white drop-shadow-sm" />
        <span className="relative text-[13px] font-black text-white tracking-tighter leading-none mt-0.5">QH</span>
        <span className="relative mt-0.5 text-[6px] font-extrabold text-amber-100 uppercase">Pro·TS·IS</span>
      </div>

      {/* Right Shield: Guardian */}
      <div className="relative rotate-8 mb-1 w-[50px] h-[62px] rounded-t-xl rounded-b-[26px] bg-gradient-to-b from-teal-400 via-teal-600 to-emerald-800 border-2 border-white shadow-lg flex flex-col items-center justify-center">
        <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[10px] bg-gradient-to-b from-white/35 to-transparent" />
        <span className="relative text-[16px] font-black text-white leading-none">G</span>
        <span className="relative mt-0.5 text-[6px] font-extrabold text-teal-100 uppercase">1U·1Y</span>
      </div>
    </div>

    {/* Brand names strip inside artwork bottom */}
    <div className="absolute bottom-2 inset-x-2 flex items-center justify-center gap-1.5 text-[7px] font-black tracking-tight text-orange-950/85 uppercase">
      <span className="bg-white/85 px-1.5 py-0.5 rounded-md shadow-xs">Quick Heal</span>
      <span className="bg-white/85 px-1.5 py-0.5 rounded-md shadow-xs">K7</span>
      <span className="bg-white/85 px-1.5 py-0.5 rounded-md shadow-xs">Guardian</span>
    </div>
  </div>
);

/* 2. Windows & Operating Systems — Authentic Windows 10 & Windows 11 icons */
const WindowsVersionIcons = () => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#eff7ff] via-[#e2f1ff] to-[#d4e9ff] flex flex-col items-center justify-center p-3 overflow-hidden select-none">
    <div className="pointer-events-none absolute -top-6 -right-6 w-24 h-24 rounded-full bg-sky-300/45 blur-xl" />
    <div className="pointer-events-none absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-blue-300/45 blur-xl" />

    <div className="relative z-10 flex items-center justify-center gap-2.5 sm:gap-3">
      {/* Classic Windows 10 Perspective Icon Card */}
      <div className="w-[66px] sm:w-[74px] h-[84px] sm:h-[90px] rounded-2xl bg-white/95 border border-sky-200/90 shadow-[0_8px_20px_rgba(2,132,199,0.22)] flex flex-col items-center justify-center gap-1.5 -rotate-3">
        <div
          className="grid grid-cols-2 gap-[2.5px] w-9 h-9"
          style={{ transform: 'perspective(90px) rotateY(-20deg)' }}
        >
          <span className="bg-gradient-to-br from-[#38bdf8] to-[#0284c7] rounded-[1px]" />
          <span className="bg-gradient-to-br from-[#0ea5e9] to-[#0369a1] rounded-[1px]" />
          <span className="bg-gradient-to-br from-[#38bdf8] to-[#0284c7] rounded-[1px]" />
          <span className="bg-gradient-to-br from-[#0ea5e9] to-[#0369a1] rounded-[1px]" />
        </div>
        <div className="text-center leading-none">
          <span className="block text-[10px] font-black text-sky-900">Win 10</span>
          <span className="block text-[6.5px] font-bold text-sky-600 mt-0.5">Pro · Ent</span>
        </div>
      </div>

      {/* Modern Windows 11 Flat Grid Icon Card */}
      <div className="w-[66px] sm:w-[74px] h-[84px] sm:h-[90px] rounded-2xl bg-white/95 border border-blue-200/90 shadow-[0_8px_20px_rgba(29,78,216,0.24)] flex flex-col items-center justify-center gap-1.5 rotate-3">
        <div className="grid grid-cols-2 gap-[2.5px] w-9 h-9 p-0.5">
          <span className="bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] rounded-[2px]" />
          <span className="bg-gradient-to-br from-[#2563eb] to-[#1e40af] rounded-[2px]" />
          <span className="bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] rounded-[2px]" />
          <span className="bg-gradient-to-br from-[#1d4ed8] to-[#1e3a8a] rounded-[2px]" />
        </div>
        <div className="text-center leading-none">
          <span className="block text-[10px] font-black text-blue-950">Win 11</span>
          <span className="block text-[6.5px] font-bold text-blue-600 mt-0.5">Pro · Ent</span>
        </div>
      </div>
    </div>

    <div className="relative z-10 mt-2 flex items-center gap-1 text-[7px] font-black text-blue-900/80 bg-white/80 px-2 py-0.5 rounded-full shadow-xs">
      <Monitor className="w-2.5 h-2.5 text-blue-600" />
      <span>Lifetime OS Keys</span>
    </div>
  </div>
);

/* 3. Microsoft Office — 2019 · 2021 · 2024 · 365 exact version badges */
const OfficeVersionIcons = () => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#fff5f0] via-[#fdf2f8] to-[#eef2ff] flex flex-col items-center justify-center p-2.5 overflow-hidden select-none">
    <div className="pointer-events-none absolute -top-6 -left-6 w-24 h-24 rounded-full bg-orange-300/35 blur-xl" />
    <div className="pointer-events-none absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-purple-300/40 blur-xl" />

    <div className="relative z-10 grid grid-cols-2 gap-1.5 sm:gap-2 w-full max-w-[162px]">
      {/* Office 2019 */}
      <div className="rounded-xl bg-white/95 border border-orange-200 shadow-sm px-2 py-1.5 flex items-center gap-1.5">
        <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 text-white font-black text-[12px] flex items-center justify-center shadow-xs shrink-0">
          O
        </span>
        <div className="leading-tight min-w-0">
          <span className="block text-[10px] font-black text-slate-900">2019</span>
          <span className="block text-[6px] font-bold text-orange-600 truncate">Pro Plus</span>
        </div>
      </div>

      {/* Office 2021 */}
      <div className="rounded-xl bg-white/95 border border-rose-200 shadow-sm px-2 py-1.5 flex items-center gap-1.5">
        <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-red-500 to-rose-700 text-white font-black text-[12px] flex items-center justify-center shadow-xs shrink-0">
          O
        </span>
        <div className="leading-tight min-w-0">
          <span className="block text-[10px] font-black text-slate-900">2021</span>
          <span className="block text-[6px] font-bold text-rose-600 truncate">Win · Mac</span>
        </div>
      </div>

      {/* Office 2024 */}
      <div className="rounded-xl bg-white/95 border border-pink-200 shadow-sm px-2 py-1.5 flex items-center gap-1.5">
        <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-pink-500 to-purple-700 text-white font-black text-[12px] flex items-center justify-center shadow-xs shrink-0">
          O
        </span>
        <div className="leading-tight min-w-0">
          <span className="block text-[10px] font-black text-slate-900">2024</span>
          <span className="block text-[6px] font-bold text-pink-600 truncate">H &amp; Biz</span>
        </div>
      </div>

      {/* Office 365 */}
      <div className="rounded-xl bg-white/95 border border-violet-200 shadow-sm px-2 py-1.5 flex items-center gap-1.5">
        <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-700 text-white font-black text-[8.5px] flex items-center justify-center shadow-xs shrink-0">
          365
        </span>
        <div className="leading-tight min-w-0">
          <span className="block text-[10px] font-black text-slate-900">365</span>
          <span className="block text-[6px] font-bold text-violet-600 truncate">5 Devices</span>
        </div>
      </div>
    </div>

    <div className="relative z-10 mt-2 flex items-center gap-1.5 bg-white/85 px-2.5 py-0.5 rounded-full shadow-xs text-[7px] font-black text-slate-800">
      <span className="inline-grid grid-cols-2 gap-[1.5px] w-2.5 h-2.5">
        <span className="bg-[#f25022]" />
        <span className="bg-[#7fba00]" />
        <span className="bg-[#00a4ef]" />
        <span className="bg-[#ffb900]" />
      </span>
      <span>Microsoft Office Suite</span>
    </div>
  </div>
);

/* 4. Microsoft Project — Authentic Green P tiles for 2019 & 2021 Pro */
const ProjectVersionIcons = () => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#effcf3] via-[#e2f9ea] to-[#d1f5df] flex flex-col items-center justify-center p-3 overflow-hidden select-none">
    <div className="pointer-events-none absolute -top-6 -left-6 w-24 h-24 rounded-full bg-emerald-300/45 blur-xl" />
    <div className="pointer-events-none absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-green-300/45 blur-xl" />

    <div className="relative z-10 flex items-center justify-center gap-2.5">
      {[
        { year: '2019', grad: 'from-green-700 to-emerald-950', sub: 'Pro Key', rot: '-rotate-3' },
        { year: '2021', grad: 'from-emerald-500 to-green-800', sub: 'Pro Key', rot: 'rotate-3' },
      ].map((v) => (
        <div
          key={v.year}
          className={`w-[68px] sm:w-[74px] h-[84px] sm:h-[90px] rounded-2xl bg-white/95 border border-emerald-200/90 shadow-[0_8px_18px_rgba(21,128,61,0.22)] flex flex-col items-center justify-center gap-1.5 ${v.rot}`}
        >
          <div className="relative w-10 h-9">
            <span className="absolute right-0 top-0 w-5 h-3.5 rounded-[3px] bg-emerald-300" />
            <span className="absolute right-0 bottom-0 w-6 h-4 rounded-[3px] bg-emerald-500" />
            <span
              className={`absolute left-0 top-1 w-8 h-8 rounded-lg bg-gradient-to-br ${v.grad} text-white font-black text-[17px] flex items-center justify-center shadow-md`}
            >
              P
            </span>
          </div>
          <div className="text-center leading-none">
            <span className="block text-[11px] font-black text-emerald-950">{v.year}</span>
            <span className="block text-[6.5px] font-bold text-emerald-700 mt-0.5">{v.sub}</span>
          </div>
        </div>
      ))}
    </div>

    <span className="relative z-10 mt-2 text-[7px] font-black text-emerald-900/85 bg-white/85 px-2.5 py-0.5 rounded-full shadow-xs">
      Project 2019 &amp; 2021
    </span>
  </div>
);

/* 5. Microsoft Visio — Authentic Blue V tiles for 2019 & 2021 Pro */
const VisioVersionIcons = () => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#eff6ff] via-[#e2eeff] to-[#d4e5ff] flex flex-col items-center justify-center p-3 overflow-hidden select-none">
    <div className="pointer-events-none absolute -top-6 -right-6 w-24 h-24 rounded-full bg-sky-300/45 blur-xl" />
    <div className="pointer-events-none absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-indigo-300/45 blur-xl" />

    <div className="relative z-10 flex items-center justify-center gap-2.5">
      {[
        { year: '2019', grad: 'from-sky-600 to-blue-900', sub: 'Pro Key', rot: '-rotate-3' },
        { year: '2021', grad: 'from-blue-500 to-indigo-800', sub: 'Pro Key', rot: 'rotate-3' },
      ].map((v) => (
        <div
          key={v.year}
          className={`w-[68px] sm:w-[74px] h-[84px] sm:h-[90px] rounded-2xl bg-white/95 border border-blue-200/90 shadow-[0_8px_18px_rgba(29,78,216,0.22)] flex flex-col items-center justify-center gap-1.5 ${v.rot}`}
        >
          <div className="relative w-10 h-9">
            <span className="absolute right-0 top-0.5 w-6 h-8 rounded-[4px] bg-sky-300/90" />
            <span className="absolute right-0.5 bottom-0 w-5 h-4 rounded-[3px] bg-blue-400" />
            <span
              className={`absolute left-0 top-1 w-8 h-8 rounded-lg bg-gradient-to-br ${v.grad} text-white font-black text-[17px] flex items-center justify-center shadow-md`}
            >
              V
            </span>
          </div>
          <div className="text-center leading-none">
            <span className="block text-[11px] font-black text-blue-950">{v.year}</span>
            <span className="block text-[6.5px] font-bold text-blue-700 mt-0.5">{v.sub}</span>
          </div>
        </div>
      ))}
    </div>

    <span className="relative z-10 mt-2 text-[7px] font-black text-indigo-900/85 bg-white/85 px-2.5 py-0.5 rounded-full shadow-xs">
      Visio 2019 &amp; 2021
    </span>
  </div>
);

/* 6. Microsoft Visual Studio — Authentic Visual Studio 2019 Purple Ribbon Icon */
const VisualStudioVersionIcon = () => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#f8f3ff] via-[#efe5ff] to-[#e4d4ff] flex flex-col items-center justify-center p-3 overflow-hidden select-none">
    <div className="pointer-events-none absolute -top-6 -left-6 w-24 h-24 rounded-full bg-purple-300/45 blur-xl" />
    <div className="pointer-events-none absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-fuchsia-300/40 blur-xl" />

    <div className="relative z-10 w-[124px] h-[90px] rounded-2xl bg-white/95 border border-purple-200/90 shadow-[0_10px_22px_rgba(109,40,217,0.24)] flex flex-col items-center justify-center gap-1.5">
      {/* Classic Visual Studio 2019 Purple Bowtie Emblem */}
      <svg viewBox="0 0 64 48" className="w-14 h-11 drop-shadow-sm" aria-hidden="true">
        <defs>
          <linearGradient id="vsCatGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9333ea" />
            <stop offset="100%" stopColor="#581c87" />
          </linearGradient>
          <linearGradient id="vsCatLight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#7e22ce" />
          </linearGradient>
        </defs>
        <path d="M46 4 L60 10 V38 L46 44 L22 28 L8 36 L4 33 V15 L8 12 L22 20 Z" fill="url(#vsCatGrad)" />
        <path d="M46 4 V44 L22 28 L46 4 Z" fill="url(#vsCatLight)" opacity="0.6" />
        <path d="M46 14 L30 24 L46 34 Z" fill="#ffffff" />
        <path d="M10 18 L17 24 L10 30 Z" fill="#f3e8ff" />
      </svg>

      <div className="text-center leading-none">
        <span className="text-[11px] font-black text-purple-950 tracking-tight">VS 2019</span>
        <span className="ml-1 px-1.5 py-0.5 rounded bg-purple-700 text-white text-[6.5px] font-black uppercase">
          Pro
        </span>
      </div>
    </div>

    <span className="relative z-10 mt-2 text-[7px] font-black text-purple-900/85 bg-white/85 px-2.5 py-0.5 rounded-full shadow-xs">
      Lifetime Developer Key
    </span>
  </div>
);

/* 7. Windows Server — 2022 & 2025 Standard Edition Cards */
const WindowsServerVersionIcons = () => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#eef7ff] via-[#e1efff] to-[#d6e6ff] flex flex-col items-center justify-center p-3 overflow-hidden select-none">
    <div className="pointer-events-none absolute -top-6 -right-6 w-24 h-24 rounded-full bg-cyan-300/45 blur-xl" />
    <div className="pointer-events-none absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-indigo-300/45 blur-xl" />

    <div className="relative z-10 flex items-center justify-center gap-2.5">
      {[
        { year: '2022', grad: 'from-teal-600 to-sky-800', sub: 'Standard', rot: '-rotate-3' },
        { year: '2025', grad: 'from-blue-600 to-indigo-900', sub: 'Standard', rot: 'rotate-3' },
      ].map((v) => (
        <div
          key={v.year}
          className={`w-[68px] sm:w-[74px] h-[84px] sm:h-[90px] rounded-2xl bg-white/95 border border-sky-200/90 shadow-[0_8px_18px_rgba(30,64,175,0.22)] flex flex-col items-center justify-center gap-1.5 ${v.rot}`}
        >
          <div
            className={`w-10 h-10 rounded-xl bg-gradient-to-br ${v.grad} flex items-center justify-center shadow-md`}
          >
            <Server className="w-5 h-5 text-white" />
          </div>
          <div className="text-center leading-none">
            <span className="block text-[11px] font-black text-slate-900">{v.year}</span>
            <span className="block text-[6.5px] font-bold text-blue-700 mt-0.5">{v.sub}</span>
          </div>
        </div>
      ))}
    </div>

    <span className="relative z-10 mt-2 text-[7px] font-black text-slate-800 bg-white/85 px-2.5 py-0.5 rounded-full shadow-xs">
      Server 2022 &amp; 2025 Std
    </span>
  </div>
);

/* 8. Business / Utility Software — Renewal Manager · Replacement Module · Smart Quotation */
const BusinessUtilityVersionIcons = () => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#effcf9] via-[#eef6ff] to-[#f4f1ff] flex flex-col items-center justify-center p-2.5 overflow-hidden select-none">
    <div className="pointer-events-none absolute -top-6 -left-6 w-24 h-24 rounded-full bg-teal-300/40 blur-xl" />
    <div className="pointer-events-none absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-amber-200/50 blur-xl" />

    <div className="relative z-10 flex items-center justify-center gap-1.5">
      <div className="w-[49px] sm:w-[54px] h-[74px] sm:h-[78px] rounded-xl bg-white/95 border border-teal-200 shadow-md flex flex-col items-center justify-center gap-1.5 -rotate-4">
        <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-700 flex items-center justify-center shadow-xs">
          <RefreshCw className="w-4 h-4 text-white" />
        </span>
        <span className="text-[7px] font-black text-teal-900 leading-tight text-center">Renewal</span>
      </div>

      <div className="w-[52px] sm:w-[56px] h-[80px] sm:h-[84px] rounded-xl bg-white/95 border border-indigo-200 shadow-lg flex flex-col items-center justify-center gap-1.5 z-10">
        <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-700 flex items-center justify-center shadow-xs">
          <Wrench className="w-4 h-4 text-white" />
        </span>
        <span className="text-[7px] font-black text-indigo-950 leading-tight text-center">RMA</span>
      </div>

      <div className="w-[49px] sm:w-[54px] h-[74px] sm:h-[78px] rounded-xl bg-white/95 border border-amber-200 shadow-md flex flex-col items-center justify-center gap-1.5 rotate-4">
        <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-xs">
          <FileText className="w-4 h-4 text-white" />
        </span>
        <span className="text-[7px] font-black text-amber-950 leading-tight text-center">Quote</span>
      </div>
    </div>

    <span className="relative z-10 mt-2 text-[7px] font-black text-teal-900/85 bg-white/85 px-2.5 py-0.5 rounded-full shadow-xs">
      1 User · 1 Year Tools
    </span>
  </div>
);

export const BRAND_CATEGORIES: BrandCategory[] = [
  {
    name: 'Antivirus & Internet Security',
    slug: 'antivirus-internet-security',
    shortLabel: 'Quick Heal · K7 · Guardian',
    glowClass: 'bg-gradient-to-tr from-orange-300/75 via-amber-200/60 to-rose-200/60',
    groundShadowClass: 'bg-orange-950/22',
    shadowTintClass: 'shadow-[0_20px_38px_-12px_rgba(194,65,12,0.30)]',
    accentTextClass: 'group-hover:text-orange-700',
    logo: <AntivirusVersionIcons />
  },
  {
    name: 'Windows & Operating Systems',
    slug: 'windows-operating-systems',
    shortLabel: 'Windows 10 & 11 Pro · Ent',
    glowClass: 'bg-gradient-to-tr from-sky-300/75 via-blue-200/65 to-cyan-200/60',
    groundShadowClass: 'bg-blue-950/22',
    shadowTintClass: 'shadow-[0_20px_38px_-12px_rgba(2,132,199,0.30)]',
    accentTextClass: 'group-hover:text-sky-700',
    logo: <WindowsVersionIcons />
  },
  {
    name: 'Microsoft Office',
    slug: 'microsoft-office',
    shortLabel: '2019 · 2021 · 2024 · 365',
    glowClass: 'bg-gradient-to-tr from-orange-300/70 via-rose-200/60 to-indigo-200/65',
    groundShadowClass: 'bg-indigo-950/22',
    shadowTintClass: 'shadow-[0_20px_38px_-12px_rgba(234,88,12,0.28)]',
    accentTextClass: 'group-hover:text-blue-700',
    logo: <OfficeVersionIcons />
  },
  {
    name: 'Microsoft Project',
    slug: 'microsoft-project',
    shortLabel: 'Project 2019 & 2021 Pro',
    glowClass: 'bg-gradient-to-tr from-emerald-300/75 via-teal-200/60 to-green-200/65',
    groundShadowClass: 'bg-emerald-950/22',
    shadowTintClass: 'shadow-[0_20px_38px_-12px_rgba(5,150,105,0.30)]',
    accentTextClass: 'group-hover:text-emerald-700',
    logo: <ProjectVersionIcons />
  },
  {
    name: 'Microsoft Visio',
    slug: 'microsoft-visio',
    shortLabel: 'Visio 2019 & 2021 Pro',
    glowClass: 'bg-gradient-to-tr from-blue-300/75 via-indigo-200/65 to-sky-200/60',
    groundShadowClass: 'bg-indigo-950/22',
    shadowTintClass: 'shadow-[0_20px_38px_-12px_rgba(55,48,163,0.30)]',
    accentTextClass: 'group-hover:text-indigo-700',
    logo: <VisioVersionIcons />
  },
  {
    name: 'Microsoft Visual Studio',
    slug: 'microsoft-visual-studio',
    shortLabel: 'Visual Studio 2019 Pro',
    glowClass: 'bg-gradient-to-tr from-purple-300/75 via-violet-200/65 to-fuchsia-200/60',
    groundShadowClass: 'bg-purple-950/24',
    shadowTintClass: 'shadow-[0_20px_38px_-12px_rgba(126,34,206,0.30)]',
    accentTextClass: 'group-hover:text-purple-700',
    logo: <VisualStudioVersionIcon />
  },
  {
    name: 'Windows Server',
    slug: 'windows-server',
    shortLabel: 'Server 2022 & 2025 Std',
    glowClass: 'bg-gradient-to-tr from-cyan-300/75 via-sky-200/65 to-blue-300/70',
    groundShadowClass: 'bg-slate-900/24',
    shadowTintClass: 'shadow-[0_20px_38px_-12px_rgba(30,64,175,0.30)]',
    accentTextClass: 'group-hover:text-blue-800',
    logo: <WindowsServerVersionIcons />
  },
  {
    name: 'Business / Utility Software',
    slug: 'business-utility-software',
    shortLabel: 'Renewal · RMA · Quotation',
    glowClass: 'bg-gradient-to-tr from-teal-300/75 via-cyan-200/60 to-indigo-200/65',
    groundShadowClass: 'bg-teal-950/22',
    shadowTintClass: 'shadow-[0_20px_38px_-12px_rgba(15,118,110,0.28)]',
    accentTextClass: 'group-hover:text-teal-700',
    logo: <BusinessUtilityVersionIcons />
  }
];

export default function CategoryGrid({ onSelectSubcategory, selectedSubcategory }: CategoryGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-11 w-full" id="brand-category-grid">
      {BRAND_CATEGORIES.map((brand) => {
        const isActive = selectedSubcategory === brand.name;

        return (
          <button
            type="button"
            key={brand.slug}
            onClick={() => onSelectSubcategory(isActive ? null : brand.name)}
            className="group relative flex flex-col items-center justify-start bg-transparent border-0 p-0 cursor-pointer text-center focus:outline-none"
            id={`category-card-${brand.slug}`}
          >
            {/* Visual Stage with Soft Color Halo & Grounded Shadow (zero outer card container) */}
            <div className="relative w-full h-36 sm:h-44 flex items-center justify-center">
              {/* Soft glowing ambient halo behind each category artwork */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute w-40 h-28 sm:w-56 sm:h-36 rounded-full blur-2xl transition-all duration-500 ease-out ${
                  brand.glowClass || 'bg-blue-200/60'
                } ${
                  isActive
                    ? 'opacity-100 scale-115'
                    : 'opacity-75 group-hover:opacity-100 group-hover:scale-118'
                }`}
              />

              {/* Subtle grounded elliptical shade right beneath the floating image */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-0.5 w-32 sm:w-44 h-4 rounded-full blur-md transition-all duration-300 ease-out ${
                  brand.groundShadowClass || 'bg-slate-900/20'
                } ${
                  isActive
                    ? 'opacity-90 scale-x-105'
                    : 'opacity-55 group-hover:opacity-85 group-hover:scale-x-92'
                }`}
              />

              {/* Clean rounded 3D version-accurate icon tile */}
              <div
                className={`relative z-10 w-40 h-30 sm:w-52 sm:h-[156px] rounded-3xl overflow-hidden border border-white/80 transition-all duration-300 ease-out group-hover:-translate-y-2 group-hover:scale-106 ${
                  brand.shadowTintClass || 'shadow-xl'
                } ${isActive ? 'ring-2 ring-blue-600/80 ring-offset-2 ring-offset-transparent -translate-y-1 scale-105' : ''}`}
              >
                {brand.logo}
              </div>
            </div>

            <span
              className={`relative z-10 mt-3.5 text-sm sm:text-base font-extrabold tracking-tight leading-snug transition-colors duration-200 ${
                isActive
                  ? 'text-blue-700 underline decoration-2 underline-offset-4'
                  : `text-slate-900 ${brand.accentTextClass || 'group-hover:text-blue-700'}`
              }`}
            >
              {brand.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
