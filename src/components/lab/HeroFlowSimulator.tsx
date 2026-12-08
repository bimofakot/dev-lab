import React, { useState } from 'react';
import { ArrowRight, Play, RotateCw } from 'lucide-react';
import { HttpMethodBadge, StatusCodePill } from '../ui/Primitives';
import type { HttpMethod } from '../../types/lab';

type SimScenario = '200' | '401' | '422' | '429';

const SCENARIO_PRESETS: Record<
  SimScenario,
  {
    label: string;
    method: HttpMethod;
    path: string;
    status: number;
    statusText: string;
    latency: number;
    stages: string[];
    summary: string;
    responseJson: string;
  }
> = {
  '200': {
    label: '200 Sukses',
    method: 'GET',
    path: '/v1/products?city=bandung',
    status: 200,
    statusText: 'OK',
    latency: 34,
    stages: ['Browser', 'DNS', 'TLS 1.3', 'API Gateway', 'Database'],
    summary: 'Kueri produk Bandung diproses normal dan mengembalikan JSON.',
    responseJson: '{\n  "object": "list",\n  "data": [{ "id": "prod_01", "name": "Kopi Gayo", "price": 78000 }]\n}',
  },
  '401': {
    label: '401 Auth',
    method: 'GET',
    path: '/v1/orders',
    status: 401,
    statusText: 'Unauthorized',
    latency: 18,
    stages: ['Browser', 'DNS', 'TLS 1.3', 'Auth Middleware'],
    summary: 'Permintaan ditolak di middleware karena Bearer Token hilang.',
    responseJson: '{\n  "title": "Autentikasi Diperlukan",\n  "status": 401,\n  "code": "UNAUTHORIZED"\n}',
  },
  '422': {
    label: '422 Validasi',
    method: 'POST',
    path: '/v1/appointments',
    status: 422,
    statusText: 'Unprocessable Entity',
    latency: 26,
    stages: ['Browser', 'DNS', 'TLS 1.3', 'Zod Validator'],
    summary: 'JSON valid, tetapi tanggal tidak berformat ISO 8601 (+07:00).',
    responseJson: '{\n  "title": "Validasi Gagal",\n  "status": 422,\n  "errors": [{ "field": "scheduled_at", "code": "INVALID_ISO_8601" }]\n}',
  },
  '429': {
    label: '429 Limit',
    method: 'GET',
    path: '/v1/payments',
    status: 429,
    statusText: 'Too Many Requests',
    latency: 12,
    stages: ['Browser', 'DNS', 'TLS 1.3', 'Rate Limiter'],
    summary: 'Kuota permintaan terlampaui; server mengirim Retry-After: 15.',
    responseJson: '{\n  "title": "Terlalu Banyak Permintaan",\n  "status": 429,\n  "retry_after_seconds": 15\n}',
  },
};

export function HeroFlowSimulator() {
  const [scenario, setScenario] = useState<SimScenario>('200');
  const [activeHop, setActiveHop] = useState<number>(-1);
  const [isAnimating, setIsAnimating] = useState(false);

  const current = SCENARIO_PRESETS[scenario];

  const runSimulation = (targetScenario: SimScenario = scenario) => {
    const preset = SCENARIO_PRESETS[targetScenario];
    setIsAnimating(true);
    setActiveHop(0);

    preset.stages.forEach((_, idx) => {
      window.setTimeout(() => {
        setActiveHop(idx);
        if (idx === preset.stages.length - 1) {
          window.setTimeout(() => setIsAnimating(false), 260);
        }
      }, idx * 140);
    });
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-[#263042] dark:bg-[#131822]">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-[#263042]">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Simulator Aliran Paket HTTP
            </p>
            <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Sentuh Skenario untuk Melihat Jalur Request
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
          {(Object.keys(SCENARIO_PRESETS) as SimScenario[]).map((key) => {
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
                {SCENARIO_PRESETS[key].label}
              </button>
            );
          })}
        </div>

        {/* Circuit Node Pipeline */}
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-[#263042] dark:bg-[#0B0E14]">
          <div className="flex min-w-[420px] items-center justify-between gap-1">
            {current.stages.map((stage, idx) => {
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
                  {idx < current.stages.length - 1 && (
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

        {/* Request & Response Preview */}
        <div className="mt-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-[#263042] dark:bg-[#0B0E14]">
            <div className="flex min-w-0 items-center gap-2">
              <HttpMethodBadge method={current.method} />
              <span className="truncate font-mono text-xs text-slate-800 dark:text-slate-200">
                {current.path}
              </span>
            </div>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#263042] dark:bg-[#0B0E14]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusCodePill status={current.status} statusText={current.statusText} />
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {current.latency} ms · application/json
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{current.summary}</p>
            <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-200">
              {current.responseJson}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
