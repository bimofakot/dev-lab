import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { useLab } from '../../context/LabContext';
import { CHAPTER_SUMMARIES, getItemsByChapter } from '../../data/curriculum';

const QUIZ_QUESTIONS = [
  {
    id: 'pq-1',
    question: 'Di REST API, URL sebaiknya berbentuk kata benda jamak. Manakah endpoint yang paling sesuai standar industri?',
    options: [
      '/api/ambilSemuaProduk',
      'GET /v1/products',
      'POST /v1/getProducts?action=list',
    ],
    correctIndex: 1,
  },
  {
    id: 'pq-2',
    question: 'Klien mengirim JSON dengan sintaks valid, tetapi format tanggal tidak memakai ISO 8601. Status HTTP apa yang paling tepat?',
    options: [
      '400 Bad Request',
      '422 Unprocessable Entity',
      '500 Internal Server Error',
    ],
    correctIndex: 1,
  },
  {
    id: 'pq-3',
    question: 'Kasir sudah login dengan Bearer Token sah, lalu mencoba mengakses log admin dan ditolak. Status mana yang sesuai?',
    options: [
      '401 Unauthorized',
      '403 Forbidden',
      '404 Not Found',
    ],
    correctIndex: 1,
  },
  {
    id: 'pq-4',
    question: 'Mengapa browser mengirim request OPTIONS terlebih dahulu sebelum POST lintas domain?',
    options: [
      'Untuk mengompresi payload JSON menjadi lebih kecil',
      'Pemeriksaan CORS Preflight guna memastikan domain asal diizinkan server',
      'Karena POST wajib didahului login berantai',
    ],
    correctIndex: 1,
  },
  {
    id: 'pq-5',
    question: 'Header apa yang dipakai pada pembayaran QRIS agar retry jaringan tidak memotong saldo dua kali?',
    options: [
      'If-None-Match',
      'Retry-After',
      'Idempotency-Key',
    ],
    correctIndex: 2,
  },
];

export function PlacementQuiz() {
  const { store, savePlacement } = useLab();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(Boolean(store.placementResult));

  const allAnswered = QUIZ_QUESTIONS.every((q) => typeof answers[q.id] === 'number');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) return;
    const score = QUIZ_QUESTIONS.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const recommendedChapter = score >= 4 ? 5 : score >= 2 ? 3 : 1;
    savePlacement(score, QUIZ_QUESTIONS.length, recommendedChapter);
    setSubmitted(true);
  };

  const result = store.placementResult;
  const recommendedChapterInfo = result
    ? CHAPTER_SUMMARIES.find((c) => c.chapterNumber === result.recommendedChapter)
    : null;
  const firstMissionOfRecommended = result
    ? getItemsByChapter(result.recommendedChapter)[0]
    : null;

  return (
    <section
      id="placement-quiz"
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#263042] dark:bg-[#131822]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#13529E] dark:text-[#22D3EE]">
            Opsional · Rekomendasi Titik Mulai (Tanpa Mengunci Misi)
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Cek Titik Mulai Belajar (5 Soal Singkat)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Ingin tahu apakah Anda cocok mulai dari Bab 1 atau langsung mencoba bab menengah? Kuis ini hanya memberi rekomendasi—seluruh 8 Bab tetap terbuka bebas.
          </p>
        </div>
        {submitted && (
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-[#263042] dark:text-slate-300 dark:hover:bg-[#1B2230]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ulangi Kuis</span>
          </button>
        )}
      </div>

      {submitted && result && recommendedChapterInfo && firstMissionOfRecommended ? (
        <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">
                  Skor Anda: {result.score}/{result.total} · Rekomendasi Mulai: Bab {result.recommendedChapter}
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {recommendedChapterInfo.title} — {recommendedChapterInfo.subtitle}
              </p>
            </div>
            <Link
              to={`/track/rest-api/mission/${firstMissionOfRecommended.slug}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#13529E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D6FC2] whitespace-nowrap shrink-0 dark:bg-[#1BB3E0] dark:text-slate-950"
            >
              <span>Mulai Bab {result.recommendedChapter}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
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
          <div className="flex items-center justify-between gap-4 pt-2">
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
    </section>
  );
}
