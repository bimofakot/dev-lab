import React, { useState } from 'react';
import { CheckCircle2, Play, RotateCcw } from 'lucide-react';
import type { CurriculumItem } from '../../types/lab';
import { sanitizeJsonPayload } from '../../utils/security';

export function FoundationLab({
  item,
  completed,
  onComplete,
}: {
  item: CurriculumItem;
  completed: boolean;
  onComplete: (isFirstTry: boolean) => void;
}) {
  const [hasMistake, setHasMistake] = useState(false);

  // Flow drill state
  const [flowStep, setFlowStep] = useState(0);
  const [flowQuiz, setFlowQuiz] = useState<number | null>(null);

  // Naming drill state
  const [namingAnswers, setNamingAnswers] = useState<Record<string, string>>({});

  // URL PII drill state
  const [piiSelected, setPiiSelected] = useState<Record<string, 'query' | 'header-body'>>({});

  // Headers vs Body drill state
  const [envelopeSort, setEnvelopeSort] = useState<Record<string, 'header' | 'body'>>({});

  // JSON + ISO 8601 drill state
  const BROKEN_JSON_INITIAL = `{\n  "patient_name": "Budi Santoso",\n  "clinic": 'Poli Umum',\n  "scheduled_at": "08-12-2026",\n}`;
  const [jsonInput, setJsonInput] = useState(BROKEN_JSON_INITIAL);
  const [jsonFeedback, setJsonFeedback] = useState<string | null>(null);

  // Status & RFC 9457 drill state
  const [statusMatches, setStatusMatches] = useState<Record<string, string>>({});

  const kind = item.foundationKind ?? 'flow';

  if (kind === 'flow') {
    const steps = [
      { title: '1. Client (Aplikasi Kasir)', detail: 'Menyiapkan GET /v1/products untuk menampilkan menu kopi.' },
      { title: '2. DNS Resolver', detail: 'Menerjemahkan domain api.tokoku.id menjadi alamat IP server.' },
      { title: '3. Saluran HTTPS / TLS', detail: 'Mengenkripsi jalur agar header Authorization & JSON aman di Wi-Fi publik.' },
      { title: '4. API Server & Database', detail: 'Memvalidasi request, mengambil baris produk, lalu membalas 200 OK JSON.' },
    ];
    return (
      <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-[#263042] dark:bg-[#131822]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Latihan Visual: Alur Client → DNS → TLS → Server
          </h2>
          <button
            type="button"
            onClick={() => setFlowStep((s) => (s + 1) % steps.length)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#13529E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D6FC2] dark:bg-[#1BB3E0] dark:text-slate-950"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Langkah Berikutnya ({flowStep + 1}/{steps.length})</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((st, idx) => (
            <div
              key={st.title}
              className={`rounded-lg border p-3.5 transition-colors ${
                idx <= flowStep
                  ? 'border-[#13529E] bg-blue-50/50 dark:border-[#22D3EE] dark:bg-[#1B2230]'
                  : 'border-slate-200 bg-slate-50 dark:border-[#263042] dark:bg-[#0B0E14]'
              }`}
            >
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{st.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{st.detail}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 pt-5 dark:border-[#263042]">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            Cek Pemahaman: Bagian mana yang menerjemahkan nama domain api.tokoku.id menjadi alamat IP?
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {['JSON Parser', 'DNS Resolver', 'SQL Database'].map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setFlowQuiz(idx);
                  if (idx === 1) {
                    onComplete(!hasMistake);
                  } else {
                    setHasMistake(true);
                  }
                }}
                className={`rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                  flowQuiz === idx
                    ? idx === 1
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-200'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'naming') {
    const questions = [
      { id: 'n1', bad: '/api/ambilDaftarProduk', options: ['GET /v1/products', 'POST /v1/getProducts'], answer: 'GET /v1/products' },
      { id: 'n2', bad: '/api/buatPesananBaru', options: ['GET /v1/createOrder', 'POST /v1/orders'], answer: 'POST /v1/orders' },
      { id: 'n3', bad: '/api/hapusResi?id=88', options: ['DELETE /v1/shipments/88', 'POST /v1/deleteShipment/88'], answer: 'DELETE /v1/shipments/88' },
    ];
    const allCorrect = questions.every((q) => namingAnswers[q.id] === q.answer);

    return (
      <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-[#263042] dark:bg-[#131822]">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Micro-Drill: Ubah Endpoint Kata Kerja Menjadi RESTful
        </h2>
        <div className="space-y-4">
          {questions.map((q) => (
            <div key={q.id} className="rounded-lg border border-slate-200 p-4 dark:border-[#263042]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Endpoint lama (anti-pattern): <code className="font-mono text-rose-600 dark:text-rose-400">{q.bad}</code>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {q.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (opt !== q.answer) {
                        setHasMistake(true);
                      }
                      const next = { ...namingAnswers, [q.id]: opt };
                      setNamingAnswers(next);
                      if (questions.every((item) => next[item.id] === item.answer)) {
                        onComplete(!hasMistake);
                      }
                    }}
                    className={`rounded-md border px-3 py-1.5 font-mono text-xs transition-colors ${
                      namingAnswers[q.id] === opt
                        ? opt === q.answer
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-200'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {allCorrect && (
          <p className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>Sempurna! Semua endpoint sudah berbentuk kata benda jamak + HTTP Method standar.</span>
          </p>
        )}
      </div>
    );
  }

  if (kind === 'url-pii') {
    const items = [
      { id: 'u1', label: 'Filter kota (?city=bandung)', answer: 'query' as const },
      { id: 'u2', label: 'Nomor Induk Kependudukan (NIK)', answer: 'header-body' as const },
      { id: 'u3', label: 'Bearer Access Token', answer: 'header-body' as const },
      { id: 'u4', label: 'Urutan harga (?sort=-price)', answer: 'query' as const },
    ];
    const allCorrect = items.every((it) => piiSelected[it.id] === it.answer);
    return (
      <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-[#263042] dark:bg-[#131822]">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Anatomi URL &amp; Sensor PII
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-[#263042] dark:bg-[#0B0E14]">
            <span className="text-emerald-700 dark:text-emerald-400">https://</span>
            <span className="text-slate-900 dark:text-slate-100">api.tokoku.id</span>
            <span className="text-[#13529E] dark:text-[#22D3EE]">/v1</span>
            <span className="text-slate-700 dark:text-slate-300">/products</span>
            <span className="text-violet-700 dark:text-violet-400">/prod_01</span>
            <span className="text-amber-700 dark:text-amber-300">?fields=id,name</span>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Tentukan lokasi yang aman untuk masing-masing data berikut:
          </p>
          {items.map((it) => (
            <div key={it.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 dark:border-[#263042]">
              <span className="text-xs font-medium text-slate-800 dark:text-slate-200">{it.label}</span>
              <div className="flex gap-2">
                {(
                  [
                    { val: 'query', label: 'Boleh di Query URL' },
                    { val: 'header-body', label: 'Wajib Header / Body' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => {
                      if (opt.val !== it.answer) {
                        setHasMistake(true);
                      }
                      const next = { ...piiSelected, [it.id]: opt.val };
                      setPiiSelected(next);
                      if (items.every((x) => next[x.id] === x.answer)) onComplete(!hasMistake);
                    }}
                    className={`rounded border px-2.5 py-1 text-xs font-medium ${
                      piiSelected[it.id] === opt.val
                        ? opt.val === it.answer
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                        : 'border-slate-200 text-slate-600 dark:border-[#263042] dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {allCorrect && (
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Benar semua! Data sensitif (PII &amp; token) tidak boleh ditempatkan di Query URL.
          </p>
        )}
      </div>
    );
  }

  if (kind === 'headers-body') {
    const items = [
      { id: 'hb1', text: 'Authorization: Bearer ms_tok_123', answer: 'header' as const },
      { id: 'hb2', text: '{"courier": "JNE", "weight_gram": 1200}', answer: 'body' as const },
      { id: 'hb3', text: 'Content-Type: application/json', answer: 'header' as const },
      { id: 'hb4', text: 'X-Request-ID: req_8892abc', answer: 'header' as const },
    ];
    const allCorrect = items.every((i) => envelopeSort[i.id] === i.answer);
    return (
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-[#263042] dark:bg-[#131822]">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Micro-Drill: Kelompokkan Amplop (Header) vs Surat (Body)
        </h2>
        <div className="space-y-3">
          {items.map((it) => (
            <div key={it.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 dark:border-[#263042]">
              <code className="font-mono text-xs text-slate-800 dark:text-slate-200">{it.text}</code>
              <div className="flex gap-2">
                {(['header', 'body'] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => {
                      if (side !== it.answer) {
                        setHasMistake(true);
                      }
                      const next = { ...envelopeSort, [it.id]: side };
                      setEnvelopeSort(next);
                      if (items.every((x) => next[x.id] === x.answer)) onComplete(!hasMistake);
                    }}
                    className={`rounded border px-3 py-1 text-xs font-medium capitalize ${
                      envelopeSort[it.id] === side
                        ? side === it.answer
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                        : 'border-slate-200 text-slate-600 dark:border-[#263042] dark:text-slate-300'
                    }`}
                  >
                    {side === 'header' ? 'HTTP Header' : 'JSON Body'}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {allCorrect && (
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Tepat! Metadata keamanan &amp; format berada di Header, sedangkan payload data berada di Body.
          </p>
        )}
      </div>
    );
  }

  if (kind === 'json-iso') {
    const verifyJsonAndIso = () => {
      const check = sanitizeJsonPayload(jsonInput);
      if (!check.ok) {
        setHasMistake(true);
        setJsonFeedback(`Sintaks JSON masih salah: ${check.error} (periksa kutip ganda dan koma terakhir).`);
        return;
      }
      const obj = check.value as Record<string, unknown> | undefined;
      const dateStr = String(obj?.scheduled_at ?? '');
      const isoValid = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(dateStr);
      if (!isoValid) {
        setHasMistake(true);
        setJsonFeedback('JSON sudah valid, tetapi scheduled_at harus memakai format ISO 8601 lengkap (contoh: 2026-12-08T09:30:00+07:00).');
        return;
      }
      setJsonFeedback('Sempurna! JSON valid dan timestamp mengikuti standar ISO 8601.');
      onComplete(!hasMistake);
    };

    return (
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-[#263042] dark:bg-[#131822]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Micro-Drill: Perbaiki JSON Rusak &amp; Tanggal ISO 8601
          </h2>
          <button
            type="button"
            onClick={() => {
              setJsonInput(BROKEN_JSON_INITIAL);
              setJsonFeedback(null);
            }}
            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-[#263042] dark:text-slate-300"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Contoh</span>
          </button>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Perbaiki tiga kesalahan berikut: (1) tanda kutip tunggal pada &apos;Poli Umum&apos;, (2) koma berlebih di baris terakhir, dan (3) ubah <code className="font-mono">&quot;08-12-2026&quot;</code> menjadi ISO 8601 seperti <code className="font-mono">&quot;2026-12-08T09:30:00+07:00&quot;</code>.
        </p>
        <textarea
          rows={7}
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-[#1D6FC2] focus:outline-none dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-100"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={verifyJsonAndIso}
            className="rounded-lg bg-[#13529E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D6FC2] dark:bg-[#1BB3E0] dark:text-slate-950"
          >
            Periksa JSON &amp; ISO 8601
          </button>
          {completed && (
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Sudah Lulus
            </span>
          )}
        </div>
        {jsonFeedback && (
          <p
            aria-live="polite"
            className={`rounded-lg border px-3 py-2 text-xs ${
              jsonFeedback.startsWith('Sempurna')
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300'
                : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300'
            }`}
          >
            {jsonFeedback}
          </p>
        )}
      </div>
    );
  }

  // status-rfc9457
  const cases = [
    { id: 's1', prompt: 'Sintaks JSON kurang tanda kutip penutup', options: ['400', '403', '429'], answer: '400' },
    { id: 's2', prompt: 'Kasir sudah login tetapi mengakses endpoint hapus admin', options: ['401', '403', '404'], answer: '403' },
    { id: 's3', prompt: 'JSON valid, tetapi nominal transfer bernilai -5000', options: ['404', '415', '422'], answer: '422' },
    { id: 's4', prompt: 'Aplikasi spam request melebihi kuota gateway', options: ['410', '429', '500'], answer: '429' },
  ];
  const allMatched = cases.every((c) => statusMatches[c.id] === c.answer);

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-[#263042] dark:bg-[#131822]">
      <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
        Micro-Drill: Petakan Insiden ke Status Code &amp; RFC 9457
      </h2>
      <div className="space-y-3">
        {cases.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 dark:border-[#263042]">
            <span className="text-xs font-medium text-slate-800 dark:text-slate-200">{c.prompt}</span>
            <div className="flex gap-1.5">
              {c.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (opt !== c.answer) {
                      setHasMistake(true);
                    }
                    const next = { ...statusMatches, [c.id]: opt };
                    setStatusMatches(next);
                    if (cases.every((x) => next[x.id] === x.answer)) onComplete(!hasMistake);
                  }}
                  className={`rounded border px-3 py-1 font-mono text-xs font-semibold ${
                    statusMatches[c.id] === opt
                      ? opt === c.answer
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                      : 'border-slate-200 text-slate-700 dark:border-[#263042] dark:text-slate-200'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {allMatched && (
        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          Mantap! Anda siap masuk ke Bab 2 untuk mengirim request nyata di Request Workbench.
        </p>
      )}
    </div>
  );
}
