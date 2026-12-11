import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, RotateCcw, Terminal } from 'lucide-react';
import { useLab } from '../../context/LabContext';
import { CHAPTER_SUMMARIES, getItemsByChapter } from '../../data/curriculum';
import { getKodepolisChapter } from '../../data/kodepolis';
import { PingMascot } from '../ui/PingMascot';

const QUIZ_QUESTIONS = [
  {
    id: 'pq-1',
    question:
      'Di REST API, URL sebaiknya berbentuk kata benda jamak. Manakah endpoint yang paling sesuai standar industri?',
    options: [
      '/api/ambilSemuaProduk',
      'GET /v1/products',
      'POST /v1/getProducts?action=list',
    ],
    correctIndex: 1,
  },
  {
    id: 'pq-2',
    question:
      'Klien mengirim JSON dengan sintaks valid, tetapi format tanggal tidak memakai ISO 8601. Status HTTP apa yang paling tepat?',
    options: [
      '400 Bad Request',
      '422 Unprocessable Entity',
      '500 Internal Server Error',
    ],
    correctIndex: 1,
  },
  {
    id: 'pq-3',
    question:
      'Kasir sudah login dengan Bearer Token sah, lalu mencoba mengakses log admin dan ditolak. Status mana yang sesuai?',
    options: ['401 Unauthorized', '403 Forbidden', '404 Not Found'],
    correctIndex: 1,
  },
  {
    id: 'pq-4',
    question:
      'Mengapa browser mengirim request OPTIONS terlebih dahulu sebelum POST lintas domain?',
    options: [
      'Untuk mengompresi payload JSON menjadi lebih kecil',
      'Pemeriksaan CORS Preflight guna memastikan domain asal diizinkan server',
      'Karena POST wajib didahului login berantai',
    ],
    correctIndex: 1,
  },
  {
    id: 'pq-5',
    question:
      'Header apa yang dipakai pada pembayaran QRIS agar retry jaringan tidak memotong saldo dua kali?',
    options: ['If-None-Match', 'Retry-After', 'Idempotency-Key'],
    correctIndex: 2,
  },
];

type FlowStep = 'choose' | 'quiz' | 'intro';

export function PlacementQuiz() {
  const { store, onboarding, savePlacement, saveOnboardingExperience, completeOnboardingIntro } =
    useLab();

  const deriveInitialStep = (): FlowStep => {
    if (store.placementResult || onboarding.experience === 'beginner') {
      return 'intro';
    }
    if (onboarding.experience === 'experienced') {
      return 'quiz';
    }
    return 'choose';
  };

  const [step, setStep] = useState<FlowStep>(deriveInitialStep);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    if (store.placementResult && step === 'quiz') {
      setStep('intro');
    }
  }, [store.placementResult, step]);

  const allAnswered = QUIZ_QUESTIONS.every((q) => typeof answers[q.id] === 'number');

  const handleChooseBeginner = () => {
    saveOnboardingExperience('beginner');
    completeOnboardingIntro();
    setStep('intro');
  };

  const handleChooseExperienced = () => {
    saveOnboardingExperience('experienced');
    setStep('quiz');
  };

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) return;
    const score = QUIZ_QUESTIONS.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const recommendedChapter = score >= 4 ? 5 : score >= 2 ? 3 : 1;
    savePlacement(score, QUIZ_QUESTIONS.length, recommendedChapter);
    completeOnboardingIntro();
    setStep('intro');
  };

  const isBeginnerPath = onboarding.experience === 'beginner' && step === 'intro';
  const result = store.placementResult;
  const targetChapter = isBeginnerPath ? 1 : result?.recommendedChapter ?? 1;
  const targetChapterInfo =
    CHAPTER_SUMMARIES.find((c) => c.chapterNumber === targetChapter) ?? CHAPTER_SUMMARIES[0];
  const targetKodepolis = getKodepolisChapter(targetChapter);
  const firstMissionOfTarget = getItemsByChapter(targetChapter)[0];

  return (
    <section
      id="placement-quiz"
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#263042] dark:bg-[#131822]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#13529E] dark:text-[#22D3EE]">
            Alur Mulai Tanpa Login · Tidak Mengunci Misi
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Mulai Perjalananmu di Kodepolis
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Pilih pengalamanmu terlebih dahulu. Kalau baru mulai dari nol, kamu bisa langsung masuk Bab 1 tanpa kuis penempatan. Seluruh 8 Bab tetap terbuka bebas kapan saja.
          </p>
        </div>

        {step !== 'choose' && (
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setStep('choose');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-[#263042] dark:text-slate-300 dark:hover:bg-[#1B2230]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ubah Jalur / Ulangi</span>
          </button>
        )}
      </div>

      {/* Step 1: Experience Choice */}
      {step === 'choose' && (
        <div className="mt-5 space-y-5">
          <PingMascot
            size="sm"
            showTagline={false}
            message="Biar pas dengan ritmemu, kasih tahu dulu pengalamanmu dengan REST API ya."
          />

          <div className="grid gap-4 md:grid-cols-2">
            <button
              type="button"
              onClick={handleChooseBeginner}
              className="group flex flex-col items-start justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 text-left transition-colors hover:border-[#13529E] hover:bg-white dark:border-[#263042] dark:bg-[#0B0E14] dark:hover:border-[#22D3EE] dark:hover:bg-[#1B2230]"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#13529E] dark:text-[#22D3EE]">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tanpa Kuis Penempatan</span>
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Baru mulai dari nol
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Belum pernah mengirim request REST API, membaca Header/JSON, atau membedakan status HTTP. Langsung lihat pengenalan singkat dan mulai di Gerbang Kodepolis (Bab 1).
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#13529E] group-hover:underline dark:text-[#22D3EE]">
                <span>Pilih &amp; Lihat Pengenalan</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={handleChooseExperienced}
              className="group flex flex-col items-start justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 text-left transition-colors hover:border-[#13529E] hover:bg-white dark:border-[#263042] dark:bg-[#0B0E14] dark:hover:border-[#22D3EE] dark:hover:bg-[#1B2230]"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#13529E] dark:text-[#22D3EE]">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>5 Soal Singkat</span>
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Sudah pernah pakai API
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Sudah kenal GET/POST, JSON, atau status code dan ingin cek apakah kamu cocok langsung masuk Bab 3 atau Bab 5.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#13529E] group-hover:underline dark:text-[#22D3EE]">
                <span>Lanjut ke 5 Soal Penempatan</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Conditional 5-Question Quiz (Only for experienced learners) */}
      {step === 'quiz' && (
        <form onSubmit={handleSubmitQuiz} className="mt-6 space-y-5">
          {QUIZ_QUESTIONS.map((q, qIdx) => (
            <fieldset key={q.id} className="space-y-2">
              <legend className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {qIdx + 1}. {q.question}
              </legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {q.options.map((opt, optIdx) => {
                  const selected = answers[q.id] === optIdx;
                  return (
                    <label
                      key={opt}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs transition-colors ${
                        selected
                          ? 'border-[#13529E] bg-blue-50/70 text-slate-900 dark:border-[#22D3EE] dark:bg-[#1B2230] dark:text-slate-100'
                          : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:border-slate-300 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={selected}
                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className="mt-0.5 accent-[#13529E] dark:accent-[#22D3EE]"
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Terjawab {Object.keys(answers).length}/{QUIZ_QUESTIONS.length} soal
            </span>
            <button
              type="submit"
              disabled={!allAnswered}
              className="rounded-lg bg-[#13529E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D6FC2] disabled:opacity-40 dark:bg-[#1BB3E0] dark:text-slate-950"
            >
              Lihat Rekomendasi Bab
            </button>
          </div>
        </form>
      )}

      {/* Step 3: Short Kodepolis Intro + Start CTA */}
      {step === 'intro' && firstMissionOfTarget && (
        <div className="mt-5 space-y-4">
          {result && !isBeginnerPath && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  Skor kamu: {result.score}/{result.total} · Rekomendasi Mulai: Bab {targetChapter}
                  {targetKodepolis ? ` (${targetKodepolis.regionName})` : ''}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                {targetChapterInfo.title} — {targetChapterInfo.subtitle}
              </p>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 dark:border-[#263042] dark:bg-[#0B0E14]">
            <PingMascot
              size="sm"
              message={
                isBeginnerPath
                  ? 'Pas sekali! Kita mulai pelan dari Gerbang Kodepolis (Bab 1) lewat 6 fondasi visual sebelum menembak API.'
                  : `Rute siap! Ping rekomendasikan mulai di Bab ${targetChapter}${targetKodepolis ? ` (${targetKodepolis.regionName})` : ''}, atau pilih bab mana saja di peta.`
              }
            />

            <ol className="mt-4 grid gap-3 border-t border-slate-200 pt-4 text-xs sm:grid-cols-3 dark:border-[#263042]">
              <li className="space-y-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  1. Baca Skenario Singkat
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  Setiap langkah mengangkat kasus nyata Indonesia (POS UMKM, QRIS, logistik) dengan istilah industri Inggris.
                </p>
              </li>
              <li className="space-y-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  2. Praktik Langsung di Browser
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  Ubah Method, URL, Header, atau Body lalu cek asersi otomatis dari Virtual Router lokal tanpa perlu login.
                </p>
              </li>
              <li className="space-y-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  3. Kumpulkan XP &amp; Lencana
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  Atur target harian opsional, jaga streak harianmu, dan simpan cadangan progres JSON kapan saja.
                </p>
              </li>
            </ol>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to={`/track/rest-api/mission/${firstMissionOfTarget.slug}`}
                className="inline-flex items-center gap-2 rounded-lg bg-[#13529E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D6FC2] whitespace-nowrap shrink-0 dark:bg-[#1BB3E0] dark:text-slate-950"
              >
                <span>
                  Mulai Bab {targetChapter}: {targetKodepolis?.regionName ?? targetChapterInfo.title}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/track/rest-api"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-200 dark:hover:bg-[#1B2230]"
              >
                <span>Lihat Peta 8 Kawasan</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
