# Panduan Kontribusi (`dev-lab`)

Terima kasih sudah tertarik ikut membangun **Massbim Dev Lab**! Saat ini kontribusi eksternal yang dibuka adalah **tingkat 1**—meliputi perbaikan *typo*, penyempurnaan teks dan kejelasan materi Bahasa Indonesia (termasuk teks naratif pada data misi di `content/rest-api/missions/*.json`), penambahan atau perbaikan artikel blog, serta penyempurnaan glosarium. Kontribusi kode penilai misi (`src/engine/*.ts`) **tidak dibuka** untuk kontributor luar; seluruh misi kini berbentuk data JSON tervalidasi skema Zod di `content/rest-api/missions/*.json` tanpa fungsi TypeScript.

## Cara Berkontribusi

### 1. Laporkan Kendala atau Usulkan Perbaikan Tingkat 1
- Gunakan template Issue yang tersedia di tab **Issues**:
  - **Bug Report** untuk kendala teknis, layout responsif, atau bug tampilan.
  - **Saran Materi & Misi** untuk perbaikan *typo*, kejelasan teks, artikel blog, atau glosarium.
- Untuk diskusi konsep belajar atau tanya jawab umum, gunakan tab **Discussions**.

### 2. Alur Pull Request (PR)
1. *Fork* repositori ini dan buat *branch* baru dari `main`:
   ```bash
   git checkout -b fix/perbaiki-penjelasan-cors
   ```
2. Pastikan perubahan Anda menjaga prinsip desain proyek:
   - Cukup ubah cakupan tingkat 1 (*typo*, teks materi, artikel, atau glosarium) dan jangan mengirim kode penilai misi `.ts` dari luar.
   - Bahasa narasi tetap natural berbahasa Indonesia dengan sapaan "kamu", sedangkan istilah sistem standar industri tetap berbahasa Inggris (*Endpoint, Payload, Header, Status Code, Idempotency-Key*, dll.).
   - Tidak menambahkan *telemetry* palsu, `window.alert`, maupun panggilan `fetch()` ke host eksternal di dalam simulator (*Anti-SSRF*).
3. Jalankan pemeriksaan wajib sebelum membuat PR:
   ```bash
   npm run lint
   npm run build
   npm test
   ```
4. Jelaskan perubahan Anda dengan singkat dan jelas pada template Pull Request.

## Catatan Lisensi Kontribusi

Dengan mengirimkan Pull Request ke repositori ini, Anda menyetujui bahwa:
- Kontribusi kode aplikasi dan komponen dirilis di bawah lisensi **MIT**.
- Kontribusi teks kurikulum, studi kasus misi, glosarium, dan artikel edukasi dirilis di bawah lisensi **CC BY-SA 4.0**.
