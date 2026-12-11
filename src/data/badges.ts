export type BadgeId =
  | 'first-step'
  | 'gatekeeper'
  | 'crud-crafter'
  | 'auth-knight'
  | 'reliability-guard'
  | 'incident-conqueror'
  | 'owasp-hunter'
  | 'precision-shot'
  | 'steady-flame'
  | 'independent-builder';

export type BadgeCategory = 'kemahiran' | 'temuan';

export type BadgeIconKey =
  | 'compass'
  | 'door'
  | 'package'
  | 'key'
  | 'shield'
  | 'trophy'
  | 'search'
  | 'target'
  | 'flame'
  | 'sparkles';

export interface BadgeDefinition {
  id: BadgeId;
  title: string;
  category: BadgeCategory;
  description: string;
  iconKey: BadgeIconKey;
}

export const BADGE_CATALOG: readonly BadgeDefinition[] = [
  {
    id: 'first-step',
    title: 'Langkah Pertama di Kodepolis',
    category: 'kemahiran',
    description: 'Menyelesaikan minimal 1 langkah pertama di Track 1.',
    iconKey: 'compass',
  },
  {
    id: 'gatekeeper',
    title: 'Penjaga Gerbang',
    category: 'kemahiran',
    description: 'Menuntaskan seluruh 6 fondasi visual di Bab 1 (Gerbang Kodepolis).',
    iconKey: 'door',
  },
  {
    id: 'crud-crafter',
    title: 'Perakit Transaksi',
    category: 'kemahiran',
    description: 'Menuntaskan seluruh misi Bab 2 dan Bab 3 (Pasar Data & Pelabuhan Transaksi).',
    iconKey: 'package',
  },
  {
    id: 'auth-knight',
    title: 'Ksatria Token',
    category: 'kemahiran',
    description: 'Menuntaskan seluruh misi Bab 4 dan Bab 5 (Menara Identitas & Jembatan Kontrak).',
    iconKey: 'key',
  },
  {
    id: 'reliability-guard',
    title: 'Pengawal Traffic',
    category: 'kemahiran',
    description: 'Menuntaskan seluruh misi Bab 7 (Benteng Keandalan).',
    iconKey: 'shield',
  },
  {
    id: 'incident-conqueror',
    title: 'Penakluk Raja Insiden',
    category: 'kemahiran',
    description: 'Menuntaskan seluruh 8 bab (33 langkah) di Track REST API.',
    iconKey: 'trophy',
  },
  {
    id: 'owasp-hunter',
    title: 'Pemburu Celah OWASP',
    category: 'temuan',
    description: 'Menuntaskan seluruh audit keamanan Bab 6 (BOLA, BFLA, & Mass Assignment).',
    iconKey: 'search',
  },
  {
    id: 'precision-shot',
    title: 'Tembakan Presisi',
    category: 'temuan',
    description: 'Meraih minimal 5 penyelesaian dengan bonus percobaan pertama bersih.',
    iconKey: 'target',
  },
  {
    id: 'steady-flame',
    title: 'Ritme Konsisten',
    category: 'temuan',
    description: 'Mencapai streak belajar harian minimal 3 hari.',
    iconKey: 'flame',
  },
  {
    id: 'independent-builder',
    title: 'Mandiri Tanpa Contekan',
    category: 'temuan',
    description: 'Menuntaskan minimal 10 langkah praktik secara mandiri tanpa Isi Contoh.',
    iconKey: 'sparkles',
  },
] as const;

export function getBadgeById(id: string): BadgeDefinition | undefined {
  return BADGE_CATALOG.find((badge) => badge.id === id);
}
