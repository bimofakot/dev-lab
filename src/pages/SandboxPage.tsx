import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, RotateCcw, Send, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { LabRequest, SandboxSchemaId } from '../types/lab';
import { useLab } from '../context/LabContext';
import { WEBHOOK_EVENT_TEMPLATES } from '../engine/virtualRouter';
import { computeHmacSha256Hex, decodeSharePayload } from '../utils/security';
import { RequestWorkbench } from '../components/lab/RequestWorkbench';

const SANDBOX_PRESETS: Record<
  SandboxSchemaId,
  {
    title: string;
    subtitle: string;
    presets: Array<{ label: string; request: LabRequest }>;
  }
> = {
  'umkm-pos': {
    title: 'Kasir UMKM & Katalog POS',
    subtitle: 'Uji filter produk, update harga parsial (PATCH), dan buat pesanan baru.',
    presets: [
      {
        label: 'GET Produk Kopi Bandung',
        request: {
          method: 'GET',
          url: '{{base_url}}/v1/products?category=kopi&city=bandung&sort=-price',
          headers: {},
          body: '',
        },
      },
      {
        label: 'PATCH Harga Kopi Gayo',
        request: {
          method: 'PATCH',
          url: '{{base_url}}/v1/products/prod_01',
          headers: { 'Content-Type': 'application/json' },
          body: '{\n  "price": 82000\n}',
        },
      },
      {
        label: 'POST Login Kasir',
        request: {
          method: 'POST',
          url: '{{base_url}}/v1/auth/login',
          headers: { 'Content-Type': 'application/json' },
          body: '{\n  "email": "kasir@warung.id",\n  "password": "kopi2026"\n}',
        },
      },
    ],
  },
  'qris-payment': {
    title: 'Pembayaran QRIS & Virtual Account',
    subtitle: 'Simulasikan tagihan QRIS dengan Idempotency-Key dan uji Rate Limit 429.',
    presets: [
      {
        label: 'POST Tagihan QRIS Idempoten',
        request: {
          method: 'POST',
          url: '{{base_url}}/v1/payments',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': 'sandbox-qris-2026-01',
          },
          body: '{\n  "method": "QRIS",\n  "amount_idr": 125000\n}',
        },
      },
      {
        label: 'GET Riwayat Pembayaran (Rate Limit 3x)',
        request: {
          method: 'GET',
          url: '{{base_url}}/v1/payments',
          headers: {},
          body: '',
        },
      },
    ],
  },
  'logistics-resi': {
    title: 'Logistik Ongkir & Pelacakan Resi',
    subtitle: 'Cek tarif kurir pakai X-API-Key, buat resi baru (201), atau hapus resi (204).',
    presets: [
      {
        label: 'GET Cek Tarif Ongkir',
        request: {
          method: 'GET',
          url: '{{base_url}}/v1/shipping/rates?origin=Bandung&destination=Surabaya&weight_gram=1500',
          headers: { 'X-API-Key': '{{api_key}}' },
          body: '',
        },
      },
      {
        label: 'POST Terbitkan Resi Baru',
        request: {
          method: 'POST',
          url: '{{base_url}}/v1/shipments',
          headers: { 'Content-Type': 'application/json' },
          body: '{\n  "courier": "SiCepat BEST",\n  "origin": "Jakarta",\n  "destination": "Semarang",\n  "weight_gram": 950\n}',
        },
      },
    ],
  },
};

export function SandboxPage() {
  const [searchParams] = useSearchParams();
  const { resetVirtualState } = useLab();
  const [mode, setMode] = useState<'rest' | 'webhook'>('rest');
  const [schemaId, setSchemaId] = useState<SandboxSchemaId>('umkm-pos');
  const [request, setRequest] = useState<LabRequest>(SANDBOX_PRESETS['umkm-pos'].presets[0].request);

  // Webhook simulator state
  const [selectedEventId, setSelectedEventId] = useState(WEBHOOK_EVENT_TEMPLATES[0].id);
  const [webhookSecret, setWebhookSecret] = useState('whsec_massbim_demo_2026');
  const [webhookPayload, setWebhookPayload] = useState(
    JSON.stringify(WEBHOOK_EVENT_TEMPLATES[0].payload, null, 2)
  );
  const [simCondition, setSimCondition] = useState<'valid' | 'tampered' | 'expired'>('valid');
  const [webhookLog, setWebhookLog] = useState<{
    signature: string;
    timestamp: number;
    verified: boolean;
    reason: string;
  } | null>(null);

  useEffect(() => {
    document.title = 'Free Sandbox & Webhook Simulator – Massbim Dev Lab';
    const encoded = searchParams.get('payload');
    if (encoded) {
      const decoded = decodeSharePayload(encoded);
      if (decoded) setRequest(decoded);
    }
  }, [searchParams]);

  const handleSimulateWebhook = async () => {
    const nowSec = Math.floor(Date.now() / 1000);
    const sendTimestamp = simCondition === 'expired' ? nowSec - 900 : nowSec;
    const signedContent = `${sendTimestamp}.${webhookPayload}`;
    const expectedSig = await computeHmacSha256Hex(webhookSecret, signedContent);
    const receivedSig =
      simCondition === 'tampered'
        ? expectedSig.replace(/^.{4}/, '0000')
        : expectedSig;

    const ageSeconds = nowSec - sendTimestamp;
    if (ageSeconds > 300) {
      setWebhookLog({
        signature: `sha256=${receivedSig}`,
        timestamp: sendTimestamp,
        verified: false,
        reason: `Ditolak (401 Replay Guard): usia timestamp ${ageSeconds} detik melebihi batas toleransi 300 detik.`,
      });
      return;
    }

    if (receivedSig !== expectedSig) {
      setWebhookLog({
        signature: `sha256=${receivedSig}`,
        timestamp: sendTimestamp,
        verified: false,
        reason: 'Ditolak (401 Invalid Signature): HMAC-SHA256 tidak cocok dengan payload atau secret.',
      });
      return;
    }

    setWebhookLog({
      signature: `sha256=${receivedSig}`,
      timestamp: sendTimestamp,
      verified: true,
      reason: 'Diterima (200 OK): HMAC-SHA256 sah & timestamp segar; event diproses idempoten.',
    });
  };

  const activeSchema = SANDBOX_PRESETS[schemaId];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-[#263042]">
        <div>
          <p className="text-xs font-medium text-[#13529E] dark:text-[#22D3EE]">
            Eksperimen Bebas · Virtual State Per Sesi
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Free Sandbox &amp; Webhook Simulator
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Uji skenario API UMKM POS, Pembayaran QRIS, Logistik Resi, serta simulasi pengiriman &amp; verifikasi HMAC Webhook.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-[#131822]">
            <button
              type="button"
              onClick={() => setMode('rest')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                mode === 'rest'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1B2230] dark:text-[#2BF0FB]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              REST API Sandbox
            </button>
            <button
              type="button"
              onClick={() => setMode('webhook')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                mode === 'webhook'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1B2230] dark:text-[#2BF0FB]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Webhook Simulator
            </button>
          </div>
          <button
            type="button"
            onClick={resetVirtualState}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset / Seed Data</span>
          </button>
        </div>
      </div>

      {mode === 'rest' ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#263042] dark:bg-[#131822]">
              <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                1. Pilih Skema Domain
              </h2>
              <div className="mt-2.5 space-y-2">
                {(Object.keys(SANDBOX_PRESETS) as SandboxSchemaId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSchemaId(id);
                      setRequest(SANDBOX_PRESETS[id].presets[0].request);
                    }}
                    className={`block w-full rounded-lg border p-3 text-left transition-colors ${
                      schemaId === id
                        ? 'border-[#13529E] bg-blue-50/50 dark:border-[#22D3EE] dark:bg-[#1B2230]'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-[#263042] dark:bg-[#0B0E14]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {SANDBOX_PRESETS[id].title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {SANDBOX_PRESETS[id].subtitle}
                    </p>
                  </button>
                ))}
              </div>

              <h3 className="mt-5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                2. Preset Cepat
              </h3>
              <div className="mt-2 space-y-1.5">
                {activeSchema.presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setRequest(p.request)}
                    className="block w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-left font-mono text-xs text-slate-700 hover:border-[#1D6FC2] dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-200"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="lg:col-span-8">
            <RequestWorkbench request={request} onChangeRequest={setRequest} />
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6 dark:border-[#263042] dark:bg-[#131822]">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Pengirim Event Webhook
            </h2>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Template Event
              </label>
              <div className="grid gap-2 sm:grid-cols-2">
                {WEBHOOK_EVENT_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setSelectedEventId(tpl.id);
                      setWebhookPayload(JSON.stringify(tpl.payload, null, 2));
                    }}
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      selectedEventId === tpl.id
                        ? 'border-[#13529E] bg-blue-50/50 dark:border-[#22D3EE] dark:bg-[#1B2230]'
                        : 'border-slate-200 dark:border-[#263042]'
                    }`}
                  >
                    <p className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {tpl.eventType}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {tpl.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="wh-secret"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Shared Endpoint Secret
              </label>
              <input
                id="wh-secret"
                type="text"
                value={webhookSecret}
                onChange={(e) => setWebhookSecret(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="wh-payload"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Payload Event (JSON)
              </label>
              <textarea
                id="wh-payload"
                rows={8}
                value={webhookPayload}
                onChange={(e) => setWebhookPayload(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-100"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Kondisi Uji Keamanan
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(
                  [
                    { id: 'valid', label: 'Signature Valid & Segar' },
                    { id: 'tampered', label: 'Simulasi Signature Palsu' },
                    { id: 'expired', label: 'Simulasi Replay Attack (>5 mnt)' },
                  ] as const
                ).map((cond) => (
                  <button
                    key={cond.id}
                    type="button"
                    onClick={() => setSimCondition(cond.id)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                      simCondition === cond.id
                        ? 'border-[#13529E] bg-[#13529E] text-white dark:border-[#22D3EE] dark:bg-[#22D3EE] dark:text-slate-950'
                        : 'border-slate-200 text-slate-700 dark:border-[#263042] dark:text-slate-300'
                    }`}
                  >
                    {cond.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSimulateWebhook}
              className="inline-flex items-center gap-2 rounded-lg bg-[#13529E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D6FC2] dark:bg-[#1BB3E0] dark:text-slate-950"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Kirim &amp; Uji Verifikasi Webhook</span>
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6 dark:border-[#263042] dark:bg-[#131822]">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Inspektor Listener Webhook
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Listener memvalidasi hash HMAC-SHA256 dari <code className="font-mono">{`{timestamp}.{raw_body}`}</code> serta batas usia timestamp ≤ 300 detik.
            </p>

            {webhookLog ? (
              <div className="mt-4 space-y-4">
                <div
                  className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-xs ${
                    webhookLog.verified
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300'
                      : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300'
                  }`}
                >
                  {webhookLog.verified ? (
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{webhookLog.reason}</span>
                </div>

                <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs dark:border-[#263042] dark:bg-[#0B0E14]">
                  <div>
                    <span className="text-slate-500">X-Webhook-Timestamp:</span>{' '}
                    <span className="text-slate-900 dark:text-slate-100">{webhookLog.timestamp}</span>
                  </div>
                  <div className="break-all">
                    <span className="text-slate-500">X-Signature-256:</span>{' '}
                    <span className="text-slate-900 dark:text-[#22D3EE]">{webhookLog.signature}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Gunakan format header di atas bila menguji Capstone 2 (/v2/capstone/webhooks/verify).</span>
                </div>
              </div>
            ) : (
              <div className="mt-8 rounded-lg border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 dark:border-[#263042] dark:text-slate-400">
                Tekan tombol <strong>Kirim &amp; Uji Verifikasi Webhook</strong> untuk melihat header signature dan hasil validasi.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
