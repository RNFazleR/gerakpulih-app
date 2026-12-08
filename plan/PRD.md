# GerakPulih — PRD

> Disalin dari Racik Plan (plan "GerakPulih", https://claude.ai/artifact/GsHx1PiCFh3SyVejAkhMeZ) pada 8 Des 2026.
> Catatan implementasi: web app di folder ini memakai **Vite + Tailwind + JavaScript biasa (tanpa React)**
> sesuai README.md tim, bukan Vite + React seperti tertulis di bagian Stack. Data dummy ada di
> `src/data/dummy.js` (bukan `data/dummy.json`).

> **Konteks:** Prototipe demo (FP HMI Team 4) · **Tipe:** backend · **Stack:** Vite + React (web app) · Firmware ESP32-S3 + BLE · Data dummy JSON · Alat wearable + HP Android (Chrome)

## 1. Ringkasan Produk
GerakPulih adalah asisten rehabilitasi lutut di rumah berbasis sensor gerak wearable. Dua IMU di paha dan betis membaca sudut lutut dan jumlah repetisi saat pasien latihan. ESP32-S3 langsung memberi feedback lewat getaran dan LED, sementara aplikasi di HP memberi panduan suara. Ringkasan tiap sesi masuk ke dashboard fisioterapis, yang bisa menyesuaikan program dari jauh. Ini natural interface: pasien cukup bergerak, alat yang menjawab, tanpa harus menyentuh layar.

## 2. Masalah & Pengguna
- **Pasien rehab lutut pasca-operasi** (misalnya ACL atau penggantian lutut): sebagian besar latihan dilakukan di rumah tanpa pendampingan. Pasien ragu sudut tekukannya sudah cukup, lupa urutan latihan, dan latihan sering tidak rutin.
- **Fisioterapis**: tidak punya data objektif soal kepatuhan dan capaian pasien di antara jadwal kontrol, padahal penyesuaian program tetap harus diputuskan klinisi.
- **Konteks:** jumlah fisioterapis terbatas, pasien jauh dari klinik, dan materi latihan yang ada (video, brosur) satu arah sehingga tidak bisa menilai gerakan.

## 3. Tujuan & Ukuran Keberhasilan
- Sudut lutut terbaca dengan selisih kurang dari 5° dibanding goniometer pada uji di kelas.
- Feedback getar keluar kurang dari 1 detik setelah sudut target tercapai.
- Pasien bisa menyelesaikan satu sesi latihan tanpa menyentuh layar setelah kalibrasi.
- Skor SUS aplikasi pasien dan dashboard fisioterapis minimal 68 pada usability testing.

## 4. Fitur
### Fase 1 — Prototipe FP
**Alat Wearable & Kalibrasi (P0)** — membaca sudut lutut dari 2 IMU dan menyetel posisi nol.
- 2 BNO055 di sisi luar paha dan betis lewat I2C (cadangan UART, opsi hemat 2× MPU6050)
- Kalibrasi kaki lurus 3 detik = 0°
- Sampling 100 Hz, sudut lutut = θ betis − θ paha − θ offset
- *Selesai bila:* sudut lutut tampil stabil dan selisihnya < 5° dari goniometer.

**Feedback Multimodal (P0)** — memberi tahu pasien tanpa harus melihat layar.
- Motor getar koin 10 mm lewat transistor + dioda flyback, PWM dari ESP32-S3
- Pola: 1× pendek target tercapai, 2× pendek terlalu cepat, 1× panjang set selesai
- LED status dan panduan suara di aplikasi
- *Selesai bila:* tiap kejadian memunculkan pola getar dan suara yang benar.

**Aplikasi Pasien (P0)** — menjalankan sesi latihan dari HP.
- Beranda latihan hari ini, pasang & kalibrasi alat, sesi latihan dengan gauge sudut dan hitungan repetisi
- Lapor nyeri skala 0–10 lewat tombol besar atau ketuk alat 2×
- Ringkasan sesi dan riwayat 7 hari
- *Selesai bila:* satu sesi heel slide 10 repetisi bisa diselesaikan dan tersimpan.

**Dashboard Fisioterapis (P1)** — memantau pasien dan mengatur program.
- Daftar pasien diurutkan dari yang paling perlu perhatian, dengan alasan tertulis
- Detail pasien: tren sudut maksimal 14 hari, kalender kepatuhan, laporan nyeri
- Atur program: set, repetisi, sudut target per latihan
- *Selesai bila:* fisioterapis bisa mengubah program dan perubahan muncul di aplikasi pasien.

**Usability Testing (P1)** — mengevaluasi interface dengan pengguna.
- Skenario tugas untuk peran pasien dan fisioterapis
- Kuesioner SUS dan catatan masalah usability
- *Selesai bila:* minimal 5 responden menyelesaikan skenario dan skor SUS terhitung.

### Fase 2 — Setelah FP
**Sinkron Cloud & Notifikasi (P2)** — data sesi asli terkirim ke server dan fisioterapis dapat notifikasi kalau pasien 3 hari tidak latihan atau nyeri naik.

**Sensor EMG (P2)** — menambah sensor aktivitas otot untuk latihan penguatan.

## 5. Alur Pengguna Utama
1. Pasien memasang strap di paha dan betis, lalu menyalakan alat; LED berkedip sampai tersambung ke aplikasi lewat BLE.
2. Pasien meluruskan kaki 3 detik; getaran pendek menandakan kalibrasi selesai.
3. Aplikasi menyebutkan latihan dan target (misalnya heel slide 10×, tekuk sampai 90°).
4. Pasien bergerak; tiap sudut target tercapai, alat bergetar sekali dan aplikasi menyebut hitungannya.
5. Kalau nyeri, pasien mengetuk alat 2× atau menekan tombol Nyeri; sesi dijeda dan nyeri dicatat.
6. Sesi selesai, ringkasan (sudut maksimal, repetisi, nyeri) tersimpan dan muncul di dashboard fisioterapis.
7. Fisioterapis meninjau tren dan kepatuhan, lalu menaikkan, mempertahankan, atau menurunkan program.

## 6. Data Schema
| Entitas | Kolom utama |
|---|---|
| patients | id, nama, usia, kasus, minggu_rehab, level_prioritas, alasan |
| programs | patient_id, latihan, set, repetisi, sudut_target |
| sessions | id, patient_id, tanggal, latihan, repetisi, sudut_maks, nyeri |
| live_reading (BLE) | sudut_lutut, kecepatan_deg_s, repetisi, status_alat, baterai |

Data realtime: sudut lutut, repetisi, kecepatan gerak, status alat. Data dummy: profil pasien, program, riwayat sesi beberapa minggu, catatan fisioterapis.

## 7. Arsitektur & Tech Stack
```mermaid
flowchart LR
  Pasien -- gerakan lutut --> IMU[2x IMU BNO055]
  IMU -- I2C --> MCU[ESP32-S3]
  MCU -- PWM --> Akt[Motor getar + LED]
  Akt -- getaran --> Pasien
  MCU -- BLE --> App[Aplikasi pasien]
  App -- suara & layar --> Pasien
  App -- ringkasan sesi --> Dash[Dashboard fisioterapis]
  Dash -- program latihan --> App
  Fisio[Fisioterapis] --> Dash
```
I2C dipilih karena datanya kecil (sekitar 20 kbit/s untuk 2 IMU di 100 Hz) dan cukup 4 kabel melewati lutut; BNO055 juga tidak punya SPI. Firmware memakai ESP-IDF 5.3.2 ke atas karena I2C BNO055 bekerja lebih baik dengan versi itu. Aplikasi dibuat sebagai web app (Vite + React) supaya satu kode untuk HP pasien dan laptop fisioterapis; dashboard memakai data dummy JSON di tahap prototipe.

## Di Luar Cakupan
- Diagnosis atau klaim sebagai alat medis bersertifikat
- Sendi selain lutut
- AI yang mengubah program latihan tanpa persetujuan fisioterapis
- Integrasi dengan sistem rumah sakit atau BPJS

## Changelog
- v1.0 — PRD awal dari ide dan 5 jawaban klarifikasi (hasil diskusi FP HMI Team 4).
