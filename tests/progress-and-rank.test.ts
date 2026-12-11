import { describe, expect, it } from 'vitest';
import {
  applyItemCompletion,
  calculateAwardedXp,
  countCompletedChapters,
  diffLocalDays,
  getLocalDateKey,
  getTrackRank,
  importProgressJson,
  reconcileStreakForToday,
  recordDailyStreakActivity,
} from '../src/utils/storage';
import type { CompletedProgressRecord } from '../src/types/lab';

describe('XP 10/20/30, Bonus Percobaan Pertama (+5), dan Isi Contoh', () => {
  it('menghitung XP dasar 10/20/30, bonus +5 percobaan pertama, dan setengah XP untuk Isi Contoh', () => {
    expect(calculateAwardedXp({ baseXp: 10, isFirstTry: true, usedQuickFill: false })).toMatchObject({
      xp: 15,
      firstTryBonus: true,
      usedQuickFill: false,
    });
    expect(calculateAwardedXp({ baseXp: 20, isFirstTry: false, usedQuickFill: false })).toMatchObject({
      xp: 20,
      firstTryBonus: false,
      usedQuickFill: false,
    });
    expect(calculateAwardedXp({ baseXp: 30, isFirstTry: true, usedQuickFill: false })).toMatchObject({
      xp: 35,
      firstTryBonus: true,
    });
    expect(calculateAwardedXp({ baseXp: 20, isFirstTry: true, usedQuickFill: true })).toMatchObject({
      xp: 10,
      firstTryBonus: false,
      usedQuickFill: true,
    });
  });

  it('mengizinkan klaim selisih satu kali saat mengulang mandiri setelah Isi Contoh tanpa klaim ganda', () => {
    const initial: Record<string, CompletedProgressRecord> = {};

    // Pertama selesai dengan Isi Contoh pada misi 20 XP -> 10 XP
    const first = applyItemCompletion(initial, 'misi-3.1', 20, {
      isFirstTry: true,
      usedQuickFill: true,
      completedAt: '2026-12-10T10:00:00.000Z',
    });
    expect(first.addedXp).toBe(10);
    expect(first.awardedXp).toBe(10);
    expect(first.nextCompletedItems['rest-api:misi-3.1'].usedQuickFill).toBe(true);

    // Diulang lagi masih pakai Isi Contoh -> 0 XP tambahan
    const repeatQuickFill = applyItemCompletion(first.nextCompletedItems, 'misi-3.1', 20, {
      isFirstTry: true,
      usedQuickFill: true,
    });
    expect(repeatQuickFill.addedXp).toBe(0);
    expect(repeatQuickFill.upgradedFromQuickFill).toBe(false);

    // Diulang mandiri tanpa Isi Contoh -> naik ke penuh dasar 20 XP (+10 XP selisih, tanpa bonus +5)
    const upgraded = applyItemCompletion(first.nextCompletedItems, 'misi-3.1', 20, {
      isFirstTry: true,
      usedQuickFill: false,
      completedAt: '2026-12-10T10:05:00.000Z',
    });
    expect(upgraded.upgradedFromQuickFill).toBe(true);
    expect(upgraded.addedXp).toBe(10);
    expect(upgraded.awardedXp).toBe(20);
    expect(upgraded.firstTryBonus).toBe(false);
    expect(upgraded.nextCompletedItems['rest-api:misi-3.1'].usedQuickFill).toBe(false);

    // Diulang mandiri lagi kedua kali -> tidak ada tambahan XP lagi
    const secondClean = applyItemCompletion(upgraded.nextCompletedItems, 'misi-3.1', 20, {
      isFirstTry: true,
      usedQuickFill: false,
    });
    expect(secondClean.addedXp).toBe(0);
    expect(secondClean.awardedXp).toBe(20);
  });

  it('tidak pernah menurunkan XP progres lama (mis. cadangan lama bernilai 75 XP)', () => {
    const legacyCompleted: Record<string, CompletedProgressRecord> = {
      'rest-api:misi-3.1': {
        xp: 75,
        completedAt: '2026-12-01T00:00:00.000Z',
        usedQuickFill: true,
      },
    };
    const res = applyItemCompletion(legacyCompleted, 'misi-3.1', 20, {
      isFirstTry: true,
      usedQuickFill: false,
    });
    expect(res.awardedXp).toBe(75);
    expect(res.addedXp).toBe(0);
    expect(res.nextCompletedItems['rest-api:misi-3.1'].xp).toBe(75);
  });
});

describe('Kompatibilitas mundur cadangan JSON massbim_lab_v3', () => {
  it('menerima file cadangan pra-fitur-004 tanpa field trackRanks/streak dan menjaga XP lama', () => {
    const legacyBackup = JSON.stringify({
      schemaVersion: 3,
      curriculumVersion: '2.0.0',
      theme: 'dark',
      completedItems: {
        'rest-api:bab1-01': { xp: 30, completedAt: '2026-12-05T08:00:00.000Z' },
        'rest-api:foundation-02': { xp: 35, completedAt: '2026-12-05T08:10:00.000Z' },
      },
      requestHistory: [],
      variables: {
        base_url: 'https://api.sandbox.massbim.my.id',
      },
    });

    const parsed = importProgressJson(legacyBackup);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.store.completedItems['rest-api:bab1-01'].xp).toBe(30);
      expect(parsed.store.completedItems['rest-api:bab1-03'].xp).toBe(35);
      expect(parsed.store.streak).toMatchObject({
        currentStreak: 0,
        freezesRemaining: 2,
      });
      expect(parsed.store.trackRanks?.['rest-api']).toBe(0);
    }
  });
});

describe('Pangkat progresif per materi (Pendatang sampai Arsitek)', () => {
  const sampleChapters = [
    ['bab1-01', 'bab1-02'],
    ['misi-2.1'],
    ['misi-3.1'],
    ['misi-4.1'],
    ['misi-5.1'],
    ['misi-6.1'],
    ['misi-7.1'],
    ['misi-8.1'],
  ];

  it('menghitung jumlah bab selesai hanya bila seluruh item di bab tuntas', () => {
    const partial: Record<string, CompletedProgressRecord> = {
      'rest-api:bab1-01': { xp: 10, completedAt: '2026-12-10T00:00:00Z' },
      'rest-api:misi-2.1': { xp: 10, completedAt: '2026-12-10T00:00:00Z' },
    };
    expect(countCompletedChapters(partial, sampleChapters)).toBe(1);
  });

  it('memetakan 0..8 bab tuntas ke Pendatang..Arsitek dan tidak pernah turun di bawah storedHighestTier', () => {
    expect(getTrackRank(0, 8).title).toBe('Pendatang');
    expect(getTrackRank(1, 8).title).toBe('Penjelajah');
    expect(getTrackRank(3, 8).title).toBe('Perakit');
    expect(getTrackRank(5, 8).title).toBe('Penguji');
    expect(getTrackRank(7, 8).title).toBe('Penjaga');
    expect(getTrackRank(8, 8).title).toBe('Arsitek');
    expect(getTrackRank(8, 8).nextTitle).toBeNull();

    // Meski completedChapters berkurang (mis. ada bab baru di masa depan), pangkat tidak pernah turun
    const locked = getTrackRank(2, 8, 3);
    expect(locked.tier).toBe(3);
    expect(locked.title).toBe('Penguji');
  });
});

describe('Streak harian lokal & Streak Freeze', () => {
  it('memformat tanggal kalender lokal dan menghitung selisih hari dengan tepat', () => {
    expect(getLocalDateKey(new Date(2026, 11, 11, 23, 59, 0))).toBe('2026-12-11');
    expect(diffLocalDays('2026-12-10', '2026-12-11')).toBe(1);
    expect(diffLocalDays('2026-12-10', '2026-12-13')).toBe(3);
  });

  it('menaikkan streak 1x per hari, memakai maksimal 2 Streak Freeze, dan mempertahankan longestStreak', () => {
    const day1 = recordDailyStreakActivity(undefined, '2026-12-01');
    expect(day1).toMatchObject({ currentStreak: 1, longestStreak: 1, freezesRemaining: 2 });

    // Aktivitas kedua di hari yang sama tidak menggandakan streak
    const sameDay = recordDailyStreakActivity(day1, '2026-12-01');
    expect(sameDay.currentStreak).toBe(1);

    // Hari berikutnya aktif
    const day2 = recordDailyStreakActivity(sameDay, '2026-12-02');
    expect(day2).toMatchObject({ currentStreak: 2, longestStreak: 2, freezesRemaining: 2 });

    // Melewatkan 1 hari (2026-12-03), kembali pada 2026-12-04 -> pakai 1 freeze, streak lanjut ke 3
    const afterReconcile = reconcileStreakForToday(day2, '2026-12-04');
    expect(afterReconcile).toMatchObject({
      currentStreak: 2,
      freezesRemaining: 1,
      lastActiveDate: '2026-12-03',
    });

    // Rekonsiliasi ulang di hari yang sama tidak boleh memakan freeze kedua kali
    const doubleCheck = reconcileStreakForToday(afterReconcile, '2026-12-04');
    expect(doubleCheck.freezesRemaining).toBe(1);

    const day4 = recordDailyStreakActivity(doubleCheck, '2026-12-04');
    expect(day4).toMatchObject({
      currentStreak: 3,
      longestStreak: 3,
      freezesRemaining: 1,
      lastActiveDate: '2026-12-04',
    });

    // Melewatkan 3 hari (sisa freeze cuma 1) -> streak ter-reset ke 0 saat rekonsiliasi, longestStreak tetap 3
    const broken = reconcileStreakForToday(day4, '2026-12-08');
    expect(broken.currentStreak).toBe(0);
    expect(broken.longestStreak).toBe(3);

    // Aktivitas baru setelah putus mulai dari 1, longestStreak tetap 3
    const restarted = recordDailyStreakActivity(broken, '2026-12-08');
    expect(restarted.currentStreak).toBe(1);
    expect(restarted.longestStreak).toBe(3);
  });

  it('mengisi ulang 1 Streak Freeze setiap kelipatan 7 hari streak hingga batas maksimal 2', () => {
    let state = recordDailyStreakActivity(
      { currentStreak: 6, longestStreak: 6, lastActiveDate: '2026-12-06', freezesRemaining: 0 },
      '2026-12-07'
    );
    expect(state.currentStreak).toBe(7);
    expect(state.freezesRemaining).toBe(1);

    // Pastikan tidak melebihi batas 2
    state = recordDailyStreakActivity(
      { currentStreak: 13, longestStreak: 13, lastActiveDate: '2026-12-13', freezesRemaining: 2 },
      '2026-12-14'
    );
    expect(state.currentStreak).toBe(14);
    expect(state.freezesRemaining).toBe(2);
  });
});
