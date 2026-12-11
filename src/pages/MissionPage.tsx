import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  HelpCircle,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { getBadgeById } from '../data/badges';
import { TRACK_REST_API_ITEMS, getItemBySlug } from '../data/curriculum';
import { getKodepolisChapter } from '../data/kodepolis';
import { useLab } from '../context/LabContext';
import { gradeMission, nextKeyStep } from '../engine/grader';
import {
  MAX_TRAIL_LENGTH,
  clearMissionTrail,
  loadMissionTrail,
  saveMissionTrail,
} from '../engine/trail';
import { createInitialVirtualState } from '../engine/virtualRouter';
import type { AssertionResult, LabRequest, TrailEntry, VirtualState } from '../types/lab';
import { decodeSharePayload } from '../utils/security';
import { GlossaryChip } from '../components/ui/Primitives';
import { FoundationLab } from '../components/lab/FoundationLab';
import { RequestWorkbench } from '../components/lab/RequestWorkbench';
import { ReadingDrawer } from '../components/lab/ReadingDrawer';

export function MissionPage() {
  const { missionSlug } = useParams<{ missionSlug: string }>();
  const [searchParams] = useSearchParams();
  const { isItemCompleted, markItemCompleted, showToast } = useLab();

  const item = getItemBySlug(missionSlug ?? '') ?? TRACK_REST_API_ITEMS[0];
  const currentIdx = TRACK_REST_API_ITEMS.findIndex((x) => x.itemCode === item.itemCode);
  const nextItem = TRACK_REST_API_ITEMS[currentIdx + 1];

  const [request, setRequest] = useState<LabRequest>(() => {
    const sharedEncoded = searchParams.get('payload');
    const sharedReq = sharedEncoded ? decodeSharePayload(sharedEncoded) : null;
    return sharedReq ?? item.initialRequest;
  });
  const [virtualState, setVirtualState] = useState<VirtualState>(() => {
    const saved = item.type === 'mission' ? loadMissionTrail(item.itemCode) : null;
    return saved ? saved.virtualState : createInitialVirtualState();
  });
  const [trail, setTrail] = useState<TrailEntry[]>(() => {
    const saved = item.type === 'mission' ? loadMissionTrail(item.itemCode) : null;
    return saved ? saved.trail : [];
  });
  const [assertionResults, setAssertionResults] = useState<AssertionResult[]>(() => {
    const saved = item.type === 'mission' ? loadMissionTrail(item.itemCode) : null;
    return saved ? saved.results : [];
  });
  const [workbenchResetCount, setWorkbenchResetCount] = useState(0);
  const [revealedHints, setRevealedHints] = useState(0);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [usedQuickFill, setUsedQuickFill] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'instruction' | 'editor' | 'result'>('instruction');
  const [hasNewResponseDot, setHasNewResponseDot] = useState(false);

  // Sync document title and apply shared ?payload= if present
  useEffect(() => {
    document.title = `${item.title} – Massbim Dev Lab`;
    const sharedEncoded = searchParams.get('payload');
    if (sharedEncoded) {
      const sharedReq = decodeSharePayload(sharedEncoded);
      if (sharedReq) {
        setRequest(sharedReq);
      }
    }
  }, [item.title, searchParams]);

  const completed = isItemCompleted(item.itemCode);

  const keyStepInfo = useMemo(
    () => (item.helpTier === 'quick-fill' ? nextKeyStep(item, trail) : null),
    [item, trail]
  );

  const handleExecuted = (entry: TrailEntry) => {
    if (item.type !== 'mission') return;
    const nextTrail = [...trail, entry].slice(-MAX_TRAIL_LENGTH);
    const results = gradeMission(item, nextTrail, assertionResults);

    setTrail(nextTrail);
    setAssertionResults(results);
    setVirtualState(entry.stateAfter);

    saveMissionTrail(item.itemCode, {
      trail: nextTrail,
      results,
      virtualState: entry.stateAfter,
    });

    const allPass = results.length > 0 && results.every((r) => r.pass);
    if (allPass) {
      const award = markItemCompleted(item.itemCode, item.xp, {
        isFirstTry: failedAttempts === 0,
        usedQuickFill,
      });
      const badgeSuffix =
        award.newlyUnlockedBadgeIds.length > 0
          ? ` · Lencana terbuka: ${award.newlyUnlockedBadgeIds
              .map((id) => getBadgeById(id)?.title ?? id)
              .join(', ')}`
          : '';
      if (award.upgradedFromQuickFill && award.addedXp > 0) {
        showToast(
          `Misi diulang tanpa Isi Contoh! +${award.addedXp} XP tambahan dicatat.${badgeSuffix}`,
          'success'
        );
      } else if (award.addedXp > 0 && award.firstTryBonus) {
        showToast(
          `Misi selesai di percobaan pertama! +${award.addedXp} XP (termasuk bonus +5 XP).${badgeSuffix}`,
          'success'
        );
      } else if (award.addedXp > 0 && award.usedQuickFill) {
        showToast(
          `Misi selesai dengan Isi Contoh (+${award.addedXp} XP — separuh XP). Kamu bisa Reset Misi lalu ulangi mandiri untuk melengkapi sisanya.${badgeSuffix}`,
          'success'
        );
      } else if (award.addedXp > 0) {
        showToast(`Misi selesai! +${award.addedXp} XP tercatat.${badgeSuffix}`, 'success');
      } else {
        showToast(`Misi selesai! Latihan ulang dicatat ke streak harianmu.${badgeSuffix}`, 'success');
      }
    } else {
      setFailedAttempts((c) => c + 1);
    }
  };

  const handleResetMission = () => {
    clearMissionTrail(item.itemCode);
    setRequest(item.initialRequest);
    setTrail([]);
    setAssertionResults([]);
    setVirtualState(createInitialVirtualState());
    setFailedAttempts(0);
    setUsedQuickFill(false);
    setHasNewResponseDot(false);
    setWorkbenchResetCount((c) => c + 1);
    showToast('Misi direset ke kondisi awal.', 'info');
  };

  const githubRepo = (import.meta.env.VITE_GITHUB_REPO as string | undefined) || 'bimofakot/dev-lab';
  const githubIssueUrl = `https://github.com/${githubRepo}/issues/new?title=${encodeURIComponent(
    `[Kendala Materi] ${item.itemCode} - ${item.title}`
  )}&body=${encodeURIComponent(
    `Item: ${item.itemCode} (${item.slug})\nURL Simulator: ${request.method} ${request.url}\n\nDeskripsi kendala:`
  )}`;

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6">
      {/* Mission Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[#263042]">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/track/rest-api"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Peta Bab</span>
          </Link>
          <div className="min-w-0">
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              Bab {item.chapterNumber}
              {getKodepolisChapter(item.chapterNumber)
                ? ` (${getKodepolisChapter(item.chapterNumber)?.regionName})`
                : ''}{' '}
              · {item.chapterTitle} · +{item.xp} XP
            </p>
            <h1 className="truncate font-display text-lg font-bold text-slate-900 sm:text-xl dark:text-slate-100">
              {item.chapterNumber}.{item.orderInChapter} {item.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-200"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#13529E] dark:text-[#22D3EE]" />
            <span>Panduan Bacaan</span>
          </button>

          {item.type === 'mission' && (
            <>
              <button
                type="button"
                onClick={() => setFocusMode((f) => !f)}
                className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-200"
              >
                {focusMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                <span>{focusMode ? 'Tampilkan Instruksi' : 'Mode Fokus'}</span>
              </button>
              <button
                type="button"
                onClick={handleResetMission}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Misi</span>
              </button>
            </>
          )}

          <a
            href={githubIssueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <span>Laporkan Kendala</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Mobile Tab Switcher (<768px) for Mission Mode */}
      {item.type === 'mission' && (
        <div className="mt-4 flex rounded-lg bg-slate-100 p-1 md:hidden dark:bg-[#131822]">
          {(
            [
              { id: 'instruction', label: '1. Instruksi' },
              { id: 'editor', label: '2. Request' },
              { id: 'result', label: '3. Hasil' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setMobileTab(t.id);
                if (t.id === 'result') setHasNewResponseDot(false);
              }}
              className={`relative flex-1 rounded-md py-2 text-xs font-medium transition-colors ${
                mobileTab === t.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1B2230] dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <span>{t.label}</span>
              {t.id === 'result' && hasNewResponseDot && (
                <span
                  aria-label="Respons baru tersedia"
                  className="ml-1.5 inline-block h-2 w-2 rounded-full bg-emerald-500"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Main Layout */}
      {item.type === 'foundation' ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#263042] dark:bg-[#131822]">
              <p className="text-xs font-medium text-[#13529E] dark:text-[#22D3EE]">
                Fondasi Visual · {item.domainTag}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {item.scenario}
              </p>
              <ul className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {item.learningObjectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#13529E] dark:bg-[#22D3EE]" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                {item.glossaryTerms.map((termId) => (
                  <GlossaryChip key={termId} termId={termId} />
                ))}
              </div>
            </div>

            {completed && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
                <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  Pelajaran Kunci
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {item.productionTakeaway}
                </p>
                {nextItem && (
                  <Link
                    to={`/track/rest-api/mission/${nextItem.slug}`}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#13529E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D6FC2] dark:bg-[#1BB3E0] dark:text-slate-950"
                  >
                    <span>Lanjut: {nextItem.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <FoundationLab
              item={item}
              completed={completed}
              onComplete={(isFirstTry) => {
                const award = markItemCompleted(item.itemCode, item.xp, {
                  isFirstTry,
                  usedQuickFill: false,
                });
                const badgeSuffix =
                  award.newlyUnlockedBadgeIds.length > 0
                    ? ` · Lencana terbuka: ${award.newlyUnlockedBadgeIds
                        .map((id) => getBadgeById(id)?.title ?? id)
                        .join(', ')}`
                    : '';
                if (award.addedXp > 0 && award.firstTryBonus) {
                  showToast(
                    `Fondasi selesai di percobaan pertama! +${award.addedXp} XP (termasuk bonus +5 XP).${badgeSuffix}`,
                    'success'
                  );
                } else if (award.addedXp > 0) {
                  showToast(`Fondasi selesai! +${award.addedXp} XP tercatat.${badgeSuffix}`, 'success');
                } else {
                  showToast(
                    `Fondasi selesai! Latihan ulang dicatat ke streak harianmu.${badgeSuffix}`,
                    'success'
                  );
                }
              }}
            />
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Instruction & Checklist Left Pane */}
          {!focusMode && (
            <aside
              className={`space-y-4 lg:col-span-5 ${
                mobileTab === 'instruction' ? 'block' : 'hidden md:block'
              }`}
            >
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#263042] dark:bg-[#131822]">
                <p className="text-xs font-medium text-[#13529E] dark:text-[#22D3EE]">
                  Studi Kasus · {item.domainTag}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {item.scenario}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {item.glossaryTerms.map((termId) => (
                    <GlossaryChip key={termId} termId={termId} />
                  ))}
                </div>

                {/* Multi-Assertion Checklist */}
                <div className="mt-5 border-t border-slate-200 pt-4 dark:border-[#263042]">
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Kriteria Kelulusan Misi
                  </h2>
                  <ul className="mt-2.5 space-y-2">
                    {(item.checks ?? []).map((check) => {
                      const evaluated = assertionResults.find((r) => r.id === check.id);
                      const pass = evaluated?.pass ?? false;
                      const waitingFor = !pass
                        ? evaluated?.waitingFor ??
                          (check.after
                            ? (item.checks ?? []).find((c) => c.id === check.after)?.label ?? check.after
                            : undefined)
                        : undefined;
                      return (
                        <li key={check.id} className="flex items-start gap-2 text-xs">
                          {pass ? (
                            <CheckCircle2
                              aria-hidden="true"
                              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                            />
                          ) : waitingFor ? (
                            <Clock
                              aria-hidden="true"
                              className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                            />
                          ) : (
                            <Circle
                              aria-hidden="true"
                              className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <span
                              className={
                                pass
                                  ? 'font-medium text-emerald-800 dark:text-emerald-300'
                                  : 'text-slate-600 dark:text-slate-300'
                              }
                            >
                              {check.label}
                            </span>
                            {waitingFor && (
                              <p className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-300">
                                Kerjakan dulu: {waitingFor}
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Tiered Help Guardrail */}
                <div className="mt-5 border-t border-slate-200 pt-4 dark:border-[#263042]">
                  {item.helpTier === 'quick-fill' && keyStepInfo && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Bantuan Bab {item.chapterNumber} (Pemula):
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setUsedQuickFill(true);
                            setRequest(keyStepInfo.step);
                            showToast(
                              keyStepInfo.totalSteps > 1
                                ? `Contoh langkah ${keyStepInfo.stepNumber} dari ${keyStepInfo.totalSteps} diisi ke Request Builder (mode separuh XP).`
                                : 'Contoh konfigurasi diisi ke Request Builder (mode separuh XP).',
                              'info'
                            );
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#13529E] hover:bg-blue-50 dark:border-[#263042] dark:text-[#22D3EE] dark:hover:bg-[#1B2230]"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>
                            {keyStepInfo.totalSteps > 1
                              ? `Isi Contoh (langkah ${keyStepInfo.stepNumber} dari ${keyStepInfo.totalSteps})`
                              : 'Isi Contoh (Quick-Fill)'}
                          </span>
                        </button>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {usedQuickFill
                          ? `Mode Isi Contoh aktif: misi ini bernilai setengah XP (+${Math.floor(item.xp / 2)} XP). Tekan Reset Misi bila kamu ingin mencoba mandiri untuk XP penuh.`
                          : `Memakai Isi Contoh memberi separuh XP (+${Math.floor(item.xp / 2)} XP); kamu bisa mengulang mandiri satu kali nanti untuk melengkapi sisa +${item.xp - Math.floor(item.xp / 2)} XP.`}
                      </p>
                    </div>
                  )}

                  {item.helpTier === 'socratic' && item.hints && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          3-Level Socratic Hints ({revealedHints}/3)
                        </span>
                        {revealedHints < 3 && (
                          <button
                            type="button"
                            onClick={() => setRevealedHints((h) => Math.min(3, h + 1))}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#13529E] hover:bg-blue-50 dark:border-[#263042] dark:text-[#22D3EE]"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                            <span>Buka Petunjuk {revealedHints + 1}</span>
                          </button>
                        )}
                      </div>
                      {item.hints.slice(0, revealedHints).map((hint, idx) => (
                        <p
                          key={hint}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-700 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-300"
                        >
                          <strong>Level {idx + 1}:</strong> {hint}
                        </p>
                      ))}
                    </div>
                  )}

                  {item.helpTier === 'openapi' && item.openApiSpec && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Kontrak Mini OpenAPI ({item.openApiSpec.method} {item.openApiSpec.path})
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {item.openApiSpec.summary}
                      </p>
                      {item.openApiSpec.requiredHeaders && (
                        <div className="rounded bg-slate-50 p-2 font-mono text-[11px] text-slate-700 dark:bg-[#0B0E14] dark:text-slate-300">
                          <p className="font-sans font-semibold text-slate-500">Headers Wajib:</p>
                          {item.openApiSpec.requiredHeaders.map((h) => (
                            <div key={h}>{h}</div>
                          ))}
                        </div>
                      )}
                      {item.openApiSpec.requestBodyFields && (
                        <div className="rounded bg-slate-50 p-2 text-[11px] dark:bg-[#0B0E14]">
                          <p className="font-semibold text-slate-500">Schema Payload:</p>
                          {item.openApiSpec.requestBodyFields.map((f) => (
                            <div key={f.name} className="mt-1 font-mono text-slate-700 dark:text-slate-300">
                              <span className="font-semibold">{f.name}</span> ({f.type}) · contoh: {f.example}
                            </div>
                          ))}
                        </div>
                      )}
                      {failedAttempts >= 2 && (
                        <p className="rounded border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
                          Petunjuk Darurat: Periksa tab Headers dan pastikan seluruh field wajib pada kontrak OpenAPI di atas sudah sesuai tipe datanya.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Production Takeaway & Next Mission */}
              {completed && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
                  <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    Production Takeaway
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {item.productionTakeaway}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {nextItem ? (
                      <Link
                        to={`/track/rest-api/mission/${nextItem.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#13529E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D6FC2] dark:bg-[#1BB3E0] dark:text-slate-950"
                      >
                        <span>Misi Berikutnya: {nextItem.title}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <Link
                        to="/track/rest-api"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <span>Selesai! Kembali ke Peta Track 1</span>
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </aside>
          )}

          {/* Right Workbench Pane */}
          <div
            className={`${focusMode ? 'lg:col-span-12' : 'lg:col-span-7'} ${
              mobileTab === 'instruction' ? 'hidden md:block' : 'block'
            }`}
          >
            <RequestWorkbench
              key={workbenchResetCount}
              request={request}
              onChangeRequest={setRequest}
              onExecuted={handleExecuted}
              assertionResults={assertionResults}
              virtualState={virtualState}
              onVirtualStateChange={setVirtualState}
              onNewResponseDot={() => {
                if (mobileTab !== 'result') setHasNewResponseDot(true);
              }}
            />
          </div>
        </div>
      )}

      <ReadingDrawer
        blogSlug={item.relatedBlogSlug}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
