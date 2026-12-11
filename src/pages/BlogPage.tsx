import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Play,
  Rss,
  Search,
  Sparkles,
} from 'lucide-react';
import { BLOG_POSTS, getBlogPostBySlug, isArticleOutdated } from '../data/blogPosts';
import { CHAPTER_SUMMARIES, getItemBySlug } from '../data/curriculum';
import { useLab } from '../context/LabContext';
import { encodeSharePayload } from '../utils/security';
import { GlossaryChip } from '../components/ui/Primitives';
import type { QuickCheckQuestion } from '../types/lab';

function QuickConceptCheck({ question }: { question: QuickCheckQuestion }) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className="my-6 rounded-xl border border-slate-200 bg-slate-50/80 p-5 dark:border-[#263042] dark:bg-[#0B0E14]">
      <div className="flex items-center gap-2 text-xs font-semibold text-[#13529E] dark:text-[#22D3EE]">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Quick Concept Check</span>
      </div>
      <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
        {question.prompt}
      </p>
      <div className="mt-3 space-y-2">
        {question.options.map((opt, idx) => {
          const isPicked = selected === idx;
          const isCorrect = idx === question.correctIndex;
          const showFeedback = selected !== null;

          let tone =
            'border-slate-200 bg-white text-slate-700 hover:border-[#1D6FC2] dark:border-[#263042] dark:bg-[#131822] dark:text-slate-200';
          if (showFeedback) {
            if (isCorrect) {
              tone =
                'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300';
            } else if (isPicked) {
              tone =
                'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300';
            }
          }

          return (
            <button
              key={opt}
              type="button"
              onClick={() => setSelected(idx)}
              className={`block w-full rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${tone}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <p className="mt-3 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-600 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-300">
          <strong className="text-slate-900 dark:text-slate-100">Penjelasan: </strong>
          {question.explanation}
        </p>
      )}
    </div>
  );
}

function GiscusDiscussion({ slug, title }: { slug: string; title: string }) {
  const githubRepo = (import.meta.env.VITE_GITHUB_REPO as string | undefined) || 'bimofakot/dev-lab';
  const compactIds = (import.meta.env.VITE_GISCUS_IDS as string | undefined)?.trim();
  const [compactRepoId, compactCategoryId] = compactIds ? compactIds.split(':') : [];

  const giscusRepo = (import.meta.env.VITE_GISCUS_REPO as string | undefined) || githubRepo;
  const giscusRepoId =
    (import.meta.env.VITE_GISCUS_REPO_ID as string | undefined) || compactRepoId || 'R_kgDOWLuPwg';
  const giscusCategory = (import.meta.env.VITE_GISCUS_CATEGORY as string | undefined) ?? 'General';
  const giscusCategoryId =
    (import.meta.env.VITE_GISCUS_CATEGORY_ID as string | undefined) ||
    compactCategoryId ||
    'DIC_kwDOWLuPws4DM-7q';
  const { store } = useLab();

  const isConfigured = Boolean(giscusRepo && giscusRepoId && giscusCategoryId);
  const [scriptFailed, setScriptFailed] = useState(false);

  useEffect(() => {
    if (!isConfigured) return;
    const container = document.getElementById('giscus-container');
    if (!container) return;
    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', giscusRepo!);
    script.setAttribute('data-repo-id', giscusRepoId!);
    script.setAttribute('data-category', giscusCategory);
    script.setAttribute('data-category-id', giscusCategoryId!);
    script.setAttribute('data-mapping', 'specific');
    script.setAttribute('data-term', slug);
    script.setAttribute('data-strict', '1');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'top');
    script.setAttribute('data-theme', store.theme === 'dark' ? 'dark' : 'light');
    script.setAttribute('data-lang', 'id');
    script.onerror = () => setScriptFailed(true);

    container.appendChild(script);
  }, [isConfigured, giscusRepo, giscusRepoId, giscusCategory, giscusCategoryId, slug, store.theme]);

  const fallbackDiscussionUrl = `https://github.com/${githubRepo}/discussions/new?category=general&title=${encodeURIComponent(
    `[Diskusi Artikel] ${title}`
  )}`;

  return (
    <section
      aria-labelledby="diskusi-artikel"
      className="mt-10 border-t border-slate-200 pt-8 dark:border-[#263042] no-print"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="diskusi-artikel"
          className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-slate-100"
        >
          <MessageSquare className="h-4 w-4 text-[#13529E] dark:text-[#22D3EE]" aria-hidden="true" />
          <span>Diskusi &amp; Tanya Jawab</span>
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Powered by Giscus (GitHub Discussions)
        </span>
      </div>

      {isConfigured && !scriptFailed ? (
        <div id="giscus-container" className="mt-4 min-h-[160px]" />
      ) : (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-[#263042] dark:bg-[#131822]">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Kolom Diskusi Terhubung ke GitHub Discussions
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {scriptFailed
              ? 'Widget Giscus tidak dapat dimuat pada koneksi atau sandbox saat ini. Kamu tetap bisa membuka utas tanya jawab langsung melalui GitHub Discussions.'
              : 'Widget komentar Giscus aktif otomatis setelah variabel repositori GitHub Discussions dikonfigurasi di lingkungan deploy. Untuk saat ini, ajukan pertanyaan seputar materi ini langsung di GitHub Discussions.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={fallbackDiscussionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#13529E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D6FC2] dark:bg-[#1BB3E0] dark:text-slate-950"
            >
              <span>Buka Diskusi di GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              Topik: {slug}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

function BlogIndexView() {
  const [search, setSearch] = useState('');
  const [chapterFilter, setChapterFilter] = useState<number | 'all'>('all');

  useEffect(() => {
    document.title = 'Blog & Panduan API Interaktif – Massbim Dev Lab';
  }, []);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BLOG_POSTS.filter((post) => {
      if (chapterFilter !== 'all' && post.chapterNumber !== chapterFilter) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [search, chapterFilter]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6 dark:border-[#263042]">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#13529E] dark:text-[#22D3EE]">
            Knowledge Hub · 8 Artikel Pendamping Track 1
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
            Blog &amp; Panduan Konsep API
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Bacaan terstruktur Bahasa Indonesia yang terhubung langsung ke simulator. Setiap artikel memuat tombol{' '}
            <strong>Coba Request Ini di Lab</strong> serta cek konsep singkat.
          </p>
        </div>

        <a
          href="/blog/rss.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-200"
        >
          <Rss className="h-3.5 w-3.5 text-[#13529E] dark:text-[#22D3EE]" aria-hidden="true" />
          <span>RSS Feed</span>
        </a>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari topik artikel, e.g. CORS, QRIS, BOLA..."
            aria-label="Cari artikel blog"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D6FC2] focus:outline-none dark:border-[#263042] dark:bg-[#131822] dark:text-slate-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setChapterFilter('all')}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              chapterFilter === 'all'
                ? 'border-[#13529E] bg-[#13529E] text-white dark:border-[#22D3EE] dark:bg-[#22D3EE] dark:text-slate-950'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-300'
            }`}
          >
            Semua Bab
          </button>
          {CHAPTER_SUMMARIES.map((ch) => (
            <button
              key={ch.chapterNumber}
              type="button"
              onClick={() => setChapterFilter(ch.chapterNumber)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                chapterFilter === ch.chapterNumber
                  ? 'border-[#13529E] bg-[#13529E] text-white dark:border-[#22D3EE] dark:bg-[#22D3EE] dark:text-slate-950'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-300'
              }`}
            >
              Bab {ch.chapterNumber}
            </button>
          ))}
        </div>
      </div>

      {/* Article Cards Grid */}
      {filteredPosts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-[#263042]">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Tidak ada artikel yang cocok dengan pencarian &ldquo;{search}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setChapterFilter('all');
            }}
            className="mt-3 rounded-lg bg-[#13529E] px-3.5 py-2 text-xs font-semibold text-white dark:bg-[#1BB3E0] dark:text-slate-950"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {filteredPosts.map((post) => {
            const outdated = isArticleOutdated(post.lastVerifiedAt);
            return (
              <article
                key={post.slug}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-[#1D6FC2] dark:border-[#263042] dark:bg-[#131822] dark:hover:border-[#22D3EE]"
              >
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Bab {post.chapterNumber} · {post.readingTimeMinutes} menit baca · Terverifikasi{' '}
                    <span className="font-mono">{post.lastVerifiedAt}</span>
                    {outdated && (
                      <span className="ml-2 font-semibold text-amber-700 dark:text-amber-300">
                        · Perlu tinjauan ulang
                      </span>
                    )}
                  </p>
                  <h2 className="mt-2 font-display text-lg font-bold leading-snug text-slate-900 dark:text-slate-100">
                    <Link
                      to={`/blog/${post.slug}`}
                      className="hover:text-[#13529E] dark:hover:text-[#22D3EE]"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-[#263042]">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {post.tags.join(' · ')}
                  </span>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#13529E] hover:underline dark:text-[#22D3EE]"
                  >
                    <span>Baca Artikel</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function BlogDetailView({ slug }: { slug: string }) {
  const navigate = useNavigate();
  const { isItemCompleted } = useLab();
  const post = getBlogPostBySlug(slug);

  const postIndex = BLOG_POSTS.findIndex((p) => p.slug === slug);
  const prevPost = postIndex > 0 ? BLOG_POSTS[postIndex - 1] : null;
  const nextPost = postIndex >= 0 && postIndex < BLOG_POSTS.length - 1 ? BLOG_POSTS[postIndex + 1] : null;

  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} – Massbim Dev Lab`;

    const ldScript = document.createElement('script');
    ldScript.type = 'application/ld+json';
    ldScript.id = 'blog-tech-article-ld';
    ldScript.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: post.title,
      description: post.excerpt,
      author: { '@type': 'Person', name: post.author },
      datePublished: post.publishedAt,
      dateModified: post.lastVerifiedAt,
      inLanguage: 'id-ID',
    });
    document.head.appendChild(ldScript);

    return () => {
      document.getElementById('blog-tech-article-ld')?.remove();
    };
  }, [post]);

  if (!post) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Artikel Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Slug artikel <code className="font-mono">{slug}</code> tidak tersedia pada Rilis 1.
        </p>
        <Link
          to="/blog"
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#13529E] px-4 py-2 text-xs font-semibold text-white dark:bg-[#1BB3E0] dark:text-slate-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Daftar Blog</span>
        </Link>
      </div>
    );
  }

  const outdated = isArticleOutdated(post.lastVerifiedAt);

  const handleTryInLab = (targetMissionSlug: string | undefined, request: NonNullable<(typeof post.sections)[number]['tryInLab']>['request']) => {
    const encoded = encodeSharePayload(request);
    if (encoded.ok) {
      if (targetMissionSlug) {
        navigate(`/track/rest-api/mission/${targetMissionSlug}?payload=${encoded.encoded}`);
      } else {
        navigate(`/sandbox?payload=${encoded.encoded}`);
      }
      return;
    }
    navigate(targetMissionSlug ? `/track/rest-api/mission/${targetMissionSlug}` : '/sandbox');
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[#263042] no-print">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#13529E] dark:text-slate-300 dark:hover:text-[#22D3EE]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Semua Artikel Blog</span>
        </Link>

        <Link
          to="/track/rest-api"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#13529E] hover:underline dark:text-[#22D3EE]"
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Peta Kurikulum Bab {post.chapterNumber}</span>
        </Link>
      </div>

      {/* 3-Column Editorial Studio Layout */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Sticky TOC */}
        <aside className="hidden lg:block lg:col-span-3 no-print">
          <div className="sticky top-24 rounded-xl border border-slate-200 bg-white p-4 dark:border-[#263042] dark:bg-[#131822]">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Daftar Bagian
            </p>
            <nav aria-label="Daftar isi artikel" className="mt-3 space-y-2">
              {post.sections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="block text-xs leading-snug text-slate-600 hover:text-[#13529E] dark:text-slate-300 dark:hover:text-[#22D3EE]"
                >
                  {sec.heading}
                </a>
              ))}
              <a
                href="#diskusi-artikel"
                className="block pt-1 text-xs font-medium text-slate-500 hover:text-[#13529E] dark:text-slate-400 dark:hover:text-[#22D3EE]"
              >
                Diskusi &amp; Tanya Jawab
              </a>
            </nav>
          </div>
        </aside>

        {/* Center Article Body (max-w-[68ch] & leading-[1.75]) */}
        <article className="lg:col-span-6">
          <header className="max-w-[68ch]">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pendamping Bab {post.chapterNumber} · {post.readingTimeMinutes} menit baca · Terakhir diverifikasi{' '}
              <span className="font-mono">{post.lastVerifiedAt}</span>
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold leading-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              {post.title}
            </h1>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Ditulis oleh <strong className="text-slate-800 dark:text-slate-200">{post.author}</strong> · Terbit{' '}
              <span className="font-mono">{post.publishedAt}</span>
            </p>
          </header>

          {outdated && (
            <div className="mt-6 max-w-[68ch] rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Pemberitahuan Kesegaran Materi (&gt; 12 Bulan)</p>
                  <p className="mt-1">
                    Artikel ini terakhir diverifikasi pada <span className="font-mono">{post.lastVerifiedAt}</span>. Konsep inti HTTP &amp; REST tetap berlaku, namun periksa kembali detail header terbaru langsung di simulator misi.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-7 max-w-[68ch] space-y-8 text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
            <p className="font-medium text-slate-800 dark:text-slate-200">{post.excerpt}</p>

            {post.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-4">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}

                {sec.glossaryHighlights && sec.glossaryHighlights.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 no-print">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Istilah terkait:
                    </span>
                    {sec.glossaryHighlights.map((termId) => (
                      <GlossaryChip key={termId} termId={termId} />
                    ))}
                  </div>
                )}

                {sec.tryInLab && (
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#263042] dark:bg-[#131822] no-print">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Simulasi Langsung
                        </p>
                        <p className="mt-0.5 truncate font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {sec.tryInLab.request.method} {sec.tryInLab.request.url}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTryInLab(sec.tryInLab!.targetMissionSlug, sec.tryInLab!.request)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#13529E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D6FC2] dark:bg-[#1BB3E0] dark:text-slate-950"
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{sec.tryInLab.label}</span>
                      </button>
                    </div>
                  </div>
                )}

                {sec.quickCheck && <QuickConceptCheck question={sec.quickCheck} />}
              </section>
            ))}
          </div>

          {/* Prev / Next Article Navigation */}
          <nav
            aria-label="Navigasi artikel"
            className="mt-10 grid gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-[#263042] no-print"
          >
            {prevPost ? (
              <Link
                to={`/blog/${prevPost.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-[#1D6FC2] dark:border-[#263042] dark:bg-[#131822] dark:hover:border-[#22D3EE]"
              >
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Artikel Sebelumnya</span>
                </span>
                <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {prevPost.title}
                </p>
              </Link>
            ) : (
              <div />
            )}
            {nextPost && (
              <Link
                to={`/blog/${nextPost.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-4 text-right transition-colors hover:border-[#1D6FC2] dark:border-[#263042] dark:bg-[#131822] dark:hover:border-[#22D3EE]"
              >
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <span>Artikel Berikutnya</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {nextPost.title}
                </p>
              </Link>
            )}
          </nav>

          <GiscusDiscussion slug={post.slug} title={post.title} />
        </article>

        {/* Right Related Missions Column */}
        <aside className="lg:col-span-3 no-print">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#263042] dark:bg-[#131822]">
              <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Misi Praktik Terkait (Bab {post.chapterNumber})
              </h2>
              <div className="mt-3 space-y-2">
                {post.relatedMissionSlugs.map((mSlug) => {
                  const mission = getItemBySlug(mSlug);
                  if (!mission) return null;
                  const done = isItemCompleted(mission.itemCode);
                  return (
                    <Link
                      key={mSlug}
                      to={`/track/rest-api/mission/${mission.slug}`}
                      className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-xs transition-colors hover:border-[#1D6FC2] dark:border-[#263042] dark:bg-[#0B0E14] dark:hover:border-[#22D3EE]"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {mission.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          +{mission.xp} XP · {mission.durationMinutes} menit
                        </p>
                      </div>
                      {done && (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-label="Selesai"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function BlogPage() {
  const { slug } = useParams<{ slug?: string }>();
  if (slug) {
    return <BlogDetailView slug={slug} />;
  }
  return <BlogIndexView />;
}
