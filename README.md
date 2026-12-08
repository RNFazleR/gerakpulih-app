# GerakPulih: web app demo

App pasien (HP) dan dashboard fisioterapis untuk FP HMI GerakPulih. Dibangun dari ekspor Google Stitch, jalan offline tanpa alat (pakai sensor simulasi), dengan satu tempat jelas buat colok data sensor asli.

Stack: Vite 6 + Tailwind 3 + JavaScript biasa (tanpa framework). Font Inter dan Material Symbols disimpan lokal, jadi bisa demo tanpa internet.

## Cara jalanin

Butuh Node.js 18 ke atas. Semua perintah dijalankan dari folder `gerakpulih-app/`.

```
cd gerakpulih-app
npm install
npm run dev
```

Lalu buka:

- `http://localhost:5173/` halaman awal (link ke kedua app, alur demo, tombol reset data)
- `http://localhost:5173/pasien/` app pasien (paling enak pakai mode HP di DevTools, lebar 390 sampai 430 px)
- `http://localhost:5173/dashboard/` dashboard fisioterapis

Buka di HP lewat WiFi yang sama: jalankan `npm run dev`, lihat alamat "Network" di terminal (misal `http://192.168.1.5:5173/pasien/`). Catatan: Web Serial dan Web Bluetooth cuma jalan di `localhost` atau `https`, jadi buat colok alat asli dari HP perlu https (atau tes dari laptop dulu).

Versi jadi (tanpa Node waktu demo):

```
npm run build
npx serve dist        # atau: cd dist && python -m http.server 8000
```

Folder `dist/` sudah ikut tersimpan hasil build terakhir.

## Alur demo (tanpa alat)

1. Buka app pasien dan dashboard di dua tab berdampingan.
2. App pasien: Beranda, Mulai latihan, Pasang Alat (kalibrasi 3 detik), Sesi Latihan. Sudut lutut bergerak sendiri dari sensor simulasi dan repetisi terhitung.
3. Tombol bulat ikon `tune` di kiri bawah app pasien (di layar tanpa nav: tab kecil di tepi kiri) membuka Panel demo: pilih skenario "terlalu cepat", "kurang dalam", "nyeri", putus koneksi, atau geser sudut manual. Ada juga +1 repetisi dan selesaikan set biar cepat.
4. Lapor nyeri (0 sampai 10), lalu Ringkasan. Hasil sesi langsung muncul di dashboard (Detail Pak Hendra).
5. Dashboard: Daftar Pasien, Detail, Atur Program, ubah target, Simpan. Balik ke app pasien: Beranda menampilkan banner program baru dan target ikut berubah.
6. Mau ulang dari awal: tombol "Reset data demo" di halaman awal.

Tambahkan `?demo=0` di URL app pasien untuk menyembunyikan panel Demo (misal waktu presentasi).

## Struktur folder

```
index.html, pasien/index.html, dashboard/index.html   halaman (multi-page Vite)
src/
  data/dummy.js        SEMUA data dummy: 7 pasien, program, riwayat sudut, kepatuhan, nyeri
  logic/config.js      angka yang bisa disetel (ambang repetisi, pita nyeri, aturan status)
  logic/repCounter.js  penghitung repetisi dari aliran sudut lutut
  logic/rules.js       aturan status pasien di dashboard (tanpa AI, berbasis aturan)
  lib/store.js         state demo di localStorage, sinkron antar tab
  sensor/              sumber data sensor (lihat di bawah)
  components/          header, nav, gauge sudut, diagram kaki (pasien); topbar, grafik (dashboard)
  pasien/screens/      Beranda, Pasang Alat, Sesi, Lapor Nyeri, Ringkasan, Riwayat
  dashboard/screens/   Daftar Pasien, Detail Pasien, Atur Program, Program Tersimpan
```

## Colok sensor asli

Semua sumber sensor punya bentuk yang sama (`connect`, `disconnect`, `calibrate`, `onSample`, `onStatus`), jadi layar tidak perlu diubah.

- `src/sensor/protocol.js` fungsi `parseLine()`. Menerima format Serial Plotter dari kode uji (`paha:10.0,betis:77.3,lutut:67.3`) dan format ringkas (`a=67.3;r=6;b=80;ev=nyeri`). Kalau firmware ganti format, cukup ubah di sini.
- `src/sensor/serialSensor.js` USB serial (Web Serial, Chrome desktop, 115200 baud). Kirim `p` otomatis biar firmware masuk mode plotter, kalibrasi kirim `c` dan nunggu baris `>> Kalibrasi selesai`. Ini paling cepat buat tes alat sekarang.
- `src/sensor/bleSensor.js` Bluetooth LE (Web Bluetooth). Ini titik colok utama untuk versi akhir. UUID di `BLE_CONFIG` masih CONTOH (Nordic UART), samakan dengan firmware begitu BLE-nya dibuat.
- `src/sensor/mockSensor.js` simulasi 20 Hz yang dipakai demo.
- WebSocket belum dibuat. Kalau mau lewat WiFi, bikin `wsSensor.js` dengan pola yang sama dan daftarkan di `src/sensor/index.js`.

Pilih sumber lewat panel Demo di app pasien.

## Yang masih dummy atau belum

- Semua pasien, riwayat, kepatuhan, dan nyeri di dashboard dummy. Data pasien selain Pak Hendra digenerate.
- Belum ada backend atau login. "Terkirim ke fisioterapis" artinya disimpan di localStorage browser yang sama.
- Cuma heel slide yang punya logika hitung. SLR dan sit-to-stand tampil di daftar tapi belum dihitung.
- Ambang repetisi (mulai di atas 30°, selesai di bawah 15°, minimal 1,5 detik, toleransi 3° dari target) dan teks pita nyeri "sedang" (4 sampai 6) masih tebakan. Ubah di `src/logic/config.js`, cek ke dosen atau fisioterapis.
- Belum ada layar khusus "kalibrasi gagal". Status sensor putus sudah ada.
- Target dari dashboard belum dikirim ke alat (`setTarget` di BLE sudah kirim `t=N`, tinggal firmware-nya).
- Firmware belum punya BLE. Sambung ulang otomatis (5 kali, jeda 3 detik) cuma untuk sumber Bluetooth.
- Kalibrasi lewat USB: kalau 5 detik tidak ada balasan `>> Kalibrasi selesai`, dianggap berhasil (firmware sekarang belum selalu membalas, lihat RENCANA_SENSOR.md).

## Beda dari desain / rencana awal

- PRD di Racik Plan menyebut React. Di sini pakai JavaScript biasa sesuai README ini, supaya ringan dan gampang dibaca. Salinan PRD ada di `plan/PRD.md`.
- Tanggal demo 26 November 2026 itu hari Kamis, jadi Beranda menulis "Kamis" (di Stitch tertulis "Rabu").
- Langkah strap di Pasang Alat bisa diketuk untuk menandai selesai. Tombol kalibrasi baru aktif setelah kedua strap ditandai dan alat tersambung.
- Hasil review UI/UX (`../review-uiux-webapp.md`, 12 temuan, semua sudah diperbaiki):
  - Kalau sesi dihentikan karena nyeri tinggi (7 ke atas), Ringkasan dibuka dengan kotak nyeri, saran, dan "Fisioterapis sudah diberi tahu". Sudut dan repetisi jadi daftar kecil, tanpa chip "lebih jauh dari kemarin" dan bar progres.
  - Atur Program di bawah lebar 1024 px (tablet) tampil sebagai kartu per latihan, bukan tabel.
  - Beranda: "target 90°" pindah ke bawah "3 × 10" supaya deskripsi Heel slide muat satu baris.
  - Aksesibilitas: garis fokus teal di semua tombol, satu `h1` per layar, pesan galat Atur Program ditautkan ke field-nya, tautan kembali dashboard 44 px, elemen yang difokus tidak tertutup header/nav, transisi mati kalau `prefers-reduced-motion` aktif.
  - Panel demo jadi dialog modal: Esc menutup, fokus terkunci di dalam panel, tab tepi bisa diketuk di area 44 px.

## Sudah dites

- `tests/smoke.mjs`: 46 cek lulus.
- Di browser (Chrome, mode HP 375 px dan desktop): Pasang Alat dan kalibrasi, Sesi dengan hitungan otomatis dari simulasi, skenario terlalu cepat, istirahat antar set, lapor nyeri lalu lanjut, Ringkasan, Riwayat, Daftar Pasien, Detail, Atur Program, Program Tersimpan, banner program baru di Beranda, dan sinkron antar tab tanpa reload.
- Setelah perbaikan UI/UX: Ringkasan setelah nyeri 7 (375 px), Atur Program di 768 px dan 1280 px (tidak geser ke samping, galat terbaca), fokus keyboard di tombol utama, panel demo (Tab berputar, Esc).
- Belum: pembaca layar sungguhan (TalkBack/NVDA), HP Android asli, mode lanskap.

## Tes cepat

`tests/smoke.mjs` ngecek penghitung repetisi, parser sensor, aturan status, simpan program, dan render semua layar tanpa browser:

```
npm install --no-save jsdom
node tests/smoke.mjs .
```
