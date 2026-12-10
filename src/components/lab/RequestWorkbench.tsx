import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  History,
  Play,
  Plus,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import type {
  AssertionResult,
  HttpMethod,
  LabRequest,
  LabResponse,
  TrailEntry,
  VirtualState,
} from '../../types/lab';
import { useLab } from '../../context/LabContext';
import { executeStep } from '../../engine/trail';
import {
  encodeSharePayload,
  extractVariableNames,
  generateCodeSnippet,
  interpolateVariables,
  sanitizeJsonPayload,
} from '../../utils/security';
import { HttpMethodBadge, StatusCodePill } from '../ui/Primitives';

interface QueryRow {
  key: string;
  value: string;
}

function parseQueryRows(url: string): QueryRow[] {
  const qIndex = url.indexOf('?');
  if (qIndex === -1) return [];
  const search = url.slice(qIndex + 1);
  if (!search) return [];
  return search.split('&').map((pair) => {
    const eq = pair.indexOf('=');
    if (eq === -1) return { key: decodeURIComponent(pair), value: '' };
    return {
      key: decodeURIComponent(pair.slice(0, eq)),
      value: decodeURIComponent(pair.slice(eq + 1)),
    };
  });
}

function buildUrlWithQuery(baseUrl: string, rows: QueryRow[]): string {
  const qIndex = baseUrl.indexOf('?');
  const pathOnly = qIndex === -1 ? baseUrl : baseUrl.slice(0, qIndex);
  const clean = rows.filter((r) => r.key.trim().length > 0);
  if (clean.length === 0) return pathOnly;
  const qs = clean
    .map((r) => `${encodeURIComponent(r.key)}=${encodeURIComponent(r.value)}`)
    .join('&');
  return `${pathOnly}?${qs}`;
}

export function RequestWorkbench({
  request,
  onChangeRequest,
  onExecuted,
  assertionResults,
  allowHistory = true,
  onNewResponseDot,
  virtualState,
  onVirtualStateChange,
}: {
  request: LabRequest;
  onChangeRequest: (next: LabRequest) => void;
  onExecuted?: (entry: TrailEntry) => void;
  assertionResults?: AssertionResult[];
  allowHistory?: boolean;
  onNewResponseDot?: () => void;
  virtualState?: VirtualState;
  onVirtualStateChange?: (next: VirtualState) => void;
}) {
  const {
    store,
    virtualState: contextVirtualState,
    setVirtualState: setContextVirtualState,
    updateVariables,
    recordHistory,
    showToast,
  } = useLab();
  const activeVirtualState = virtualState ?? contextVirtualState;
  const handleVirtualStateChange = onVirtualStateChange ?? setContextVirtualState;
  const [builderTab, setBuilderTab] = useState<'params' | 'headers' | 'body' | 'vars' | 'code'>('params');
  const [responseTab, setResponseTab] = useState<'body' | 'headers' | 'waterfall' | 'diff' | 'history'>('body');
  const [snippetLang, setSnippetLang] = useState<'curl' | 'fetch' | 'axios' | 'python'>('curl');
  const [response, setResponse] = useState<LabResponse | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const queryRows = useMemo(() => parseQueryRows(request.url), [request.url]);
  const headerRows = useMemo(() => Object.entries(request.headers), [request.headers]);
  const usedVars = useMemo(
    () =>
      Array.from(
        new Set([
          ...extractVariableNames(request.url),
          ...extractVariableNames(Object.values(request.headers).join(' ')),
          ...extractVariableNames(request.body),
        ])
      ),
    [request]
  );

  const jsonCheck = useMemo(() => {
    if (!['POST', 'PUT', 'PATCH'].includes(request.method) || !request.body.trim()) {
      return { ok: true as const, value: undefined as unknown, removedKeys: [] as string[] };
    }
    return sanitizeJsonPayload(interpolateVariables(request.body, store.variables));
  }, [request.method, request.body, store.variables]);

  const handleSend = () => {
    const result = executeStep(request, store.variables, activeVirtualState);
    handleVirtualStateChange(result.nextState);
    if (result.newVariables && Object.keys(result.newVariables).length > 0) {
      updateVariables(result.newVariables);
      const updatedVarsText = Object.keys(result.newVariables)
        .map((varName) => `{{${varName}}}`)
        .join(', ');
      showToast(
        `Variabel sesi (${updatedVarsText}) otomatis diperbarui dari respons.`,
        'success'
      );
    }
    setResponse(result.entry.response);
    onExecuted?.(result.entry);
    onNewResponseDot?.();

    if (allowHistory) {
      recordHistory({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        method: request.method,
        url: result.entry.request.url,
        status: result.entry.response.status,
        latencyMs: result.entry.response.latencyMs,
        request,
        responsePreview: JSON.stringify(result.entry.response.body ?? {}, null, 2),
      });
    }
  };

  // Ctrl + Enter / Cmd + Enter shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleSend();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleShareUrl = async () => {
    const res = encodeSharePayload(request);
    if (!res.ok) {
      showToast(res.reason, 'error');
      return;
    }
    const url = `${window.location.origin}${window.location.pathname}?payload=${res.encoded}`;
    await navigator.clipboard.writeText(url);
    showToast('Link konfigurasi Request terkompresi (<= 4 KB) disalin ke clipboard.', 'success');
  };

  const snippetText = useMemo(
    () => generateCodeSnippet(request, store.variables, snippetLang),
    [request, store.variables, snippetLang]
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Request Builder Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#263042] dark:bg-[#131822]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            aria-label="HTTP Method"
            value={request.method}
            onChange={(e) => onChangeRequest({ ...request, method: e.target.value as HttpMethod })}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-slate-900 focus:border-[#1D6FC2] focus:outline-none dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-100"
          >
            {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] as HttpMethod[]).map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <input
            type="text"
            aria-label="Endpoint URL"
            value={request.url}
            onChange={(e) => onChangeRequest({ ...request, url: e.target.value })}
            placeholder="{{base_url}}/v1/products"
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#1D6FC2] focus:outline-none dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-100"
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSend}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#13529E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D6FC2] whitespace-nowrap shrink-0 dark:bg-[#1BB3E0] dark:text-slate-950 dark:hover:bg-[#2BF0FB]"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kirim</span>
            </button>
            <button
              type="button"
              onClick={handleShareUrl}
              title="Salin Link Konfigurasi (?payload=...)"
              aria-label="Salin Link Konfigurasi"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#1B2230] dark:text-slate-300"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Variable Pills (Hoppscotch style) */}
        {usedVars.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">Variabel aktif:</span>
            {usedVars.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setBuilderTab('vars')}
                title={`Nilai saat ini: ${store.variables[v] || '(kosong)'}`}
                className="inline-flex items-center gap-1 rounded border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-medium text-[#13529E] dark:border-cyan-800 dark:bg-cyan-950/50 dark:text-[#22D3EE]"
              >
                <span>{`{{${v}}}`}</span>
                <span className="max-w-28 truncate text-slate-500 dark:text-slate-400">
                  = {store.variables[v] ? store.variables[v] : 'kosong'}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Builder Tabs */}
        <div className="mt-3 flex flex-wrap gap-1 border-b border-slate-200 pb-2 dark:border-[#263042]">
          {(
            [
              { id: 'params', label: `Params (${queryRows.length})` },
              { id: 'headers', label: `Headers (${headerRows.length})` },
              { id: 'body', label: 'Body (JSON)' },
              { id: 'vars', label: 'Variabel' },
              { id: 'code', label: 'Code Snippet' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBuilderTab(tab.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                builderTab === tab.id
                  ? 'bg-slate-900 text-white dark:bg-[#22D3EE] dark:text-slate-950'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1B2230]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Builder Tab Content */}
        <div className="mt-3">
          {builderTab === 'params' && (
            <div className="space-y-2">
              {queryRows.map((row, idx) => (
                <div key={`${idx}-${row.key}`} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={row.key}
                    onChange={(e) => {
                      const nextRows = queryRows.map((r, i) => (i === idx ? { ...r, key: e.target.value } : r));
                      onChangeRequest({ ...request, url: buildUrlWithQuery(request.url, nextRows) });
                    }}
                    placeholder="key (mis. category)"
                    className="w-1/3 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-100"
                  />
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => {
                      const nextRows = queryRows.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r));
                      onChangeRequest({ ...request, url: buildUrlWithQuery(request.url, nextRows) });
                    }}
                    placeholder="value (mis. kopi)"
                    className="flex-1 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-100"
                  />
                  <button
                    type="button"
                    aria-label="Hapus parameter"
                    onClick={() => {
                      const nextRows = queryRows.filter((_, i) => i !== idx);
                      onChangeRequest({ ...request, url: buildUrlWithQuery(request.url, nextRows) });
                    }}
                    className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-[#1B2230]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  const nextRows = [...queryRows, { key: 'param', value: '' }];
                  onChangeRequest({ ...request, url: buildUrlWithQuery(request.url, nextRows) });
                }}
                className="inline-flex items-center gap-1 rounded border border-dashed border-slate-300 px-2.5 py-1 text-xs text-slate-600 hover:border-slate-400 dark:border-[#263042] dark:text-slate-300"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Query Parameter</span>
              </button>
            </div>
          )}

          {builderTab === 'headers' && (
            <div className="space-y-2">
              {headerRows.map(([key, val], idx) => (
                <div key={`${idx}-${key}`} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={key}
                    onChange={(e) => {
                      const nextEntries = headerRows.map((entry, i) => (i === idx ? [e.target.value, entry[1]] : entry));
                      onChangeRequest({ ...request, headers: Object.fromEntries(nextEntries) });
                    }}
                    placeholder="Header Name"
                    className="w-2/5 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-100"
                  />
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => {
                      const nextEntries = headerRows.map((entry, i) => (i === idx ? [entry[0], e.target.value] : entry));
                      onChangeRequest({ ...request, headers: Object.fromEntries(nextEntries) });
                    }}
                    placeholder="Value"
                    className="flex-1 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-100"
                  />
                  <button
                    type="button"
                    aria-label="Hapus header"
                    onClick={() => {
                      const nextEntries = headerRows.filter((_, i) => i !== idx);
                      onChangeRequest({ ...request, headers: Object.fromEntries(nextEntries) });
                    }}
                    className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-[#1B2230]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChangeRequest({
                      ...request,
                      headers: { ...request.headers, 'X-Custom-Header': '' },
                    })
                  }
                  className="inline-flex items-center gap-1 rounded border border-dashed border-slate-300 px-2.5 py-1 text-xs text-slate-600 hover:border-slate-400 dark:border-[#263042] dark:text-slate-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tambah Header</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeRequest({
                      ...request,
                      headers: { ...request.headers, 'Content-Type': 'application/json' },
                    })
                  }
                  className="rounded border border-slate-200 px-2.5 py-1 font-mono text-[11px] text-slate-600 hover:bg-slate-50 dark:border-[#263042] dark:text-slate-300"
                >
                  + Content-Type: application/json
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeRequest({
                      ...request,
                      headers: { ...request.headers, Authorization: 'Bearer {{token}}' },
                    })
                  }
                  className="rounded border border-slate-200 px-2.5 py-1 font-mono text-[11px] text-slate-600 hover:bg-slate-50 dark:border-[#263042] dark:text-slate-300"
                >
                  + Bearer {`{{token}}`}
                </button>
              </div>
            </div>
          )}

          {builderTab === 'body' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  JSON Payload (Anti-Prototype Pollution aktif)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (jsonCheck.ok && jsonCheck.value !== undefined) {
                      onChangeRequest({ ...request, body: JSON.stringify(jsonCheck.value, null, 2) });
                    }
                  }}
                  className="rounded border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-[#263042] dark:text-slate-300"
                >
                  Rapikan JSON
                </button>
              </div>
              <textarea
                rows={7}
                value={request.body}
                onChange={(e) => onChangeRequest({ ...request, body: e.target.value })}
                placeholder='{"key": "value"}'
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-[#1D6FC2] focus:outline-none dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-100"
              />
              {!jsonCheck.ok && (
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  Peringatan sintaks JSON: {jsonCheck.error}
                </p>
              )}
              {jsonCheck.ok && jsonCheck.removedKeys.length > 0 && (
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  Keamanan: Kunci berbahaya ({jsonCheck.removedKeys.join(', ')}) akan dibersihkan otomatis sebelum diproses.
                </p>
              )}
            </div>
          )}

          {builderTab === 'vars' && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ubah nilai variabel sesi untuk dipakai lewat sintaks <code className="font-mono">{'{{nama_variabel}}'}</code>:
              </p>
              {Object.entries(store.variables).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2">
                  <span className="w-36 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-700 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-[#22D3EE]">
                    {`{{${k}}}`}
                  </span>
                  <input
                    type="text"
                    value={v}
                    onChange={(e) => updateVariables({ [k]: e.target.value })}
                    className="flex-1 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-100"
                  />
                </div>
              ))}
            </div>
          )}

          {builderTab === 'code' && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1">
                  {(['curl', 'fetch', 'axios', 'python'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setSnippetLang(lang)}
                      className={`rounded px-2.5 py-1 font-mono text-[11px] font-medium ${
                        snippetLang === lang
                          ? 'bg-[#13529E] text-white dark:bg-[#1BB3E0] dark:text-slate-950'
                          : 'bg-slate-100 text-slate-600 dark:bg-[#0B0E14] dark:text-slate-300'
                      }`}
                    >
                      {lang === 'curl' ? 'cURL' : lang === 'fetch' ? 'JS fetch' : lang === 'axios' ? 'Axios' : 'Python'}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(snippetText);
                    setCopiedSnippet(true);
                    window.setTimeout(() => setCopiedSnippet(false), 1500);
                  }}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-[#263042] dark:text-slate-300"
                >
                  {copiedSnippet ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedSnippet ? 'Tersalin' : 'Salin Kode'}</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-800 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-200">
                {snippetText}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Response & Diff Inspector */}
      <div
        aria-live="polite"
        className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#263042] dark:bg-[#131822]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-[#263042]">
          {response ? (
            <div className="flex flex-wrap items-center gap-3">
              <StatusCodePill status={response.status} statusText={response.statusText} />
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {response.latencyMs} ms · {response.sizeBytes} B
              </span>
              {response.replayedIdempotency && (
                <span className="text-xs font-medium text-[#13529E] dark:text-[#22D3EE]">
                  Idempotency Replayed
                </span>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tekan <strong>Kirim</strong> (atau <kbd className="font-mono">Ctrl + Enter</kbd>) untuk melihat respons Virtual Router.
            </p>
          )}

          <div className="flex flex-wrap gap-1">
            {(
              [
                { id: 'body', label: 'Body', icon: Code2 },
                { id: 'headers', label: 'Headers', icon: SlidersHorizontal },
                { id: 'waterfall', label: 'Waterfall', icon: RotateCcw },
                ...(assertionResults && assertionResults.length > 0
                  ? [{ id: 'diff' as const, label: 'Smart Diff', icon: Check }]
                  : []),
                ...(allowHistory
                  ? [{ id: 'history' as const, label: `Riwayat (${store.requestHistory.length})`, icon: History }]
                  : []),
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setResponseTab(t.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  responseTab === t.id
                    ? 'bg-slate-900 text-white dark:bg-[#22D3EE] dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1B2230]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Human-Readable Error / Insight Explainer */}
        {response?.humanHint && (
          <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-2 text-xs text-slate-800 dark:border-cyan-900 dark:bg-cyan-950/30 dark:text-slate-200">
            <strong>Penjelasan Lab:</strong> {response.humanHint}
          </div>
        )}

        <div className="mt-3">
          {responseTab === 'body' && (
            <pre className="max-h-80 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-800 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-200">
              {response
                ? response.body === null
                  ? '// 204 / 304 — Tidak ada Response Body'
                  : JSON.stringify(response.body, null, 2)
                : '// Belum ada respons'}
            </pre>
          )}

          {responseTab === 'headers' && (
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-[#263042]">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 dark:border-[#263042] dark:bg-[#0B0E14]">
                  <tr>
                    <th className="px-3 py-2 text-slate-500">Header</th>
                    <th className="px-3 py-2 text-slate-500">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#263042]">
                  {response
                    ? Object.entries(response.headers).map(([k, v]) => (
                        <tr key={k}>
                          <td className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-200">{k}</td>
                          <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{v}</td>
                        </tr>
                      ))
                    : (
                      <tr>
                        <td colSpan={2} className="px-3 py-4 text-center text-slate-400">
                          Kirim request untuk melihat response headers.
                        </td>
                      </tr>
                    )}
                </tbody>
              </table>
            </div>
          )}

          {responseTab === 'waterfall' && (
            <div className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-[#263042] dark:bg-[#0B0E14]">
              {response ? (
                (
                  [
                    { label: 'DNS Lookup', ms: response.timing.dnsMs, color: 'bg-sky-500' },
                    { label: 'TLS Handshake', ms: response.timing.tlsMs, color: 'bg-indigo-500' },
                    { label: 'Server Processing (TTFB)', ms: response.timing.ttfbMs, color: 'bg-[#13529E] dark:bg-[#22D3EE]' },
                    { label: 'Content Download', ms: response.timing.transferMs, color: 'bg-emerald-500' },
                  ] as const
                ).map((phase) => (
                  <div key={phase.label} className="space-y-1">
                    <div className="flex justify-between font-mono text-[11px] tabular-nums">
                      <span>{phase.label}</span>
                      <span>{phase.ms} ms</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full ${phase.color}`}
                        style={{ width: `${Math.min(100, Math.max(8, (phase.ms / response.latencyMs) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-400">Belum ada data timing waterfall.</p>
              )}
            </div>
          )}

          {responseTab === 'diff' && assertionResults && (
            <div className="space-y-2">
              {assertionResults.map((ar) => (
                <div
                  key={ar.id}
                  className={`rounded-lg border p-3 text-xs ${
                    ar.pass
                      ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20'
                      : 'border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20'
                  }`}
                >
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{ar.label}</p>
                  <div className="mt-1.5 grid gap-1 font-mono text-[11px] sm:grid-cols-2">
                    <p className="text-slate-600 dark:text-slate-300">
                      Aktual: <span className="text-slate-900 dark:text-slate-100">{ar.actual ?? '-'}</span>
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      Target: <span className="text-emerald-700 dark:text-emerald-300">{ar.expected ?? '-'}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {responseTab === 'history' && (
            <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 dark:divide-[#263042] dark:border-[#263042]">
              {store.requestHistory.length === 0 ? (
                <p className="p-4 text-center text-xs text-slate-400">
                  Belum ada riwayat request tersimpan (maks 25 entri lokal).
                </p>
              ) : (
                store.requestHistory.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onChangeRequest(h.request)}
                    className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs hover:bg-slate-50 dark:hover:bg-[#1B2230]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <HttpMethodBadge method={h.method} />
                      <span className="truncate font-mono text-slate-800 dark:text-slate-200">{h.url}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                      HTTP {h.status} · {h.latencyMs} ms
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
