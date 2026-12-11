import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, BookOpen, FlaskConical, Home, Search, ShieldCheck } from 'lucide-react';
import { useLab } from '../context/LabContext';

export function ChangelogPage() {
  useEffect(() => {
    document.title = 'Changelog & Peta Rilis – Massbim Dev Lab';
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="text-xs font-medium text-[#13529E] dark:text-[#22D3EE]">
        Catatan Perubahan &amp; Peta Jalan Produk
      </p>
      <h1 className="mt-1.5 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
        Changelog Massbim Dev Lab
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Transparansi rilis fitur di <span className="font-mono">lab.massbim.my.id</span> agar progres belajar dan arah pengembangan tetap terukur.
      </p>

      <div className="mt-8 space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-[#263042] dark:bg-[#131822]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-[#263042]">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Rilis 1 · v2.0.0 — Core Lab &amp; Knowledge Hub
            </h2>
            <span className="font-mono text-xs text-emerald-700 dark:text-emerald-300">
              Aktif Sekarang · Desember 2026
            </span>
          </div>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <li>
              <strong>Kurikulum Track 1 (8 Bab · 33 Langkah):</strong> 6 Fondasi Visual + Micro-Drill pada Bab 1 dan 27 Misi Praktik berjenjang dari GET dasar hingga Capstone Incident Debugging.
            </li>
            <li>
              <strong>Request Workbench &amp; Virtual Router Stateful:</strong> Mendukung 6 HTTP Method, interpolasi variabel <code className="font-mono">{`{{base_url}}`}</code>, generator kode 4 bahasa (cURL, fetch, Axios, Python), dan format error standar RFC 9457.
            </li>
            <li>
              <strong>Free Sandbox &amp; Webhook Simulator:</strong> Uji bebas skema UMKM POS, QRIS/VA Idempotency, Logistik Resi, serta verifikasi signature HMAC-SHA256 dan proteksi replay 300 detik.
            </li>
            <li>
              <strong>Blog Pendamping &amp; Pencarian Global:</strong> 8 artikel Bahasa Indonesia dengan tombol <em>Coba Request Ini di Lab</em>, cek konsep cepat, dan pencarian instan <code className="font-mono">Ctrl + K</code>.
            </li>
            <li>
              <strong>Progres Lokal, XP, Pangkat &amp; Streak:</strong> Skema <code className="font-mono">massbim_lab_v3</code> dengan validasi Zod, skala XP 10/20/30 (+5 percobaan pertama), pangkat berbasis bab tuntas (<code className="font-mono">Pendatang</code>–<code className="font-mono">Arsitek</code>), serta streak harian lokal dengan 2 <em>Streak Freeze</em>.
            </li>
            <li>
              <strong>Dunia Kodepolis, Tema Perangkat &amp; Lencana:</strong> 8 kawasan Kodepolis dengan pendamping <em>Ping</em>, tema otomatis mengikuti perangkat (<code className="font-mono">Sistem</code> / <code className="font-mono">Daylight</code> / <code className="font-mono">Midnight</code>), alur mulai sesuai pengalaman tanpa login, target harian opsional 3 tingkat, serta 10 lencana kemahiran dan temuan.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 dark:border-[#263042] dark:bg-[#131822]/60">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-[#263042]">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Rilis 2 · Cloud Sync, Sertifikat Verifikabel &amp; UU PDP
            </h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Dalam Peta Jalan
            </span>
          </div>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <li>Sinkronisasi progres lintas perangkat melalui Cloudflare Workers + D1 serta login opsional GitHub/Google.</li>
            <li>Penerbitan sertifikat kelulusan Track 1 dengan URL verifikasi publik <code className="font-mono">/verify/:certificateCode</code> dan tampilan siap cetak.</li>
            <li>Latihan ulang berkala (Spaced Repetition) serta menu ekspor &amp; hapus data akun sesuai kepatuhan UU PDP Indonesia.</li>
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 dark:border-[#263042] dark:bg-[#131822]/60">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-[#263042]">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Rilis 3 · Ekspansi Track Praktik WebAssembly &amp; Ekosistem Belajar
            </h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Rencana Jangka Menengah
            </span>
          </div>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <li>Ekspansi materi lanjutan di WebAssembly Worker: <strong>SQL (WASM)</strong> terlebih dahulu, lalu <strong>Git</strong> (ekspansi track lain seperti Linux CLI akan diputuskan kemudian sesuai kebutuhan).</li>
            <li>Ruang kolaborasi kelas (<code className="font-mono">/cohort</code>), pembuat misi visual (<code className="font-mono">/studio</code>), dan papan pantau mentor.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  useEffect(() => {
    document.title = 'Kebijakan Privasi – Massbim Dev Lab';
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="inline-flex items-center gap-2 text-xs font-medium text-[#13529E] dark:text-[#22D3EE]">
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        <span>Privasi &amp; Keamanan Data</span>
      </div>
      <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
        Kebijakan Privasi (Rilis 1)
      </h1>

      <div className="mt-6 space-y-6 text-sm leading-[1.75] text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            1. Penyimpanan Lokal di Peramban Kamu
          </h2>
          <p>
            Pada Rilis 1, seluruh progres misi, XP, hasil tes penempatan, variabel lingkungan simulator, serta 25 riwayat permintaan terakhir disimpan sepenuhnya secara lokal di <code className="font-mono">localStorage</code> peramban kamu dengan kunci <code className="font-mono">massbim_lab_v3</code>. Untuk statistik kunjungan dan performa halaman secara agregat tanpa <em>cookie</em> maupun pelacakan lintas situs, situs ini menggunakan <strong>Cloudflare Web Analytics</strong>. Kami tidak memasang <em>cookie</em> pelacak iklan maupun mengirim data latihan kamu ke server pihak ketiga.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            2. Jaminan Simulator Terisolasi (Anti-SSRF)
          </h2>
          <p>
            Seluruh request yang kamu kirimkan melalui Request Workbench maupun Sandbox diproses oleh Virtual Router di dalam memori peramban kamu. Simulator menolak host eksternal selain domain virtual <code className="font-mono">api.massbim.lab</code> dan tidak pernah menembakkan permintaan jaringan ke alamat IP lokal maupun layanan eksternal dari peramban.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            3. Kendali Penuh &amp; Kesiapan UU PDP
          </h2>
          <p>
            Kamu dapat mengunduh cadangan JSON kapan saja atau menghapus seluruh data lokal melalui menu <strong>Cadangan JSON</strong> di bilah utilitas. Saat fitur akun awan diluncurkan pada Rilis 2, kami akan menyediakan mekanisme persetujuan eksplisit, ekspor data portabel, serta penghapusan akun permanen sesuai Undang-Undang Perlindungan Data Pribadi (UU PDP).
          </p>
        </section>
      </div>
    </div>
  );
}

export function TermsPage() {
  useEffect(() => {
    document.title = 'Ketentuan & Lisensi – Massbim Dev Lab';
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-xs font-medium text-[#13529E] dark:text-[#22D3EE]">
        Ketentuan Penggunaan &amp; Lisensi Ganda
      </p>
      <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
        Ketentuan Layanan &amp; Lisensi Terbuka
      </h1>

      <div className="mt-6 space-y-6 text-sm leading-[1.75] text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            1. Lisensi Ganda (Dual Licensing)
          </h2>
          <p>
            <strong>Kode Sumber Aplikasi &amp; Simulator Engine:</strong> Dilisensikan di bawah lisensi <strong>MIT</strong>. Kamu bebas mempelajari, memodifikasi, dan menggunakan ulang komponen teknis dengan mencantumkan atribusi hak cipta asli.
          </p>
          <p>
            <strong>Materi Kurikulum, Studi Kasus &amp; Artikel Blog:</strong> Dilisensikan di bawah <strong>Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)</strong>. Pengajar dan komunitas dipersilakan mengadaptasi materi untuk keperluan edukasi dengan menyertakan atribusi kepada <em>massbim dev</em> serta lisensi turunan yang setara.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            2. Penggunaan Etis Modul Keamanan
          </h2>
          <p>
            Materi audit OWASP API Top 10 (seperti BOLA/IDOR, Broken Function Level Authorization, dan Mass Assignment) disediakan semata-mata untuk melatih developer membangun sistem yang aman di lingkungan sandbox virtual. Teknik yang dipelajari tidak boleh digunakan untuk menguji atau mengeksploitasi sistem pihak ketiga tanpa izin tertulis.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            3. Penafian Garansi
          </h2>
          <p>
            Platform disediakan apa adanya (<em>as-is</em>) sebagai sarana edukasi interaktif oleh Bimo Praharbiyanto (<strong>massbim dev</strong>). Data produk, transaksi QRIS, maupun nomor resi di dalam lab bersifat fiktif untuk keperluan simulasi.
          </p>
        </section>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  const location = useLocation();
  const { setSearchOpen } = useLab();

  useEffect(() => {
    document.title = '404 Not Found – Massbim Dev Lab';
  }, []);

  const simulated404Json = {
    type: 'https://lab.massbim.my.id/errors/route-not-found',
    title: 'Resource atau Halaman Tidak Ditemukan',
    status: 404,
    detail: `Path '${location.pathname}' tidak terdaftar di router Massbim Dev Lab Rilis 1.`,
    hint: 'Gunakan 404 ketika resource tidak pernah ada; gunakan 410 Gone jika endpoint lama sengaja dipensiunkan.',
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-[#263042] dark:bg-[#131822]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-xs font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            HTTP 404 Not Found
          </span>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            GET {location.pathname}
          </span>
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Endpoint atau Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Di dunia REST API, status <code className="font-mono font-semibold">404</code> memberi sinyal kepada klien bahwa alamat yang diminta tidak memiliki resource di server. Berikut ilustrasi payload RFC 9457 yang biasanya dikembalikan API produksi:
        </p>

        <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:border-[#263042] dark:bg-[#0B0E14] dark:text-[#22D3EE]">
          {JSON.stringify(simulated404Json, null, 2)}
        </pre>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#13529E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D6FC2] dark:bg-[#1BB3E0] dark:text-slate-950"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            to="/track/rest-api"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#1B2230] dark:text-slate-200"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Buka Track 1</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            to="/sandbox"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#1B2230] dark:text-slate-200"
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Free Sandbox</span>
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#1B2230] dark:text-slate-200"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cari Materi (Ctrl+K)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
