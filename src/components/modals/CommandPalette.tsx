import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, FileText, Search, Terminal, X } from 'lucide-react';
import { TRACK_REST_API_ITEMS } from '../../data/curriculum';
import { BLOG_POSTS } from '../../data/blogPosts';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { useLab } from '../../context/LabContext';

interface SearchResult {
  id: string;
  category: 'Misi' | 'Fondasi' | 'Blog' | 'Glosarium' | 'Status HTTP';
  title: string;
  subtitle: string;
  to: string;
}

const HTTP_STATUS_QUICK_REF: SearchResult[] = [
  { id: 'st-200', category: 'Status HTTP', title: '200 OK', subtitle: 'Permintaan berhasil diproses server', to: '/track/rest-api/mission/fondasi-status-code-rfc9457' },
  { id: 'st-201', category: 'Status HTTP', title: '201 Created', subtitle: 'Resource baru berhasil dibuat (POST)', to: '/track/rest-api/mission/post-buat-resi-201' },
  { id: 'st-202', category: 'Status HTTP', title: '202 Accepted', subtitle: 'Tugas berat diterima untuk diproses asinkron', to: '/track/rest-api/mission/long-running-operation-202' },
  { id: 'st-304', category: 'Status HTTP', title: '304 Not Modified', subtitle: 'Cache ETag masih segar, body tidak dikirim ulang', to: '/track/rest-api/mission/http-caching-etag-304' },
  { id: 'st-400', category: 'Status HTTP', title: '400 Bad Request', subtitle: 'Sintaks request/JSON tidak valid', to: '/track/rest-api/mission/validasi-400-vs-422-rfc9457' },
  { id: 'st-401', category: 'Status HTTP', title: '401 Unauthorized', subtitle: 'Belum terautentikasi atau token kedaluwarsa', to: '/track/rest-api/mission/bedakan-401-vs-403-rbac' },
  { id: 'st-403', category: 'Status HTTP', title: '403 Forbidden', subtitle: 'Sudah login namun hak akses ditolak', to: '/track/rest-api/mission/bedakan-401-vs-403-rbac' },
  { id: 'st-404', category: 'Status HTTP', title: '404 Not Found', subtitle: 'Resource atau endpoint tidak ditemukan', to: '/track/rest-api/mission/path-parameter-dan-404' },
  { id: 'st-410', category: 'Status HTTP', title: '410 Gone', subtitle: 'Endpoint lama telah dipensiunkan permanen', to: '/track/rest-api/mission/api-versioning-dan-410-gone' },
  { id: 'st-415', category: 'Status HTTP', title: '415 Unsupported Media Type', subtitle: 'Header Content-Type tidak sesuai kontrak', to: '/track/rest-api/mission/openapi-contract-dan-415' },
  { id: 'st-422', category: 'Status HTTP', title: '422 Unprocessable Entity', subtitle: 'Sintaks JSON valid namun aturan validasi bisnis gagal', to: '/track/rest-api/mission/validasi-400-vs-422-rfc9457' },
  { id: 'st-429', category: 'Status HTTP', title: '429 Too Many Requests', subtitle: 'Batas Rate Limiting terlampaui (cek Retry-After)', to: '/track/rest-api/mission/rate-limiting-429-retry-after' },
];

export function CommandPalette() {
  const { isSearchOpen, setSearchOpen } = useLab();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const allItems = useMemo<SearchResult[]>(() => {
    const curriculum: SearchResult[] = TRACK_REST_API_ITEMS.map((item) => ({
      id: `cur-${item.itemCode}`,
      category: item.type === 'foundation' ? 'Fondasi' : 'Misi',
      title: `Bab ${item.chapterNumber} · ${item.title}`,
      subtitle: item.subtitle,
      to: `/track/rest-api/mission/${item.slug}`,
    }));
    const blogs: SearchResult[] = BLOG_POSTS.map((post) => ({
      id: `blog-${post.slug}`,
      category: 'Blog',
      title: post.title,
      subtitle: post.excerpt,
      to: `/blog/${post.slug}`,
    }));
    const glossary: SearchResult[] = GLOSSARY_TERMS.map((g) => ({
      id: `glo-${g.id}`,
      category: 'Glosarium',
      title: g.term,
      subtitle: g.shortDefinition,
      to: '/blog/panduan-bab-1-anatomi-http',
    }));
    return [...curriculum, ...blogs, ...HTTP_STATUS_QUICK_REF, ...glossary];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 10);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [allItems, query]);

  useEffect(() => {
    if (isSearchOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSearchOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        navigate(filtered[activeIndex].to);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, filtered, activeIndex, navigate, setSearchOpen]);

  if (!isSearchOpen) return null;

  const iconFor = (cat: SearchResult['category']) => {
    if (cat === 'Blog') return <FileText className="h-4 w-4 text-slate-400" />;
    if (cat === 'Glosarium') return <BookOpen className="h-4 w-4 text-slate-400" />;
    if (cat === 'Status HTTP') return <Terminal className="h-4 w-4 text-slate-400" />;
    return <Compass className="h-4 w-4 text-[#13529E] dark:text-[#22D3EE]" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian Terpadu Massbim Dev Lab"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 px-4 pt-20 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-[#263042] dark:bg-[#131822]">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-[#263042]">
          <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Cari misi, fondasi, artikel blog, glosarium, atau kode HTTP (mis. 422, CORS, QRIS)..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Tutup pencarian"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#1B2230]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Tidak ada materi yang cocok dengan kata kunci "{query}".
            </p>
          ) : (
            <ul role="listbox">
              {filtered.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(item.to);
                      setSearchOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      idx === activeIndex
                        ? 'bg-blue-50/80 dark:bg-[#1B2230]'
                        : 'hover:bg-slate-50 dark:hover:bg-[#1B2230]/60'
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 shrink-0">{iconFor(item.category)}</span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {item.category} · {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2 text-xs text-slate-500 dark:border-[#263042] dark:text-slate-400">
          <span>Gunakan ↑ ↓ untuk memilih, Enter untuk membuka</span>
          <span className="font-mono">Esc untuk tutup</span>
        </div>
      </div>
    </div>
  );
}
