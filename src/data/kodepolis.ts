export interface KodepolisChapterTheme {
  chapterNumber: number;
  regionName: string;
  guardianName: string;
  pingIntro: string;
}

export const KODEPOLIS_CHAPTERS: readonly KodepolisChapterTheme[] = [
  {
    chapterNumber: 1,
    regionName: 'Gerbang Kodepolis',
    guardianName: 'Penjaga Gerbang',
    pingIntro:
      'Di Gerbang Kodepolis, kamu mengenal cara pesan melintasi DNS, TLS, URL, Header, dan Body sebelum masuk ke inti kota API.',
  },
  {
    chapterNumber: 2,
    regionName: 'Pasar Data',
    guardianName: 'Kurator Arsip',
    pingIntro:
      'Di Pasar Data, kamu belajar mengambil data dengan rapi memakai Field Mask, Path Param, Query Filter, hingga Pagination.',
  },
  {
    chapterNumber: 3,
    regionName: 'Pelabuhan Transaksi',
    guardianName: 'Mandor State',
    pingIntro:
      'Di Pelabuhan Transaksi, kamu melatih perubahan data dengan POST, PUT vs PATCH, DELETE, proses asinkron 202, dan konflik 409.',
  },
  {
    chapterNumber: 4,
    regionName: 'Menara Identitas',
    guardianName: 'Ksatria Token',
    pingIntro:
      'Di Menara Identitas, kamu menavigasi API Key, Bearer Login berantai, perbedaan 401 vs 403, dan alur Refresh Token.',
  },
  {
    chapterNumber: 5,
    regionName: 'Jembatan Kontrak',
    guardianName: 'Hakim Protokol',
    pingIntro:
      'Di Jembatan Kontrak, kamu menjaga kesepakatan API lewat Content Negotiation 415, Sunset 410, dan preflight CORS.',
  },
  {
    chapterNumber: 6,
    regionName: 'Lorong Audit',
    guardianName: 'Bayangan BOLA',
    pingIntro:
      'Di Lorong Audit, kamu memburu celah OWASP API Top 10: BOLA/IDOR, Broken Function Level Auth, dan Mass Assignment.',
  },
  {
    chapterNumber: 7,
    regionName: 'Benteng Keandalan',
    guardianName: 'Pengawal Traffic',
    pingIntro:
      'Di Benteng Keandalan, kamu menguasai cache ETag 304, Rate Limit 429, Idempotency-Key, dan verifikasi signature Webhook.',
  },
  {
    chapterNumber: 8,
    regionName: 'Puncak Observatorium',
    guardianName: 'Raja Insiden',
    pingIntro:
      'Di Puncak Observatorium, kamu memadukan seluruh keahlian dari bab awal hingga keandalan untuk menuntaskan dua insiden produksi.',
  },
] as const;

export function getKodepolisChapter(chapterNumber: number): KodepolisChapterTheme | undefined {
  return KODEPOLIS_CHAPTERS.find((chapter) => chapter.chapterNumber === chapterNumber);
}
