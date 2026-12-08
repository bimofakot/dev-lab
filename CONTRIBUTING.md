# Panduan Kontribusi (`dev-lab`)

Terima kasih sudah tertarik ikut membangun **Massbim Dev Lab**! Baik perbaikan typo, peningkatan kejelasan materi Bahasa Indonesia, penambahan assertion misi, maupun perbaikan UI/aksesibilitas sangat kami hargai.

## Cara Berkontribusi

### 1. Laporkan Kendala atau Usulkan Materi
- Gunakan template Issue yang tersedia di tab **Issues**:
  - **Bug Report** untuk kendala teknis, layout responsif, atau error simulator.
  - **Saran Materi & Misi** untuk perbaikan skenario, typo glosarium, atau usulan kasus uji baru.
- Untuk diskusi konsep belajar atau tanya jawab umum, gunakan tab **Discussions**.

### 2. Alur Pull Request (PR)
1. *Fork* repositori ini dan buat *branch* baru dari `main`:
   ```bash
   git checkout -b fix/perbaiki-penjelasan-cors
   ```
2. Pastikan perubahan Anda menjaga prinsip desain proyek:
   - Bahasa narasi tetap natural berbahasa Indonesia, dengan istilah sistem standar industri tetap berbahasa Inggris (*Endpoint, Payload, Header, Status Code, Idempotency-Key*, dll.).
   - Tidak menambahkan *telemetry* palsu, `window.alert`, maupun panggilan `fetch()` ke host eksternal di dalam simulator (*Anti-SSRF*).
3. Jalankan pemeriksaan wajib sebelum membuat PR:
   ```bash
   npm run lint
   npm run build
   ```
4. Jelaskan perubahan Anda dengan singkat dan jelas pada template Pull Request.

## Catatan Lisensi Kontribusi

Dengan mengirimkan Pull Request ke repositori ini, Anda menyetujui bahwa:
- Kontribusi kode aplikasi dan komponen dirilis di bawah lisensi **MIT**.
- Kontribusi teks kurikulum, studi kasus misi, glosarium, dan artikel edukasi dirilis di bawah lisensi **CC BY-SA 4.0**.
