import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, BookOpen, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import type { HttpMethod } from '../../types/lab';
import { findGlossaryTerm } from '../../data/glossary';

export function HttpMethodBadge({ method }: { method: HttpMethod }) {
  const colors: Record<HttpMethod, string> = {
    GET: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800',
    POST: 'text-[#13529E] bg-blue-50 border-blue-200 dark:text-[#2BF0FB] dark:bg-cyan-950/60 dark:border-cyan-800',
    PUT: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800',
    PATCH: 'text-violet-700 bg-violet-50 border-violet-200 dark:text-violet-300 dark:bg-violet-950/60 dark:border-violet-800',
    DELETE: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/60 dark:border-rose-800',
    OPTIONS: 'text-slate-700 bg-slate-100 border-slate-300 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700',
  };
  return (
    <span
      className={`inline-flex items-center justify-center rounded border px-2 py-0.5 font-mono text-xs font-semibold tracking-tight whitespace-nowrap shrink-0 ${colors[method]}`}
    >
      {method}
    </span>
  );
}

export function StatusCodePill({ status, statusText }: { status: number; statusText: string }) {
  const is2xx = status >= 200 && status < 300;
  const is3xx = status >= 300 && status < 400;
  const is4xx = status >= 400 && status < 500;

  const tone = is2xx
    ? 'text-emerald-800 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800'
    : is3xx
      ? 'text-sky-800 bg-sky-50 border-sky-200 dark:text-sky-300 dark:bg-sky-950/60 dark:border-sky-800'
      : is4xx
        ? 'text-amber-800 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800'
        : 'text-rose-800 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/60 dark:border-rose-800';

  const Icon = is2xx ? CheckCircle2 : is3xx ? Info : AlertCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${tone}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span>
        {status} {statusText}
      </span>
    </span>
  );
}

export function GlossaryChip({ termId }: { termId: string }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const entry = findGlossaryTerm(termId);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  if (!entry) return null;

  return (
    <span ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-medium text-[#13529E] transition-colors hover:border-[#1D6FC2] hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D6FC2] dark:border-slate-700 dark:bg-[#1B2230] dark:text-[#22D3EE] dark:hover:border-[#22D3EE]"
      >
        <BookOpen className="h-3 w-3" aria-hidden="true" />
        <span>{entry.term}</span>
      </button>
      {open && (
        <div
          role="dialog"
          aria-label={`Glosarium ${entry.term}`}
          className="absolute left-0 top-full z-40 mt-2 w-72 rounded-lg border border-slate-200 bg-white p-3.5 text-left shadow-lg dark:border-[#263042] dark:bg-[#131822]"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Glosarium · {entry.category}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {entry.term}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup glosarium"
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#1B2230] dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {entry.shortDefinition}
          </p>
          {entry.example && (
            <code className="mt-2 block overflow-x-auto rounded border border-slate-200 bg-slate-50 px-2 py-1.5 font-mono text-[11px] text-slate-800 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-[#22D3EE]">
              {entry.example}
            </code>
          )}
        </div>
      )}
    </span>
  );
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: { id: string; message: string; tone: 'info' | 'success' | 'error'; undoAction?: () => void } | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const borderClass =
    toast.tone === 'success'
      ? 'border-emerald-300 dark:border-emerald-800'
      : toast.tone === 'error'
        ? 'border-rose-300 dark:border-rose-800'
        : 'border-slate-300 dark:border-[#263042]';

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 max-w-sm"
    >
      <div
        className={`flex items-center gap-3 rounded-lg border bg-white px-4 py-3 text-sm text-slate-800 shadow-lg dark:bg-[#131822] dark:text-slate-100 ${borderClass}`}
      >
        <span className="flex-1">{toast.message}</span>
        {toast.undoAction && (
          <button
            type="button"
            onClick={() => {
              toast.undoAction?.();
              onDismiss();
            }}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-[#13529E] hover:bg-blue-50 dark:text-[#22D3EE] dark:hover:bg-[#1B2230]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Undo</span>
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-16 max-w-lg rounded-lg border border-rose-200 bg-white p-6 text-slate-900 dark:border-rose-900 dark:bg-[#131822] dark:text-slate-100">
          <h2 className="font-display text-lg font-semibold">Terjadi Kendala Tampilan</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Komponen mengalami error: {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-[#13529E] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D6FC2] dark:bg-[#1BB3E0] dark:text-slate-950"
          >
            Muat Ulang Halaman
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
