import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BLOG_POSTS } from '../src/data/blogPosts';
import { TOTAL_TRACK_XP, TRACK_REST_API_ITEMS } from '../src/data/curriculum';

const ROOT_DIR = process.cwd();

describe('Konsistensi skala XP 10/20/30 & 33 langkah kurikulum', () => {
  it('memiliki tepat 33 langkah (6 fondasi @ 10 XP + 27 misi @ 10/20/30 XP) dengan total dasar 610 XP', () => {
    const foundations = TRACK_REST_API_ITEMS.filter((item) => item.type === 'foundation');
    const missions = TRACK_REST_API_ITEMS.filter((item) => item.type === 'mission');

    expect(TRACK_REST_API_ITEMS).toHaveLength(33);
    expect(foundations).toHaveLength(6);
    expect(missions).toHaveLength(27);

    for (const f of foundations) {
      expect(f.xp, `${f.itemCode} fondasi harus bernilai 10 XP`).toBe(10);
    }

    for (const m of missions) {
      const expected = m.chapterNumber <= 2 ? 10 : m.chapterNumber <= 6 ? 20 : 30;
      expect(m.xp, `${m.itemCode} Bab ${m.chapterNumber} harus bernilai ${expected} XP`).toBe(
        expected
      );
    }

    expect(TOTAL_TRACK_XP).toBe(610);
  });
});

describe('Konsistensi RSS Feed (/blog/rss.xml), Sitemap (/sitemap.xml), dan index.html', () => {
  it('public/blog/rss.xml memuat tepat 8 artikel dengan atom:link, guid, dan pubDate RFC 822', () => {
    const rssXml = fs.readFileSync(path.join(ROOT_DIR, 'public/blog/rss.xml'), 'utf8');

    expect(rssXml).toContain('xmlns:atom="http://www.w3.org/2005/Atom"');
    expect(rssXml).toContain('href="https://lab.massbim.my.id/blog/rss.xml"');

    // Tidak boleh ada & mentah yang tidak ter-escape (kecuali &amp;, &lt;, &gt;, &quot;, &apos;)
    const unescapedAmp = rssXml.match(/&(?!amp;|lt;|gt;|quot;|apos;)/g);
    expect(unescapedAmp).toBeNull();

    const itemMatches = rssXml.match(/<item>/g) ?? [];
    expect(itemMatches).toHaveLength(BLOG_POSTS.length);

    const pubDates = Array.from(rssXml.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)).map((m) => m[1]);
    expect(pubDates).toHaveLength(BLOG_POSTS.length);
    for (const dateStr of pubDates) {
      expect(dateStr).toMatch(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} [+-]\d{4}$/);
      expect(Number.isNaN(Date.parse(dateStr))).toBe(false);
    }

    for (const post of BLOG_POSTS) {
      const expectedUrl = `https://lab.massbim.my.id/blog/${post.slug}`;
      expect(rssXml).toContain(`<link>${expectedUrl}</link>`);
      expect(rssXml).toContain(`<guid isPermaLink="true">${expectedUrl}</guid>`);
    }
  });

  it('public/sitemap.xml memuat halaman inti dan seluruh 8 URL artikel blog', () => {
    const sitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public/sitemap.xml'), 'utf8');

    expect(sitemapXml).toContain('<loc>https://lab.massbim.my.id/</loc>');
    expect(sitemapXml).toContain('<loc>https://lab.massbim.my.id/track/rest-api</loc>');
    for (const post of BLOG_POSTS) {
      expect(sitemapXml).toContain(`<loc>https://lab.massbim.my.id/blog/${post.slug}</loc>`);
    }
  });

  it('index.html memiliki tag link alternate untuk RSS Feed', () => {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    expect(html).toContain('type="application/rss+xml"');
    expect(html).toContain('href="https://lab.massbim.my.id/blog/rss.xml"');
  });
});
