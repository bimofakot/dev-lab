import React from 'react';

interface PingMascotProps {
  size?: 'sm' | 'md';
  showTagline?: boolean;
  message?: string;
  className?: string;
}

export const PING_TAGLINE = 'Praktik dulu, paham kemudian';

export function PingMascot({
  size = 'md',
  showTagline = true,
  message,
  className = '',
}: PingMascotProps) {
  const dimensions = size === 'sm' ? 'h-11 w-11' : 'h-14 w-14';

  return (
    <div className={`flex items-start gap-3.5 ${className}`}>
      <div
        className={`relative flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 dark:border-[#263042] dark:bg-[#131822] ${dimensions}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
          {/* Geometric courier bird body (Ping) */}
          <rect x="14" y="18" width="36" height="32" rx="14" fill="#13529E" />
          <path d="M18 32C18 24 24.5 18 32 18C39.5 18 46 24 46 32V44H18V32Z" fill="#1D6FC2" />
          {/* Visor / face patch */}
          <rect x="20" y="24" width="24" height="12" rx="6" fill="#F8FAFC" />
          {/* Eyes */}
          <circle cx="27" cy="30" r="2.3" fill="#0F172A" />
          <circle cx="37" cy="30" r="2.3" fill="#0F172A" />
          {/* Cyan beacon beak */}
          <path d="M30 35L34 35L32 40Z" fill="#22D3EE" />
          {/* Packet antenna */}
          <line x1="32" y1="10" x2="32" y2="18" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="9" r="3.5" fill="#22D3EE" />
          {/* Feet */}
          <rect x="24" y="50" width="5" height="4" rx="1.5" fill="#0E7490" />
          <rect x="35" y="50" width="5" height="4" rx="1.5" fill="#0E7490" />
        </svg>
      </div>

      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-display font-semibold text-slate-900 dark:text-slate-100">
            Ping · Penunjuk Jalan Kodepolis
          </span>
          {showTagline && (
            <>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="font-medium text-[#13529E] dark:text-[#22D3EE]">
                {PING_TAGLINE}
              </span>
            </>
          )}
        </div>
        {message && (
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{message}</p>
        )}
      </div>
    </div>
  );
}
