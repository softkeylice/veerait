/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';

interface VeeraitLogoProps {
  variant?: 'light' | 'dark' | 'brand';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  subtitleText?: string;
  className?: string;
  onClick?: () => void;
}

// @ts-ignore
import veeraLogoImg from '../assets/images/veera_logo_main.jpeg';

export default function VeeraitLogo({
  variant = 'light',
  size = 'md',
  showSubtitle = true,
  subtitleText = 'Computer Hardware & Software Service',
  className = '',
  onClick
}: VeeraitLogoProps) {
  const [imgError, setImgError] = useState(false);

  const iconSizeClasses = {
    sm: 'w-14 h-14',
    md: 'w-20 h-20 sm:w-28 sm:h-28',
    lg: 'w-28 h-28 sm:w-32 sm:h-32',
    xl: 'w-36 h-36 sm:w-44 sm:h-44'
  }[size];

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl sm:text-4xl',
    lg: 'text-3xl sm:text-5xl',
    xl: 'text-4xl sm:text-6xl'
  }[size];

  const subtextSizeClasses = {
    sm: 'text-[10px]',
    md: 'text-[11px] sm:text-sm',
    lg: 'text-sm sm:text-base',
    xl: 'text-base sm:text-lg'
  }[size];

  const displaySubtitle =
    !subtitleText || subtitleText === 'STORE'
      ? 'Computer Hardware & Software Service'
      : subtitleText;

  return (
    <div
      className={`inline-flex items-center gap-3 cursor-pointer select-none group transition-all ${className}`}
      onClick={onClick}
      id="veerait-main-logo"
    >
      {/* Official Uploaded Veera Computers Emblem */}
      <div
        className={`relative flex-shrink-0 ${iconSizeClasses} rounded-xl bg-white p-0.5 flex items-center justify-center overflow-hidden shadow-sm transition-transform duration-200 group-hover:scale-105 ${
          variant === 'dark' ? 'border border-slate-700' : 'border border-slate-200'
        }`}
      >
        {!imgError ? (
          <img
            src={veeraLogoImg}
            alt="Veera Computers Logo"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain rounded-lg bg-white"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="font-black text-xs text-[#2d2463]">VC</span>
        )}
      </div>

      {/* Typography matching Veera Computers Logo */}
      <div className="flex flex-col justify-center leading-none">
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-black ${textSizeClasses} tracking-tight font-sans ${
              variant === 'dark'
                ? 'text-white'
                : 'bg-gradient-to-b from-[#172554] via-[#3b1f63] to-[#7a1e72] bg-clip-text text-transparent'
            }`}
          >
            Veera
          </span>
          <span
            className={`font-extrabold text-[0.72em] ${textSizeClasses} tracking-[0.18em] uppercase font-sans ${
              variant === 'dark' ? 'text-purple-300' : 'text-[#4c1d6e]'
            }`}
          >
            COMPUTERS
          </span>
        </div>

        {showSubtitle && (
          <span
            className={`font-semibold ${subtextSizeClasses} tracking-wide mt-1 leading-tight ${
              displaySubtitle.toUpperCase().includes('ADMIN')
                ? 'font-mono uppercase tracking-[0.2em] text-amber-400'
                : 'text-[#f58220]'
            }`}
          >
            {displaySubtitle}
          </span>
        )}
      </div>
    </div>
  );
}
