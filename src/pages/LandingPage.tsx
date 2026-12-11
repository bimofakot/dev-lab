import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, ShieldCheck, Terminal } from 'lucide-react';
import { useLab } from '../context/LabContext';
import { CHAPTER_SUMMARIES, TRACK_REST_API_ITEMS, getItemsByChapter } from '../data/curriculum';
import { getKodepolisChapter } from '../data/kodepolis';
import { BLOG_POSTS } from '../data/blogPosts';
import { HeroFlowSimulator } from '../components/lab/HeroFlowSimulator';
import { PlacementQuiz } from '../components/lab/PlacementQuiz';
import { PingMascot } from '../components/ui/PingMascot';

export function LandingPage() {
  const { isItemCompleted, completedCount, totalXp, rank, streak } = useLab();

  const foundationCount = TRACK_REST_API_ITEMS.filter((i) => i.type === 'foundation').length;
  const missionCount = TRACK_REST_API_ITEMS.filter((i) => i.type === 'mission').length;

  useEffect(() => {
    document.title = 'Massbim Dev Lab – Laboratorium Interaktif REST API & HTTP';
  }, []);

  const nextIncompleteItem =
    TRACK_REST_API_ITEMS.find((item) => !isItemCompleted(item.itemCode)) ?? TRACK_REST_API_ITEMS[0];
  const activeKodepolis = getKodepolisChapter(nextIncompleteItem.chapterNumber);

  return (
    <div>
      {/* Hero Section */}
      <section className="studio-grid-bg border-b border-slate-200 py-12 sm:py-16 dark:border-[#263042]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            {/* Left Intro */}
            <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
              <div className="space-y-4">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  100% Gratis · Tanpa Login &amp; Tanpa Instalasi · Bahasa Indonesia + Istilah Industri
                </p>
                <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15] [text-wrap:balance] dark:text-slate-100">
                  Kuasai REST API &amp; HTTP Lewat Praktik Nyata di Peramban
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  Belajar bertahap di dunia Kodepolis dari nol hingga pola keandalan produksi (RFC 9457, Cursor Pagination, OWASP API, Idempotency-Key, dan Webhook HMAC) dengan studi kasus UMKM, QRIS, dan logistik Indonesia.
                </p>

                <PingMascot
                  size="md"
                  message="Halo! Aku Ping. Coba kirim satu simulasi request di sebelah kanan, lalu pilih jalur belajar sesuai pengalamanmu."
                />

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={`/track/rest-api/mission/${nextIncompleteItem.slug}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#13529E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D6FC2] dark:bg-[#1BB3E0] dark:text-slate-950 dark:hover:bg-[#2BF0FB]"
                  >
                    <span>
                      {completedCount > 0 ? 'Lanjutkan Langkah Berikutnya' : 'Mulai Dari Bab 1'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="#placement-quiz"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-200 dark:hover:bg-[#1B2230]"
                  >
                    <span>Pilih Jalur Mulai</span>
                  </a>
                </div>
              </div>

              {/* Contextual Resume Card when active progress exists */}
              {completedCount > 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#263042] dark:bg-[#131822]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Progres Lokal Kamu · {rank.title} · Streak {streak.currentStreak} hari
                        {activeKodepolis ? ` · ${activeKodepolis.regionName}` : ''}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Lanjut ke: Bab {nextIncompleteItem.chapterNumber} — {nextIncompleteItem.title}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#13529E] tabular-nums dark:text-[#22D3EE]">
                      {totalXp} XP
                    </span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-5 text-xs dark:border-[#263042]">
                  <div>
                    <p className="font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                      {CHAPTER_SUMMARIES.length} Bab
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {foundationCount} Fondasi + {missionCount} Misi
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                      3 Skema
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">POS, QRIS &amp; Resi</p>
                  </div>
                  <div>
                    <p className="font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                      0 Setup
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">Virtual Router Lokal</p>
                  </div>
                </div>
              )}
            </div>

            {/* Right Explorable Simulator */}
            <div className="lg:col-span-6">
              <HeroFlowSimulator />
            </div>
          </div>
        </div>
      </section>

      {/* Goal-Based Entry Cards */}
      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          <Link
            to="/track/rest-api"
            className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#1D6FC2] dark:border-[#263042] dark:bg-[#131822] dark:hover:border-[#22D3EE]"
          >
            <Compass className="h-5 w-5 text-[#13529E] dark:text-[#22D3EE]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-semibold text-slate-900 group-hover:text-[#13529E] dark:text-slate-100 dark:group-hover:text-[#22D3EE]">
              Jalur Kurikulum Terstruktur
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Ikuti 8 kawasan Kodepolis bertingkat dari cara kerja DNS/HTTP, CRUD, Auth, OpenAPI/CORS, hingga debugging insiden produksi.
            </p>
          </Link>

          <Link
            to="/sandbox"
            className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#1D6FC2] dark:border-[#263042] dark:bg-[#131822] dark:hover:border-[#22D3EE]"
          >
            <Terminal className="h-5 w-5 text-[#13529E] dark:text-[#22D3EE]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-semibold text-slate-900 group-hover:text-[#13529E] dark:text-slate-100 dark:group-hover:text-[#22D3EE]">
              Free Sandbox &amp; Webhook
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Bereksperimen bebas pada API Kasir POS, Pembayaran QRIS, Logistik Resi, serta uji tanda tangan HMAC Webhook.
            </p>
          </Link>

          <Link
            to="/blog"
            className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#1D6FC2] dark:border-[#263042] dark:bg-[#131822] dark:hover:border-[#22D3EE]"
          >
            <BookOpen className="h-5 w-5 text-[#13529E] dark:text-[#22D3EE]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-semibold text-slate-900 group-hover:text-[#13529E] dark:text-slate-100 dark:group-hover:text-[#22D3EE]">
              Blog Panduan Interaktif
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Setiap bab dilengkapi panduan ringkas, kuis cek konsep, glosarium instan, dan tombol coba langsung di Lab.
            </p>
          </Link>
        </div>

        {/* 8-Chapter Roadmap Preview */}
        <div className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                Peta 8 Kawasan Kodepolis — Track 1: REST API &amp; HTTP Lab
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Disusun bertahap tanpa melompati fondasi dasar agar mudah diikuti pelajar maupun developer.
              </p>
            </div>
            <Link
              to="/track/rest-api"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#13529E] hover:underline dark:text-[#22D3EE]"
            >
              <span>Buka Peta Lengkap</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CHAPTER_SUMMARIES.map((ch) => {
              const items = getItemsByChapter(ch.chapterNumber);
              const done = items.filter((i) => isItemCompleted(i.itemCode)).length;
              const kodepolis = getKodepolisChapter(ch.chapterNumber);
              return (
                <Link
                  key={ch.chapterNumber}
                  to={`/track/rest-api#bab-${ch.chapterNumber}`}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-[#1D6FC2] dark:border-[#263042] dark:bg-[#131822] dark:hover:border-[#22D3EE]"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium">
                        Bab {ch.chapterNumber}
                        {kodepolis ? ` · ${kodepolis.regionName}` : ''}
                      </span>
                      <span className="font-mono tabular-nums">
                        {done}/{items.length}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                      {ch.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {ch.subtitle}
                    </p>
                  </div>
                  <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0B0E14]">
                    <div
                      className="h-full bg-[#13529E] transition-all dark:bg-[#22D3EE]"
                      style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Placement Quiz */}
        <div className="mt-12">
          <PlacementQuiz />
        </div>

        {/* Featured Blog Articles */}
        <div className="mt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                Artikel Pendamping Kurikulum
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Baca ringkasan konsep lalu tembak contoh request-nya langsung ke Lab.
              </p>
            </div>
            <Link
              to="/blog"
              className="text-sm font-semibold text-[#13529E] hover:underline dark:text-[#22D3EE]"
            >
              Semua Artikel
            </Link>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {BLOG_POSTS.slice(0, 3).map((post) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#1D6FC2] dark:border-[#263042] dark:bg-[#131822] dark:hover:border-[#22D3EE]"
              >
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Bab {post.chapterNumber} · {post.readingTimeMinutes} menit baca · Terverifikasi {post.lastVerifiedAt}
                  </p>
                  <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {post.excerpt}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#13529E] dark:text-[#22D3EE]">
                  <span>Baca Panduan</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Trust / Security Guarantee */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-[#263042] dark:bg-[#131822]">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#13529E] dark:text-[#22D3EE]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                100% Aman di Peramban (Anti-SSRF &amp; Anti-Prototype Pollution)
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                Seluruh simulasi berjalan di Virtual Router lokal tanpa mengirim trafik keluar, serta menyimpan progres lokal dengan opsi cadangan JSON kapan saja.
              </p>
            </div>
          </div>
          <Link
            to="/privacy"
            className="text-xs font-semibold text-[#13529E] hover:underline dark:text-[#22D3EE]"
          >
            Kebijakan Privasi
          </Link>
        </div>
      </section>
    </div>
  );
}
