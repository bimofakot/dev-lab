import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { getBlogPostBySlug, isArticleOutdated } from '../../data/blogPosts';
import { GlossaryChip } from '../ui/Primitives';

export function ReadingDrawer({
  blogSlug,
  open,
  onClose,
}: {
  blogSlug: string;
  open: boolean;
  onClose: () => void;
}) {
  const post = getBlogPostBySlug(blogSlug);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !post) return null;

  const outdated = isArticleOutdated(post.lastVerifiedAt);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Reading Drawer: ${post.title}`}
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-[#263042] dark:bg-[#131822]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-[#263042]">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Panduan Bab {post.chapterNumber} · {post.readingTimeMinutes} menit baca
            </p>
            <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {post.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel bacaan"
            className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#1B2230]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {outdated && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
              Catatan Kesegaran: Artikel ini terakhir diverifikasi pada {post.lastVerifiedAt} (&gt;12 bulan lalu). Konsep dasar tetap berlaku, silakan cek catatan rilis terbaru.
            </div>
          )}

          {post.sections.map((sec) => (
            <section key={sec.id} className="space-y-3">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {sec.heading}
              </h3>
              {sec.paragraphs.map((p) => (
                <p key={p} className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {p}
                </p>
              ))}
              {sec.glossaryHighlights && sec.glossaryHighlights.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {sec.glossaryHighlights.map((termId) => (
                    <GlossaryChip key={termId} termId={termId} />
                  ))}
                </div>
              )}
              {sec.quickCheck && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-[#263042] dark:bg-[#0B0E14]">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Quick Concept Check: {sec.quickCheck.prompt}
                  </p>
                  <div className="mt-2.5 space-y-1.5">
                    {sec.quickCheck.options.map((opt, idx) => {
                      const picked = selectedAnswers[sec.quickCheck!.id];
                      const isPicked = picked === idx;
                      const isRight = idx === sec.quickCheck!.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [sec.quickCheck!.id]: idx,
                            }))
                          }
                          className={`block w-full rounded border px-3 py-2 text-left text-xs transition-colors ${
                            isPicked
                              ? isRight
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-[#263042] dark:bg-[#131822] dark:text-slate-300'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {typeof selectedAnswers[sec.quickCheck.id] === 'number' && (
                    <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{sec.quickCheck.explanation}</span>
                    </p>
                  )}
                </div>
              )}
            </section>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3.5 dark:border-[#263042]">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Ditulis oleh {post.author}
          </span>
          <Link
            to={`/blog/${post.slug}`}
            onClick={onClose}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#13529E] hover:underline dark:text-[#22D3EE]"
          >
            <span>Buka Halaman Blog Penuh</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
