import React from 'react';
import { ChevronRight } from 'lucide-react';

interface CategoryGridProps {
  onSelectSubcategory: (subcat: string | null) => void;
  selectedSubcategory: string | null;
  productsCount: { [key: string]: number };
}

export interface BrandCategory {
  name: string;
  displayLabel?: string;
  slug: string;
  shortLabel?: string;
  accentTextClass?: string;
  logo: React.ReactNode;
}

/* ---------- Crisp Authentic Software & Brand Vector Icons (15 Exact Categories) ---------- */

const SuperSaverComboIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <rect x="4" y="4" width="13" height="13" rx="1.5" fill="#F25022" />
    <rect x="19" y="4" width="13" height="13" rx="1.5" fill="#7FBA00" />
    <rect x="4" y="19" width="13" height="13" rx="1.5" fill="#00A4EF" />
    <rect x="19" y="19" width="13" height="13" rx="1.5" fill="#FFB900" />
  </svg>
);

const WindowsIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <rect x="4" y="4" width="13" height="13" rx="1" fill="#F25022" />
    <rect x="19" y="4" width="13" height="13" rx="1" fill="#7FBA00" />
    <rect x="4" y="19" width="13" height="13" rx="1" fill="#00A4EF" />
    <rect x="19" y="19" width="13" height="13" rx="1" fill="#FFB900" />
  </svg>
);

const OfficeIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="catOfficeMain" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#EA3E23" />
        <stop offset="100%" stopColor="#C82A0E" />
      </linearGradient>
    </defs>
    <path d="M22.5 3.5L7.5 9.2V26.8L12.6 25.1V12.5L22.5 10.2V28.4L7.5 26.8L22.5 32.5L29.5 30.2V5.8L22.5 3.5Z" fill="url(#catOfficeMain)" />
    <path d="M22.5 3.5L29.5 5.8V30.2L22.5 32.5V3.5Z" fill="#DC3E15" />
    <path d="M12.6 12.5L22.5 10.2V14.2L12.6 15.8V12.5Z" fill="#FF6F3C" opacity="0.55" />
  </svg>
);

const ProjectIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <rect x="10" y="4" width="22" height="28" rx="3" fill="#21A366" />
    <rect x="17" y="10" width="11" height="4.5" rx="1.5" fill="#A3E6C4" />
    <rect x="17" y="17.5" width="12" height="4.5" rx="1.5" fill="#52C98A" />
    <rect x="17" y="25" width="8.5" height="3.5" rx="1.5" fill="#185C37" opacity="0.35" />
    <rect x="4" y="10" width="16.5" height="16.5" rx="2.5" fill="#185C37" />
    <text x="12.25" y="22.5" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="800" fontFamily="Inter, Arial, sans-serif">P</text>
  </svg>
);

const WindowsServerIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <rect x="4" y="4" width="13" height="13" rx="1" fill="#F25022" />
    <rect x="19" y="4" width="13" height="13" rx="1" fill="#7FBA00" />
    <rect x="4" y="19" width="13" height="13" rx="1" fill="#00A4EF" />
    <rect x="19" y="19" width="13" height="13" rx="1" fill="#FFB900" />
    <rect x="19.5" y="20.5" width="13.5" height="12" rx="2.2" fill="#0F172A" />
    <rect x="22" y="23.2" width="8.5" height="2" rx="0.8" fill="#38BDF8" />
    <rect x="22" y="26.6" width="8.5" height="2" rx="0.8" fill="#94A3B8" />
    <circle cx="29.3" cy="24.2" r="0.7" fill="#34D399" />
  </svg>
);

const VisioIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <circle cx="21" cy="11.5" r="7.5" fill="#3B82F6" />
    <path d="M12.5 18L21 9.5L32 18L21 26.5L12.5 18Z" fill="#1D4ED8" />
    <rect x="14" y="21.5" width="16" height="10" rx="2.5" fill="#60A5FA" />
    <rect x="4" y="10" width="16.5" height="16.5" rx="2.5" fill="#1E3A8A" />
    <text x="12.25" y="22.5" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800" fontFamily="Inter, Arial, sans-serif">V</text>
  </svg>
);

const VisualStudioIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="catVsA" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#9333EA" />
        <stop offset="100%" stopColor="#581C87" />
      </linearGradient>
      <linearGradient id="catVsB" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#C084FC" />
        <stop offset="100%" stopColor="#7E22CE" />
      </linearGradient>
    </defs>
    <path d="M25.5 3.5L32.5 6.8V29.2L25.5 32.5L12.5 20.6L5.5 25.9L3.5 24.4V11.6L5.5 10.1L12.5 15.4L25.5 3.5Z" fill="url(#catVsA)" />
    <path d="M25.5 3.5V32.5L12.5 20.6L25.5 3.5Z" fill="url(#catVsB)" opacity="0.6" />
    <path d="M25.5 11.2L16.8 18L25.5 24.8V11.2Z" fill="#FFFFFF" />
    <path d="M6.8 14L10.4 18L6.8 22V14Z" fill="#F3E8FF" />
  </svg>
);

const NetProtectorIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="catNpGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0284C7" />
        <stop offset="100%" stopColor="#0369A1" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="28" height="28" rx="6" fill="url(#catNpGrad)" />
    <circle cx="18" cy="15.5" r="7.5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
    <path d="M13 15.5C13 12.7 15.2 10.5 18 10.5" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    <rect x="10" y="22.5" width="16" height="6" rx="2" fill="#FFFFFF" />
    <text x="18" y="27.2" textAnchor="middle" fill="#0369A1" fontSize="5.2" fontWeight="900" fontFamily="Inter, Arial, sans-serif">NPAV</text>
  </svg>
);

const QuickHealIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="catQhGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="28" height="28" rx="7" fill="url(#catQhGrad)" />
    <circle cx="17.5" cy="17.2" r="7.2" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
    <path d="M21.2 21L25.5 25.3" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

const AntiFraudIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="catAfGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1E1B4B" />
        <stop offset="100%" stopColor="#7C2D12" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="28" height="28" rx="7" fill="url(#catAfGrad)" />
    <path d="M18 7.5L10.5 10.6V17C10.5 22.1 13.7 26.2 18 28C22.3 26.2 25.5 22.1 25.5 17V10.6L18 7.5Z" fill="#F97316" />
    <path d="M15 17.6L17.2 19.8L21.5 15.2" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const K7Icon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <rect x="3" y="4" width="30" height="28" rx="6" fill="#FFFFFF" />
    <path d="M6 10.5L13.5 25.5L17.6 10.5H6Z" fill="#EA580C" />
    <path d="M16.5 10.5H30L20.5 27H15.2L22.6 14.3H16.5V10.5Z" fill="#1E293B" />
  </svg>
);

const GuardianIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="catGuardLeft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
      <linearGradient id="catGuardRight" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#EF4444" />
        <stop offset="100%" stopColor="#B91C1C" />
      </linearGradient>
    </defs>
    <path d="M18 3.5L6.5 8V17.2C6.5 24.8 11.4 30.6 18 32.8V3.5Z" fill="url(#catGuardLeft)" />
    <path d="M18 3.5L29.5 8V17.2C29.5 24.8 24.6 30.6 18 32.8V3.5Z" fill="url(#catGuardRight)" />
    <path d="M18 9.2L11.5 12V17.1C11.5 21.8 14.3 25.6 18 27.2C21.7 25.6 24.5 21.8 24.5 17.1V12L18 9.2Z" fill="#FFFFFF" opacity="0.24" />
    <text x="18" y="21.5" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900" fontFamily="Inter, Arial, sans-serif">G</text>
  </svg>
);

const KasperskyIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <path d="M18 3.5L6.5 9.8V26.2L18 32.5L29.5 26.2V9.8L18 3.5Z" fill="#00A88E" />
    <path d="M18 5.8L8.5 11V25L18 30.2L27.5 25V11L18 5.8Z" fill="#10B981" />
    <text x="18" y="22.8" textAnchor="middle" fill="#06281E" fontSize="16" fontWeight="900" fontFamily="Inter, Arial, sans-serif">k</text>
  </svg>
);

const EsetIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="catEsetGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0891B2" />
        <stop offset="100%" stopColor="#0E7490" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="28" height="28" rx="6" fill="#ECFEFF" stroke="#67E8F9" strokeWidth="1.5" />
    <circle cx="18" cy="14.5" r="5.5" fill="url(#catEsetGrad)" />
    <path d="M11 26.5C11 22.8 14.2 20.5 18 20.5C21.8 20.5 25 22.8 25 26.5" fill="url(#catEsetGrad)" />
    <rect x="13" y="13" width="10" height="2.4" rx="1.2" fill="#FFFFFF" opacity="0.85" />
  </svg>
);

const McAfeeIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <path d="M6.5 6L18 11.2L29.5 6V24.5L18 30.5L6.5 24.5V6Z" fill="#C01818" />
    <path d="M11 11.8L18 15L25 11.8V21.2L18 25L11 21.2V11.8Z" fill="#FFFFFF" />
    <path d="M11 11.8L18 15V25L11 21.2V11.8Z" fill="#F1F5F9" />
  </svg>
);

const SampleIcon = ({ className = 'w-8 h-8' }: { className?: string }) => (
  <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
    <rect x="5" y="5" width="26" height="26" rx="7" fill="#0F766E" />
    <path d="M13 11H23L20.5 18.5L23.5 24H12.5L15.5 18.5L13 11Z" fill="#CCFBF1" />
    <circle cx="18" cy="21" r="2" fill="#0F766E" />
  </svg>
);

/**
 * Exact 15 top-level software categories matching pcdealsindia.com and the Excel catalog.
 * Exported for CustomerHeader dropdown, tabs, mobile drawer, and CategoryGrid.
 */
export const BRAND_CATEGORIES: BrandCategory[] = [
  { name: 'Super Saver Combo', displayLabel: 'Super Saver Combo', slug: 'super-saver-combo', shortLabel: 'Win + Office & AV Combos', accentTextClass: 'group-hover:text-blue-700', logo: <SuperSaverComboIcon className="w-5 h-5" /> },
  { name: 'Windows', displayLabel: 'Windows', slug: 'windows', shortLabel: 'Win 10 & 11 Pro · Home · Ent', accentTextClass: 'group-hover:text-sky-700', logo: <WindowsIcon className="w-5 h-5" /> },
  { name: 'Office', displayLabel: 'Office', slug: 'office', shortLabel: '2016 · 2019 · 2021 · 2024 · 365', accentTextClass: 'group-hover:text-orange-700', logo: <OfficeIcon className="w-5 h-5" /> },
  { name: 'MS Projects', displayLabel: 'MS Projects', slug: 'ms-projects', shortLabel: 'Project 2019 & 2021 Pro', accentTextClass: 'group-hover:text-emerald-700', logo: <ProjectIcon className="w-5 h-5" /> },
  { name: 'Windows Server', displayLabel: 'Windows Server', slug: 'windows-server', shortLabel: '2012 R2 – 2025 & CAL', accentTextClass: 'group-hover:text-blue-800', logo: <WindowsServerIcon className="w-5 h-5" /> },
  { name: 'MS Visio', displayLabel: 'MS Visio', slug: 'ms-visio', shortLabel: 'Visio 2019 & 2021 Pro', accentTextClass: 'group-hover:text-blue-700', logo: <VisioIcon className="w-5 h-5" /> },
  { name: 'MS Visual Studio', displayLabel: 'MS Visual Studio', slug: 'ms-visual-studio', shortLabel: 'VS 2019 & 2022 Pro', accentTextClass: 'group-hover:text-purple-700', logo: <VisualStudioIcon className="w-5 h-5" /> },
  { name: 'Net Protector', displayLabel: 'NET PROTECTOR', slug: 'net-protector', shortLabel: 'NP Z-Sec · Pro · Total', accentTextClass: 'group-hover:text-sky-700', logo: <NetProtectorIcon className="w-5 h-5" /> },
  { name: 'Quick Heal', displayLabel: 'QUICK HEAL', slug: 'quick-heal', shortLabel: 'Pro · TS · IS · Server · Renewal', accentTextClass: 'group-hover:text-orange-700', logo: <QuickHealIcon className="w-5 h-5" /> },
  { name: 'Anti Fraud', displayLabel: 'Anti Fraud', slug: 'anti-fraud', shortLabel: 'Quick Heal Mobile Anti Fraud', accentTextClass: 'group-hover:text-orange-700', logo: <AntiFraudIcon className="w-5 h-5" /> },
  { name: 'K7 Keys', displayLabel: 'K7 KEYS', slug: 'k7-keys', shortLabel: 'Premium · IS · Total Security', accentTextClass: 'group-hover:text-orange-700', logo: <K7Icon className="w-5 h-5" /> },
  { name: 'Guardian', displayLabel: 'GUARDIAN', slug: 'guardian', shortLabel: 'Net Secure · IS · Total', accentTextClass: 'group-hover:text-amber-700', logo: <GuardianIcon className="w-5 h-5" /> },
  { name: 'Kaspersky', displayLabel: 'KASPERSKY', slug: 'kaspersky', shortLabel: 'Std · Plus · Premium · TS', accentTextClass: 'group-hover:text-emerald-700', logo: <KasperskyIcon className="w-5 h-5" /> },
  { name: 'ESET', displayLabel: 'ESET', slug: 'eset', shortLabel: 'NOD32 · Internet Security', accentTextClass: 'group-hover:text-cyan-700', logo: <EsetIcon className="w-5 h-5" /> },
  { name: 'McAfee', displayLabel: 'McAfee', slug: 'mcafee', shortLabel: 'IS · Total Protection', accentTextClass: 'group-hover:text-red-700', logo: <McAfeeIcon className="w-5 h-5" /> },
  { name: 'Sample', displayLabel: 'SAMPLE', slug: 'sample', shortLabel: 'Rs. 1 Test Software', accentTextClass: 'group-hover:text-teal-700', logo: <SampleIcon className="w-5 h-5" /> }
];

const LARGE_ICON_MAP: Record<string, React.ReactNode> = {
  'Super Saver Combo': <SuperSaverComboIcon className="w-8 h-8" />,
  'Windows': <WindowsIcon className="w-8 h-8" />,
  'Office': <OfficeIcon className="w-8 h-8" />,
  'MS Projects': <ProjectIcon className="w-8 h-8" />,
  'Windows Server': <WindowsServerIcon className="w-8 h-8" />,
  'MS Visio': <VisioIcon className="w-8 h-8" />,
  'MS Visual Studio': <VisualStudioIcon className="w-8 h-8" />,
  'Net Protector': <NetProtectorIcon className="w-8 h-8" />,
  'Quick Heal': <QuickHealIcon className="w-8 h-8" />,
  'Anti Fraud': <AntiFraudIcon className="w-8 h-8" />,
  'K7 Keys': <K7Icon className="w-8 h-8" />,
  'Guardian': <GuardianIcon className="w-8 h-8" />,
  'Kaspersky': <KasperskyIcon className="w-8 h-8" />,
  'ESET': <EsetIcon className="w-8 h-8" />,
  'McAfee': <McAfeeIcon className="w-8 h-8" />,
  'Sample': <SampleIcon className="w-8 h-8" />,
};

export default function CategoryGrid({ onSelectSubcategory, selectedSubcategory }: CategoryGridProps) {
  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-3.5 w-full"
      id="brand-category-grid"
    >
      {BRAND_CATEGORIES.map((card) => {
        const isActive = selectedSubcategory === card.name;

        return (
          <button
            type="button"
            key={card.slug}
            onClick={() => onSelectSubcategory(isActive ? null : card.name)}
            id={`category-card-${card.slug}`}
            className={`group flex items-center justify-between gap-2.5 w-full px-3.5 py-3 rounded-xl bg-white border text-left transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isActive
                ? 'border-blue-600 ring-1 ring-blue-600/20 shadow-[0_6px_16px_-6px_rgba(37,99,235,0.28)] bg-blue-50/40'
                : 'border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-blue-300 hover:shadow-[0_6px_18px_-6px_rgba(15,23,42,0.12)] hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                {LARGE_ICON_MAP[card.name] || card.logo}
              </span>
              <div className="min-w-0">
                <span
                  className={`block text-[13px] font-bold leading-tight tracking-tight truncate ${
                    isActive ? 'text-blue-700' : 'text-slate-900 group-hover:text-blue-700'
                  }`}
                >
                  {card.displayLabel || card.name}
                </span>
                <span className="block text-[11px] font-medium text-slate-500 leading-tight mt-0.5 truncate">
                  View All Products
                </span>
              </div>
            </div>

            <ChevronRight
              className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                isActive ? 'text-blue-600' : 'text-slate-700 group-hover:text-blue-600'
              }`}
              strokeWidth={2.2}
            />
          </button>
        );
      })}
    </div>
  );
}
