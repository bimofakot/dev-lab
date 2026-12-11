import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Database, Flame, Monitor, Moon, Search, Sun } from 'lucide-react';
import { useLab } from '../../context/LabContext';
import { TRACK_REST_API_ITEMS } from '../../data/curriculum';
import { ToastBanner } from '../ui/Primitives';
import { CommandPalette } from '../modals/CommandPalette';
import { BackupModal } from '../modals/BackupModal';

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    themeMode,
    cycleThemeMode,
    totalXp,
    completedCount,
    rank,
    streak,
    setSearchOpen,
    setBackupOpen,
    toast,
    dismissToast,
  } = useLab();
  const location = useLocation();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[#13529E] dark:hover:text-[#22D3EE] ${
      isActive
        ? 'text-[#13529E] underline decoration-2 underline-offset-8 dark:text-[#22D3EE]'
        : 'text-slate-600 dark:text-slate-300'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B0E14] dark:text-[#F1F5F9]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#13529E] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Lewati ke konten utama
      </a>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-[#263042] dark:bg-[#0B0E14]/95">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark + Official Logo */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-100"
          >
            <img
              src="/assets/logo-ms-dragon.png"
              alt="Logo Massbim Dev"
              className="h-8 w-8 object-contain"
              referrerPolicy="no-referrer"
            />
            <span>massbim dev lab</span>
          </Link>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-7">
            <NavLink to="/track/rest-api" className={navLinkClass}>
              Track 1
            </NavLink>
            <NavLink to="/sandbox" className={navLinkClass}>
              Sandbox
            </NavLink>
            <NavLink to="/blog" className={navLinkClass}>
              Blog
            </NavLink>
            <NavLink to="/changelog" className={navLinkClass}>
              Changelog
            </NavLink>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <Link
              to={
                location.pathname.startsWith('/track/rest-api/mission')
                  ? '/track/rest-api'
                  : '/track/rest-api'
              }
              className="inline-flex items-center justify-center rounded-lg bg-[#13529E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D6FC2] whitespace-nowrap shrink-0 dark:bg-[#1BB3E0] dark:text-slate-950 dark:hover:bg-[#2BF0FB]"
            >
              {completedCount > 0 ? 'Lanjutkan Lab' : 'Mulai Belajar'}
            </Link>
          </div>
        </div>
      </header>

      {/* Workspace Utility Strip inside main flow (keeps Top Bar strictly 3 zones) */}
      <div className="border-b border-slate-200/80 bg-[#F1F5F9]/70 dark:border-[#263042] dark:bg-[#131822]/70 no-print">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3 overflow-x-auto md:hidden">
            <NavLink to="/track/rest-api" className={navLinkClass}>
              Track 1
            </NavLink>
            <NavLink to="/sandbox" className={navLinkClass}>
              Sandbox
            </NavLink>
            <NavLink to="/blog" className={navLinkClass}>
              Blog
            </NavLink>
            <NavLink to="/changelog" className={navLinkClass}>
              Changelog
            </NavLink>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-medium text-slate-900 dark:text-slate-100">{rank.title}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{totalXp} XP</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {completedCount}/{TRACK_REST_API_ITEMS.length} langkah selesai
            </span>
            <span aria-hidden="true">·</span>
            <span
              className="inline-flex items-center gap-1 font-mono tabular-nums"
              title={`Streak harian: ${streak.currentStreak} hari · Sisa Streak Freeze: ${streak.freezesRemaining}/2`}
            >
              <Flame
                className={`h-3.5 w-3.5 ${
                  streak.currentStreak > 0
                    ? 'text-amber-500 dark:text-amber-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
                aria-hidden="true"
              />
              <span>Streak {streak.currentStreak}h</span>
            </span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap shrink-0 dark:border-[#263042] dark:bg-[#1B2230] dark:text-slate-300 dark:hover:text-slate-100"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cari Materi</span>
              <kbd className="hidden sm:inline rounded border border-slate-200 px-1 font-mono text-[10px] text-slate-400 dark:border-[#263042]">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setBackupOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap shrink-0 dark:border-[#263042] dark:bg-[#1B2230] dark:text-slate-300 dark:hover:text-slate-100"
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Cadangan JSON</span>
            </button>

            <button
              type="button"
              onClick={cycleThemeMode}
              aria-label={
                themeMode === 'system'
                  ? 'Mode tema: Sistem. Klik untuk pindah ke Daylight Studio.'
                  : themeMode === 'light'
                    ? 'Mode tema: Daylight Studio. Klik untuk pindah ke Midnight Lab.'
                    : 'Mode tema: Midnight Lab. Klik untuk kembali ke tema Sistem.'
              }
              title="Ganti mode tema: Sistem / Daylight / Midnight"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 whitespace-nowrap shrink-0 dark:border-[#263042] dark:bg-[#1B2230] dark:text-slate-200"
            >
              {themeMode === 'system' ? (
                <>
                  <Monitor className="h-3.5 w-3.5 text-[#13529E] dark:text-[#22D3EE]" aria-hidden="true" />
                  <span className="hidden sm:inline">Sistem</span>
                </>
              ) : themeMode === 'light' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  <span className="hidden sm:inline">Daylight</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#2BF0FB]" aria-hidden="true" />
                  <span className="hidden sm:inline">Midnight</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white dark:border-[#263042] dark:bg-[#0B0E14] no-print">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:text-slate-400">
          <div className="space-y-1">
            <p className="font-medium text-slate-700 dark:text-slate-200">
              Massbim Dev Lab (lab.massbim.my.id) · oleh massbim dev
            </p>
            <p>
              Progres belajar Rilis 1 disimpan lokal di peramban kamu (massbim_lab_v3). Kode aplikasi berlisensi MIT · Materi kurikulum CC BY-SA 4.0.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/track/rest-api" className="hover:text-[#13529E] dark:hover:text-[#22D3EE]">
              Track 1
            </Link>
            <Link to="/sandbox" className="hover:text-[#13529E] dark:hover:text-[#22D3EE]">
              Sandbox
            </Link>
            <Link to="/blog" className="hover:text-[#13529E] dark:hover:text-[#22D3EE]">
              Blog
            </Link>
            <Link to="/changelog" className="hover:text-[#13529E] dark:hover:text-[#22D3EE]">
              Changelog
            </Link>
            <Link to="/privacy" className="hover:text-[#13529E] dark:hover:text-[#22D3EE]">
              Privasi
            </Link>
            <Link to="/terms" className="hover:text-[#13529E] dark:hover:text-[#22D3EE]">
              Ketentuan
            </Link>
          </div>
        </div>
      </footer>

      <CommandPalette />
      <BackupModal />
      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
