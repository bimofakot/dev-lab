import React, { useEffect, useState } from 'react';
import { Copy, Download, RotateCcw, Upload, X } from 'lucide-react';
import { useLab } from '../../context/LabContext';
import { exportProgressJson } from '../../utils/storage';

export function BackupModal() {
  const { isBackupOpen, setBackupOpen, store, importBackup, resetAllProgress, showToast } = useLab();
  const [importText, setImportText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isBackupOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBackupOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isBackupOpen, setBackupOpen]);

  if (!isBackupOpen) return null;

  const handleDownload = () => {
    const data = exportProgressJson(store);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `massbim-dev-lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File cadangan JSON berhasil diunduh.', 'success');
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(exportProgressJson(store));
    showToast('Kode cadangan progres disalin ke clipboard.', 'success');
  };

  const handleImport = () => {
    setError(null);
    const res = importBackup(importText);
    if (!res.ok) {
      setError(res.error ?? 'Gagal mengimpor cadangan.');
      return;
    }
    setImportText('');
    setBackupOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cadangan Progres Lokal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setBackupOpen(false);
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-[#263042] dark:bg-[#131822]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Cadangan Progres Lokal (JSON)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Simpan atau pulihkan progres belajar Anda (massbim_lab_v3) saat berpindah peramban sebelum fitur akun cloud hadir di Rilis 2.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBackupOpen(false)}
            aria-label="Tutup dialog"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1B2230]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-lg bg-[#13529E] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D6FC2] dark:bg-[#1BB3E0] dark:text-slate-950"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Unduh File JSON</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#263042] dark:bg-[#1B2230] dark:text-slate-200"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Salin Kode Cadangan</span>
          </button>
        </div>

        <div className="mt-5 border-t border-slate-200 pt-5 dark:border-[#263042]">
          <label
            htmlFor="backup-import-textarea"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Pulihkan dari Kode / File JSON
          </label>
          <div className="mt-2">
            <input
              type="file"
              accept="application/json"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                file.text().then((txt) => setImportText(txt));
              }}
              className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-200 dark:text-slate-400 dark:file:bg-[#1B2230] dark:file:text-slate-200"
            />
          </div>
          <textarea
            id="backup-import-textarea"
            rows={4}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder='Tempel isi JSON cadangan {"schemaVersion": 3, ...} di sini'
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:border-[#1D6FC2] focus:outline-none dark:border-[#263042] dark:bg-[#0B0E14] dark:text-slate-200"
          />
          {error && (
            <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{error}</p>
          )}
          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleImport}
              disabled={!importText.trim()}
              className="inline-flex items-center gap-2 rounded-lg border border-[#13529E] px-4 py-2 text-xs font-medium text-[#13529E] hover:bg-blue-50 disabled:opacity-40 dark:border-[#22D3EE] dark:text-[#22D3EE] dark:hover:bg-[#1B2230]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Pulihkan Progres</span>
            </button>

            <button
              type="button"
              onClick={() => {
                resetAllProgress();
                setBackupOpen(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Semua Progres</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
