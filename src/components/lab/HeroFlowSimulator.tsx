import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play, RotateCw } from 'lucide-react';
import { HttpMethodBadge, StatusCodePill } from '../ui/Primitives';
import { createInitialVirtualState, executeVirtualRequest } from '../../engine/virtualRouter';
import { DEFAULT_VARIABLES } from '../../utils/storage';
import type { LabRequest, LabResponse, VirtualState } from '../../types/lab';

type SimScenario = '200' | '401' | '422' | '429';
type DemoCity = 'bandung' | 'jakarta' | 'surabaya';

interface ScenarioMeta {
  label: string;
  stages: string[];
  fallbackSummary: string;
}

const SCENARIO_META: Record<SimScenario, ScenarioMeta> = {
  '200': {
    label: '200 Sukses',
    stages: ['Browser', 'DNS', 'TLS 1.3', 'API Gateway', 'Database'],
    fallbackSummary: 'Kueri katalog diproses Virtual Router lokal dan mengembalikan daftar produk JSON.',
  },
  '401': {
    label: '401 Auth',
    stages: ['Browser', 'DNS', 'TLS 1.3', 'Auth Middleware'],
    fallbackSummary: 'Tanpa header Bearer Token, permintaan ditahan oleh middleware autentikasi.',
  },
  '422': {
    label: '422 Validasi',
    stages: ['Browser', 'DNS', 'TLS 1.3', 'Zod Validator'],
    fallbackSummary: 'Struktur JSON terbaca, namun field tanggal harus memakai standar ISO 8601 (+07:00).',
  },
  '429': {
    label: '429 Limit',
    stages: ['Browser', 'DNS', 'TLS 1.3', 'Rate Limiter'],
    fallbackSummary: 'Saat kuota burst terlampaui, limiter membalas 429 beserta header Retry-After.',
  },
};

function buildScenarioRequest(
  scenario: SimScenario,
  opts: { city: DemoCity; includeAuth: boolean; validIso: boolean }
): LabRequest {
  if (scenario === '200') {
    return {
      method: 'GET',
      url: `{{base_url}}/v1/products?city=${opts.city}`,
      headers: { Accept: 'application/json' },
      body: '',
    };
  }
  if (scenario === '401') {
    return {
      method: 'GET',
      url: '{{base_url}}/v1/orders',
      headers: opts.includeAuth
        ? { Authorization: 'Bearer ms_tok_kasir_active', Accept: 'application/json' }
        : { Accept: 'application/json' },
      body: '',
    };
  }
  if (scenario === '422') {
    return {
      method: 'POST',
      url: '{{base_url}}/v1/appointments',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        {
          patient_name: 'Raka Pratama',
          clinic: 'Poli Umum',
          scheduled_at: opts.validIso ? '2026-12-12T09:00:00+07:00' : '12-12-2026',
        },
        null,
        2
      ),
    };
  }
  return {
    method: 'GET',
    url: '{{base_url}}/v1/payments',
    headers: { Accept: 'application/json' },
    body: '',
  };
}

function executeIsolatedPreview(
  scenario: SimScenario,
  opts: { city: DemoCity; includeAuth: boolean; validIso: boolean; burstLimit: boolean }
): { request: LabRequest; response: LabResponse } {
  const freshState: VirtualState = createInitialVirtualState();
  if (scenario === '429' && opts.burstLimit) {
    freshState.rateLimitCounter = 3;
  }
  const request = buildScenarioRequest(scenario, opts);
  const { response } = executeVirtualRequest(request, DEFAULT_VARIABLES, freshState);
  return { request, response };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function HeroFlowSimulator() {
  const [scenario, setScenario] = useState<SimScenario>('200');
  const [city, setCity] = useState<DemoCity>('bandung');
  const [includeAuth, setIncludeAuth] = useState(false);
  const [validIso, setValidIso] = useState(false);
  const [burstLimit, setBurstLimit] = useState(true);

  const [execution, setExecution] = useState(() =>
    executeIsolatedPreview('200', {
      city: 'bandung',
      includeAuth: false,
      validIso: false,
      burstLimit: true,
    })
  );

  const [activeHop, setActiveHop] = useState<number>(-1);
  const [isAnimating, setIsAnimating] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const currentMeta = SCENARIO_META[scenario];

  const runSimulation = (
    targetScenario: SimScenario = scenario,
    nextOpts?: Partial<{ city: DemoCity; includeAuth: boolean; validIso: boolean; burstLimit: boolean }>
  ) => {
    clearTimers();
    const effectiveOpts = {
      city: nextOpts?.city ?? city,
      includeAuth: nextOpts?.includeAuth ?? includeAuth,
      validIso: nextOpts?.validIso ?? validIso,
      burstLimit: nextOpts?.burstLimit ?? burstLimit,
    };

    const result = executeIsolatedPreview(targetScenario, effectiveOpts);
    setExecution(result);

    const stages = SCENARIO_META[targetScenario].stages;
    if (prefersReducedMotion()) {
      setActiveHop(stages.length - 1);
      setIsAnimating(false);
      return;
    }

    setIsAnimating(true);
    setActiveHop(0);

    stages.forEach((_, idx) => {
      const id = window.setTimeout(() => {
        setActiveHop(idx);
        if (idx === stages.length - 1) {
          const doneId = window.setTimeout(() => setIsAnimating(false), 220);
          timersRef.current.push(doneId);
        }
      }, idx * 120);
      timersRef.current.push(id);
    });
  };

  const formattedBody = JSON.stringify(execution.response.body, null, 2);
  const displayUrl = execution.request.url.replace('{{base_url}}', '');
  const summaryText = execution.response.humanHint ?? currentMeta.fallbackSummary;

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-[#263042] dark:bg-[#131822]">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-[#263042]">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Coba 1 Request Nyata (Virtual Router Lokal)
            </p>
            <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Ubah Parameter &amp; Lihat Respons Asli Tanpa Login
            </p>
          </div>
          <button
            type="button"
            onClick={() => runSimulation(scenario)}
            disabled={isAnimating}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#13529E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D6FC2] disabled:opacity-60 whitespace-nowrap shrink-0 dark:bg-[#1BB3E0] dark:text-slate-950"
          >
            {isAnimating ? (
              <RotateCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isAnimating ? 'Mengirim...' : 'Kirim Simulasi'}</span>
          </button>
        </div>

        {/* Segmented scenario tabs */}
        <div
          role="tablist"
          aria-label="Pilih skenario simulasi"
          className="mt-3 grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1 sm:grid-cols-4 dark:bg-[#0B0E14]"
        >
          {(Object.keys(SCENARIO_META) as SimScenario[]).map((key) => {
            const active = scenario === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setScenario(key);
                  runSimulation(key);
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1B2230] dark:text-[#2BF0FB]'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {SCENARIO_META[key].label}
              </button>
            );
          })}
        </div>

        {/* Contextual Quick Interactive Parameter Control */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-[#F8FAFC] px-3 py-2 text-xs dark:border-[#263042] dark:bg-[#0B0E14]">
          {scenario === '200' && (
            <>
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Parameter cepat <code className="font-mono">?city=</code>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(['bandung', 'jakarta', 'surabaya'] as DemoCity[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={city === c}
                    onClick={() => {
                      setCity(c);
                      runSimulation('200', { city: c });
                    }}
                    className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
                      city === c
                        ? 'bg-[#13529E] text-white dark:bg-[#1BB3E0] dark:text-slate-950'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </>
          )}

          {scenario === '401' && (
            <>
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Header <code className="font-mono">Authorization</code>
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={!includeAuth}
                  onClick={() => {
                    setIncludeAuth(false);
                    runSimulation('401', { includeAuth: false });
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    !includeAuth
                      ? 'bg-[#13529E] text-white dark:bg-[#1BB3E0] dark:text-slate-950'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-300'
                  }`}
                >
                  Tanpa Token (401)
                </button>
                <button
                  type="button"
                  aria-pressed={includeAuth}
                  onClick={() => {
                    setIncludeAuth(true);
                    runSimulation('401', { includeAuth: true });
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    includeAuth
                      ? 'bg-[#13529E] text-white dark:bg-[#1BB3E0] dark:text-slate-950'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-300'
                  }`}
                >
                  Pakai Token Kasir (200)
                </button>
              </div>
            </>
          )}

          {scenario === '422' && (
            <>
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Field <code className="font-mono">scheduled_at</code>
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={!validIso}
                  onClick={() => {
                    setValidIso(false);
                    runSimulation('422', { validIso: false });
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    !validIso
                      ? 'bg-[#13529E] text-white dark:bg-[#1BB3E0] dark:text-slate-950'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-300'
                  }`}
                >
                  Format Salah (422)
                </button>
                <button
                  type="button"
                  aria-pressed={validIso}
                  onClick={() => {
                    setValidIso(true);
                    runSimulation('422', { validIso: true });
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    validIso
                      ? 'bg-[#13529E] text-white dark:bg-[#1BB3E0] dark:text-slate-950'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-300'
                  }`}
                >
                  ISO 8601 +07:00 (201)
                </button>
              </div>
            </>
          )}

          {scenario === '429' && (
            <>
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Simulasi Kuota
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={burstLimit}
                  onClick={() => {
                    setBurstLimit(true);
                    runSimulation('429', { burstLimit: true });
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    burstLimit
                      ? 'bg-[#13529E] text-white dark:bg-[#1BB3E0] dark:text-slate-950'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-300'
                  }`}
                >
                  Lewati Kuota (429)
                </button>
                <button
                  type="button"
                  aria-pressed={!burstLimit}
                  onClick={() => {
                    setBurstLimit(false);
                    runSimulation('429', { burstLimit: false });
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    !burstLimit
                      ? 'bg-[#13529E] text-white dark:bg-[#1BB3E0] dark:text-slate-950'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-300'
                  }`}
                >
                  Kuota Normal (200)
                </button>
              </div>
            </>
          )}
        </div>

        {/* Circuit Node Pipeline */}
        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-[#263042] dark:bg-[#0B0E14]">
          <div className="flex min-w-[420px] items-center justify-between gap-1">
            {currentMeta.stages.map((stage, idx) => {
              const reached = activeHop === -1 || activeHop >= idx;
              const currentNode = activeHop === idx;
              return (
                <React.Fragment key={stage}>
                  <div className="flex flex-col items-center gap-1.5 text-center">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[11px] font-semibold transition-transform ${
                        currentNode
                          ? 'scale-110 border-[#13529E] bg-[#13529E] text-white dark:border-[#2BF0FB] dark:bg-[#22D3EE] dark:text-slate-950'
                          : reached
                            ? 'border-[#1D6FC2] bg-white text-[#13529E] dark:border-[#1BB3E0] dark:bg-[#131822] dark:text-[#22D3EE]'
                            : 'border-slate-300 bg-white text-slate-400 dark:border-slate-700 dark:bg-[#131822]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-[11px] font-medium text-slate-700 whitespace-nowrap dark:text-slate-300">
                      {stage}
                    </span>
                  </div>
                  {idx < currentMeta.stages.length - 1 && (
                    <div
                      aria-hidden="true"
                      className={`h-0.5 flex-1 transition-colors ${
                        activeHop === -1 || activeHop > idx
                          ? 'bg-[#1D6FC2] dark:bg-[#22D3EE]'
                          : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Request & Real VirtualRouter Response Preview */}
        <div className="mt-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-[#263042] dark:bg-[#0B0E14]">
            <div className="flex min-w-0 items-center gap-2">
              <HttpMethodBadge method={execution.request.method} />
              <span className="truncate font-mono text-xs text-slate-800 dark:text-slate-200">
                {displayUrl}
              </span>
            </div>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#263042] dark:bg-[#0B0E14]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusCodePill
                status={execution.response.status}
                statusText={execution.response.statusText}
              />
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {execution.response.latencyMs} ms · {execution.response.sizeBytes} B
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{summaryText}</p>
            <pre className="mt-2 max-h-36 overflow-auto font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-200">
              {formattedBody}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
