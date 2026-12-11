import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Compass,
  DoorOpen,
  Flame,
  KeyRound,
  Lock,
  Package,
  Search,
  Shield,
  Sparkles,
  Target,
  Terminal,
  Trophy,
} from 'lucide-react';
import { useLab } from '../context/LabContext';
import { BADGE_CATALOG, type BadgeIconKey } from '../data/badges';
import { CHAPTER_SUMMARIES, TRACK_REST_API_ITEMS, getItemsByChapter } from '../data/curriculum';
import { getKodepolisChapter } from '../data/kodepolis';
import { DAILY_GOAL_OPTIONS } from '../utils/storage';
import { PingMascot } from '../components/ui/PingMascot';

type FilterMode = 'all' | 'foundation' | 'mission' | 'pending';

function renderBadgeIcon(iconKey: BadgeIconKey, unlocked: boolean) {
  const cls = `h-4 w-4 shrink-0 ${
    unlocked ? 'text-[#13529E] dark:text-[#22D3EE]' : 'text-slate-400 dark:text-slate-500'
  }`;
  switch (iconKey) {
    case 'compass':
      return <Compass className={cls} aria-hidden="true" />;
    case 'door':
      return <DoorOpen className={cls} aria-hidden="true" />;
    case 'package':
      return <Package className={cls} aria-hidden="true" />;
    case 'key':
      return <KeyRound className={cls} aria-hidden="true" />;
    case 'shield':
      return <Shield className={cls} aria-hidden="true" />;
    case 'trophy':
      return <Trophy className={cls} aria-hidden="true" />;
    case 'search':
      return <Search className={cls} aria-hidden="true" />;
    case 'target':
      return <Target className={cls} aria-hidden="true" />;
    case 'flame':
      return <Flame className={cls} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={cls} aria-hidden="true" />;
  }
}

export function TrackPage() {
  const {
    isItemCompleted,
    totalXp,
    completedCount,
    rank,
    streak,
    dailyGoal,
    updateDailyGoalTarget,
    earnedBadges,
    setBackupOpen,
  } = useLab();
  const [filter, setFilter] = useState<FilterMode>('all');
  const [showBadges, setShowBadges] = useState(true);

  const foundationCount = TRACK_REST_API_ITEMS.filter((i) => i.type === 'foundation').length;
  const missionCount = TRACK_REST_API_ITEMS.filter((i) => i.type === 'mission').length;
  const unlockedBadgeCount = BADGE_CATALOG.filter((b) => Boolean(earnedBadges[b.id])).length;
  const dailyGoalMet = dailyGoal.completedToday >= dailyGoal.targetSteps;

  useEffect(() => {
    document.title = 'Track 1: REST API & HTTP Lab – Massbim Dev Lab';
  }, []);

  return (
    <div className="mx-auto max-w-[1140px] px-4 py-10 sm:px-6">
      {/* Header Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#263042] dark:bg-[#131822]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-3">
            <div>
              <p className="text-xs font-medium text-[#13529E] dark:text-[#22D3EE]">
                Track 1 · Peta 8 Kawasan Kodepolis
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
                REST API &amp; HTTP Engineering Lab
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {CHAPTER_SUMMARIES.length} Bab progresif ({foundationCount} Fondasi Visual +{' '}
                {missionCount} Misi Praktik) dengan studi kasus UMKM POS, QRIS/VA, logistik, dan standar Stripe/Google/OWASP.
              </p>
            </div>
            <PingMascot
              size="sm"
              message="Setiap bab di Kodepolis punya kawasan dan penjaga suasana. Pilih ritme belajarmu atau langsung pilih misi mana saja."
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setBackupOpen(true)}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-[#263042] dark:text-slate-200 dark:hover:bg-[#1B2230]"
            >
              Cadangkan / Pulihkan Progres
            </button>
            <Link
              to="/sandbox"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#13529E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D6FC2] whitespace-nowrap shrink-0 dark:bg-[#1BB3E0] dark:text-slate-950"
            >
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Buka Free Sandbox</span>
            </Link>
          </div>
        </div>

        {/* Progress Bar, Daily Goal & Filter Controls */}
        <div className="mt-6 border-t border-slate-200 pt-5 dark:border-[#263042]">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              Pangkat:{' '}
              <strong className="text-[#13529E] dark:text-[#22D3EE]">{rank.title}</strong>{' '}
              <span className="font-normal text-slate-500 dark:text-slate-400">
                ({rank.completedChapters}/{rank.totalChapters} bab tuntas
                {rank.nextTitle ? ` · berikutnya: ${rank.nextTitle}` : ''})
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-3 font-mono text-slate-600 tabular-nums dark:text-slate-300">
              <span className="inline-flex items-center gap-1">
                <Flame
                  className={`h-3.5 w-3.5 ${
                    streak.currentStreak > 0
                      ? 'text-amber-500 dark:text-amber-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  Streak {streak.currentStreak} hari ({streak.freezesRemaining}/2 Freeze)
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {completedCount}/{TRACK_REST_API_ITEMS.length} langkah · {totalXp} XP
              </span>
            </div>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0B0E14]">
            <div
              className="h-full bg-[#13529E] transition-all dark:bg-[#22D3EE]"
              style={{
                width: `${(completedCount / TRACK_REST_API_ITEMS.length) * 100}%`,
              }}
            />
          </div>

          {/* Optional 3-Tier Daily Goal */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 text-xs dark:border-[#263042]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Target Harian (Opsional):
              </span>
              <div
                role="group"
                aria-label="Pilih target harian"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#0B0E14]"
              >
                {DAILY_GOAL_OPTIONS.map((opt) => {
                  const active = dailyGoal.targetSteps === opt.targetSteps;
                  return (
                    <button
                      key={opt.targetSteps}
                      type="button"
                      aria-pressed={active}
                      onClick={() => updateDailyGoalTarget(opt.targetSteps)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-[#13529E] shadow-xs dark:bg-[#1B2230] dark:text-[#2BF0FB]'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {opt.label} ({opt.targetSteps})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-1.5 font-mono tabular-nums text-slate-600 dark:text-slate-300">
              {dailyGoalMet ? (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
              ) : (
                <Target
                  className="h-4 w-4 shrink-0 text-[#13529E] dark:text-[#22D3EE]"
                  aria-hidden="true"
                />
              )}
              <span>
                Hari ini: {dailyGoal.completedToday}/{dailyGoal.targetSteps} langkah
                {dailyGoalMet ? ' · Target Tercapai' : ''}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `Semua (${TRACK_REST_API_ITEMS.length})` },
                { id: 'foundation', label: `Fondasi Bab 1 (${foundationCount})` },
                { id: 'mission', label: `Misi Praktik (${missionCount})` },
                { id: 'pending', label: 'Belum Selesai' },
              ] as Array<{ id: FilterMode; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[#13529E] text-white dark:bg-[#1BB3E0] dark:text-slate-950'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 dark:bg-[#0B0E14] dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 10 Mastery & Discovery Badges Gallery */}
      <section
        aria-labelledby="badges-heading"
        className="mt-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-[#263042] dark:bg-[#131822]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-[#13529E] dark:text-[#22D3EE]" aria-hidden="true" />
            <div>
              <h2
                id="badges-heading"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                Lencana Kemahiran &amp; Temuan
              </h2>
              <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {unlockedBadgeCount}/{BADGE_CATALOG.length} lencana terbuka secara otomatis dari capaian nyata kamu
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowBadges((prev) => !prev)}
            aria-expanded={showBadges}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-[#263042] dark:text-slate-200 dark:hover:bg-[#1B2230]"
          >
            {showBadges ? 'Sembunyikan Lencana' : 'Tampilkan Lencana'}
          </button>
        </div>

        {showBadges && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {BADGE_CATALOG.map((badge) => {
              const record = earnedBadges[badge.id];
              const unlocked = Boolean(record);
              return (
                <div
                  key={badge.id}
                  className={`flex flex-col justify-between rounded-lg border p-3.5 ${
                    unlocked
                      ? 'border-[#13529E]/40 bg-[#F8FAFC] dark:border-[#22D3EE]/40 dark:bg-[#1B2230]/60'
                      : 'border-slate-200 bg-white dark:border-[#263042] dark:bg-[#0B0E14]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      {renderBadgeIcon(badge.iconKey, unlocked)}
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        {unlocked ? (
                          <>
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                            <span className="text-emerald-700 dark:text-emerald-300">Terbuka</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                            <span className="text-slate-500 dark:text-slate-400">Terkunci</span>
                          </>
                        )}
                      </span>
                    </div>

                    <p className="mt-2 font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {badge.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {badge.description}
                    </p>
                  </div>

                  <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {badge.category === 'kemahiran' ? 'Kemahiran' : 'Temuan & Kebiasaan'}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Circuit-Connected Chapter Progression */}
      <div className="mt-8 space-y-8">
        {CHAPTER_SUMMARIES.map((chapter) => {
          const allChapterItems = getItemsByChapter(chapter.chapterNumber);
          const filteredItems = allChapterItems.filter((item) => {
            if (filter === 'foundation') return item.type === 'foundation';
            if (filter === 'mission') return item.type === 'mission';
            if (filter === 'pending') return !isItemCompleted(item.itemCode);
            return true;
          });
          if (filteredItems.length === 0) return null;

          const doneCount = allChapterItems.filter((i) => isItemCompleted(i.itemCode)).length;
          const kodepolis = getKodepolisChapter(chapter.chapterNumber);

          return (
            <section
              key={chapter.chapterNumber}
              id={`bab-${chapter.chapterNumber}`}
              className="relative pl-6 sm:pl-8"
            >
              {/* Circuit vertical connector line */}
              <div
                aria-hidden="true"
                className="absolute bottom-2 left-2.5 top-2 w-px bg-slate-300 dark:bg-[#263042]"
              />
              {/* Circuit node circle */}
              <div
                aria-hidden="true"
                className={`absolute left-0 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 bg-[#F8FAFC] dark:bg-[#0B0E14] ${
                  doneCount === allChapterItems.length
                    ? 'border-emerald-500'
                    : 'border-[#13529E] dark:border-[#22D3EE]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    doneCount === allChapterItems.length
                      ? 'bg-emerald-500'
                      : 'bg-[#13529E] dark:bg-[#22D3EE]'
                  }`}
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#263042] dark:bg-[#131822]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3 dark:border-[#263042]">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Bab {chapter.chapterNumber}
                      {kodepolis
                        ? ` · Kawasan: ${kodepolis.regionName} (${kodepolis.guardianName})`
                        : ''}
                      {' · '}
                      {doneCount}/{allChapterItems.length} langkah selesai
                    </p>
                    <h2 className="mt-0.5 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {chapter.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {chapter.subtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-4 divide-y divide-slate-100 dark:divide-[#263042]">
                  {filteredItems.map((item) => {
                    const done = isItemCompleted(item.itemCode);
                    return (
                      <Link
                        key={item.itemCode}
                        to={`/track/rest-api/mission/${item.slug}`}
                        className="group flex flex-wrap items-center justify-between gap-4 py-3.5 transition-colors hover:bg-slate-50/70 sm:flex-nowrap sm:px-2 dark:hover:bg-[#1B2230]/50"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          {done ? (
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 group-hover:text-[#13529E] dark:text-slate-600 dark:group-hover:text-[#22D3EE]"
                              aria-hidden="true"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 group-hover:text-[#13529E] dark:text-slate-100 dark:group-hover:text-[#22D3EE]">
                              {item.chapterNumber}.{item.orderInChapter} {item.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              {item.type === 'foundation' ? 'Fondasi Visual' : 'Misi Praktik'} ·{' '}
                              {item.domainTag} · {item.durationMinutes} menit · +{item.xp} XP
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#13529E] whitespace-nowrap shrink-0 dark:text-[#22D3EE]">
                          <span>{done ? 'Ulangi' : 'Kerjakan'}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
