import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ShieldCheck, Zap, Headphones, CheckCircle2, ArrowRight } from 'lucide-react';
import { Product } from '../types';
import { PROMO_BANNER_ASSETS } from '../data/promoBannerAssets';

interface SoftwarePromoCarouselProps {
  products: Product[];
  onExplore: (opts: { brandCategory?: string; searchQuery?: string }) => void;
}

interface PromoBannerConfig {
  id: string;
  eyebrow: string;
  headlineTop: string;
  headlineHighlight: string;
  subtitle: string;
  image: string;
  textSide: 'left' | 'right';
  highlightColorClass: string;
  ctaClass: string;
  badgeClass: string;
  overlayGradientClass: string;
  glowClass: string;
  matchTerms: string[];
  targetBrandCategory: string;
  targetSearch: string;
  fallbackTag: string;
}

const PROMO_BANNERS: PromoBannerConfig[] = [
  {
    id: 'quickheal',
    eyebrow: 'QUICK HEAL SECURITY',
    headlineTop: 'Threats try to attack',
    headlineHighlight: 'Quick Heal stops them',
    subtitle: 'Total Security • Pro • Internet Security (1–3 Users)',
    image: PROMO_BANNER_ASSETS.quickheal,
    textSide: 'right',
    highlightColorClass: 'text-amber-300',
    ctaClass:
      'from-orange-500 via-amber-500 to-orange-600 hover:from-orange-400 hover:to-amber-500 shadow-[0_8px_24px_rgba(249,115,22,0.45)] text-white',
    badgeClass: 'bg-orange-500/20 border-orange-300/40 text-amber-200',
    overlayGradientClass:
      'bg-gradient-to-l from-[#101828]/92 via-[#101828]/65 to-transparent',
    glowClass: 'bg-orange-500/25',
    matchTerms: ['quick heal'],
    targetBrandCategory: 'Antivirus & Internet Security',
    targetSearch: 'Quick Heal',
    fallbackTag: 'Instant Digital Key',
  },
  {
    id: 'windows11',
    eyebrow: 'MICROSOFT WINDOWS',
    headlineTop: 'Upgrade smarter with',
    headlineHighlight: 'Windows 11 Pro',
    subtitle: 'Genuine Lifetime Retail & Enterprise OS Keys',
    image: PROMO_BANNER_ASSETS.windows11,
    textSide: 'left',
    highlightColorClass: 'text-sky-300',
    ctaClass:
      'from-sky-400 via-blue-500 to-blue-600 hover:from-sky-300 hover:to-blue-500 shadow-[0_8px_24px_rgba(14,165,233,0.45)] text-white',
    badgeClass: 'bg-sky-400/20 border-sky-300/40 text-sky-100',
    overlayGradientClass:
      'bg-gradient-to-r from-[#04153b]/92 via-[#051d52]/65 to-transparent',
    glowClass: 'bg-sky-400/25',
    matchTerms: ['windows 11', 'windows 10'],
    targetBrandCategory: 'Windows & Operating Systems',
    targetSearch: '',
    fallbackTag: 'Lifetime Activation',
  },
  {
    id: 'office',
    eyebrow: 'MICROSOFT OFFICE SUITE',
    headlineTop: 'Work faster with',
    headlineHighlight: 'Office 2021 & 2024',
    subtitle: 'Pro Plus • Home & Business • Microsoft 365 (5 Devices)',
    image: PROMO_BANNER_ASSETS.office,
    textSide: 'right',
    highlightColorClass: 'text-rose-200',
    ctaClass:
      'from-rose-500 via-orange-500 to-amber-500 hover:from-rose-400 hover:to-orange-400 shadow-[0_8px_24px_rgba(244,63,94,0.45)] text-white',
    badgeClass: 'bg-fuchsia-400/20 border-pink-200/40 text-rose-100',
    overlayGradientClass:
      'bg-gradient-to-l from-[#1c1042]/92 via-[#241352]/65 to-transparent',
    glowClass: 'bg-rose-400/25',
    matchTerms: ['office ', 'office 365'],
    targetBrandCategory: 'Microsoft Office',
    targetSearch: '',
    fallbackTag: 'Windows & Mac Ready',
  },
  {
    id: 'k7',
    eyebrow: 'MULTI-DEVICE DEFENSE',
    headlineTop: 'Zero-slowdown shield with',
    headlineHighlight: 'K7 Total Security',
    subtitle: '10 Users • 3 Years Enterprise Protection Pack',
    image: PROMO_BANNER_ASSETS.k7,
    textSide: 'left',
    highlightColorClass: 'text-rose-300',
    ctaClass:
      'from-rose-600 via-red-500 to-rose-500 hover:from-rose-500 hover:to-red-400 shadow-[0_8px_24px_rgba(225,29,72,0.45)] text-white',
    badgeClass: 'bg-red-500/25 border-rose-300/40 text-rose-100',
    overlayGradientClass:
      'bg-gradient-to-r from-[#230610]/92 via-[#2b0917]/65 to-transparent',
    glowClass: 'bg-red-500/25',
    matchTerms: ['k7 '],
    targetBrandCategory: 'Antivirus & Internet Security',
    targetSearch: 'K7',
    fallbackTag: '10 PCs • 3 Years',
  },
];

const TRUST_ITEMS = [
  { icon: ShieldCheck, text: '100% Genuine Software Licenses', tone: 'text-emerald-600' },
  { icon: Zap, text: 'Instant Digital Key Delivery', tone: 'text-amber-500' },
  { icon: Headphones, text: '24×7 Expert Activation Support', tone: 'text-blue-600' },
  { icon: CheckCircle2, text: 'Free Installation Guidance Included', tone: 'text-indigo-600' },
];

export const SoftwarePromoCarousel: React.FC<SoftwarePromoCarouselProps> = ({ products, onExplore }) => {
  const [activePair, setActivePair] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const pairs = useMemo(
    () => [
      PROMO_BANNERS.slice(0, 2),
      PROMO_BANNERS.slice(2, 4),
    ],
    []
  );

  // Compute lowest live price from actual catalog products if admin has set prices
  const startingPrices = useMemo(() => {
    const map: Record<string, number | null> = {};
    for (const banner of PROMO_BANNERS) {
      const prices = products
        .filter((p) => {
          const name = p.name.toLowerCase();
          return p.price > 0 && banner.matchTerms.some((term) => name.includes(term));
        })
        .map((p) => p.price);
      map[banner.id] = prices.length > 0 ? Math.min(...prices) : null;
    }
    return map;
  }, [products]);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActivePair((prev) => (prev + 1) % pairs.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [isPaused, pairs.length]);

  const goPrev = () => setActivePair((prev) => (prev - 1 + pairs.length) % pairs.length);
  const goNext = () => setActivePair((prev) => (prev + 1) % pairs.length);

  return (
    <section
      id="software-promo-carousel"
      className="bg-gradient-to-b from-white via-slate-50/70 to-white py-8 sm:py-10 border-b border-slate-200 overflow-hidden"
    >
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Dual Side-by-Side Animated Promo Banner Carousel */}
        <div
          className="relative group"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="overflow-hidden rounded-2xl">
            <div
              className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(-${activePair * 100}%)` }}
            >
              {pairs.map((pair, pairIdx) => (
                <div
                  key={pairIdx}
                  className="w-full shrink-0 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 px-0.5"
                >
                  {pair.map((banner, cardIdx) => {
                    const startPrice = startingPrices[banner.id];
                    const isTextRight = banner.textSide === 'right';
                    const isVisiblePair = activePair === pairIdx;

                    return (
                      <div
                        key={banner.id}
                        role="button"
                        tabIndex={0}
                        onClick={() =>
                          onExplore({
                            brandCategory: banner.targetBrandCategory,
                            searchQuery: banner.targetSearch,
                          })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onExplore({
                              brandCategory: banner.targetBrandCategory,
                              searchQuery: banner.targetSearch,
                            });
                          }
                        }}
                        className={`relative h-[220px] sm:h-[250px] xl:h-[268px] rounded-2xl overflow-hidden cursor-pointer border border-white/25 shadow-[0_14px_34px_rgba(15,23,42,0.16)] transition-all duration-500 hover:shadow-[0_20px_44px_rgba(15,23,42,0.24)] hover:-translate-y-0.5 ${
                          isVisiblePair ? 'opacity-100 scale-100' : 'opacity-90 scale-[0.985]'
                        }`}
                      >
                        {/* Animated Background 3D Artwork */}
                        <img
                          src={banner.image}
                          alt={`${banner.headlineTop} ${banner.headlineHighlight}`}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover animate-promo-kenburns will-change-transform"
                          style={{ animationDelay: `${cardIdx * -4}s` }}
                        />

                        {/* Directional readability gradient */}
                        <div className={`absolute inset-0 ${banner.overlayGradientClass}`} />

                        {/* Ambient pulsing color glow */}
                        <div
                          className={`pointer-events-none absolute -top-12 ${
                            isTextRight ? '-left-10' : '-right-10'
                          } w-44 h-44 rounded-full blur-3xl animate-pulse ${banner.glowClass}`}
                        />

                        {/* Glossy diagonal shimmer sweep */}
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                          <div
                            className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/18 to-transparent animate-promo-shimmer"
                            style={{ animationDelay: `${(pairIdx * 2 + cardIdx) * 1.1}s` }}
                          />
                        </div>

                        {/* Crisp Promotional Copy & Animated CTA */}
                        <div
                          className={`relative z-10 h-full flex flex-col justify-center p-5 sm:p-7 xl:p-8 ${
                            isTextRight
                              ? 'items-end text-right pl-[34%] sm:pl-[38%]'
                              : 'items-start text-left pr-[34%] sm:pr-[38%]'
                          }`}
                        >
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold tracking-[0.12em] uppercase backdrop-blur-sm animate-promo-float ${banner.badgeClass}`}
                            style={{ animationDelay: `${cardIdx * 0.45}s` }}
                          >
                            {banner.eyebrow}
                          </span>

                          <h3 className="mt-2.5 text-lg sm:text-[22px] xl:text-[26px] font-extrabold leading-[1.12] tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                            {banner.headlineTop}
                            <span className={`block mt-0.5 font-black ${banner.highlightColorClass}`}>
                              {banner.headlineHighlight}
                            </span>
                          </h3>

                          <p className="mt-1.5 text-[11px] sm:text-xs text-white/85 font-medium line-clamp-2 max-w-[290px]">
                            {banner.subtitle}
                          </p>

                          <div
                            className={`mt-3.5 sm:mt-4 flex flex-wrap items-center gap-2.5 ${
                              isTextRight ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            {startPrice !== null ? (
                              <span className="text-xs sm:text-sm font-bold text-white/95 bg-black/30 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-white/15">
                                Starts at{' '}
                                <strong className={`font-mono font-black ${banner.highlightColorClass}`}>
                                  ₹{startPrice.toLocaleString('en-IN')}
                                </strong>
                              </span>
                            ) : (
                              <span className="text-[10.5px] sm:text-[11px] font-bold text-white/90 bg-black/25 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-white/15">
                                {banner.fallbackTag}
                              </span>
                            )}

                            <span
                              className={`inline-flex items-center gap-1 px-4 py-1.5 sm:py-2 rounded-full bg-gradient-to-r text-[11px] sm:text-xs font-black tracking-wide uppercase transition-transform duration-200 hover:scale-105 active:scale-95 ${banner.ctaClass}`}
                            >
                              Shop Now
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Left / Right Floating Navigation Arrows */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous promotional banners"
            className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-lg border border-slate-200/80 absolute left-2 top-1/2 -translate-y-1/2 z-20 cursor-pointer transition-all hover:scale-110 active:scale-95"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next promotional banners"
            className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-lg border border-slate-200/80 absolute right-2 top-1/2 -translate-y-1/2 z-20 cursor-pointer transition-all hover:scale-110 active:scale-95"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Dot Indicators */}
        <div className="mt-4 flex items-center justify-center gap-2">
          {pairs.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActivePair(idx)}
              aria-label={`Show promo slide ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                activePair === idx
                  ? 'w-7 bg-slate-900 shadow-sm'
                  : 'w-2.5 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>

        {/* Animated Trust Ticker Strip (matching reference layout) */}
        <div className="mt-5 rounded-xl bg-gradient-to-r from-amber-50 via-yellow-50/80 to-amber-50 border border-amber-200/80 py-2.5 overflow-hidden shadow-inner">
          <div className="flex w-max animate-promo-marquee">
            {[...TRUST_ITEMS, ...TRUST_ITEMS, ...TRUST_ITEMS].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="inline-flex items-center gap-2 px-6 text-xs sm:text-[13px] font-bold text-slate-800 whitespace-nowrap"
                >
                  <Icon className={`w-4 h-4 shrink-0 ${item.tone}`} />
                  <span>{item.text}</span>
                  <span className="ml-4 text-amber-300 select-none">|</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SoftwarePromoCarousel;
