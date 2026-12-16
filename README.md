# GerakPulih: web app demo

App pasien (HP) dan dashboard fisioterapis untuk FP HMI GerakPulih. Dibangun dari ekspor Google Stitch, jalan offline tanpa alat (pakai sensor simulasi), dengan satu tempat jelas buat colok data sensor asli.

Stack: Vite 6 + Tailwind 3 + JavaScript biasa (tanpa framework). Font Inter dan Material Symbols disimpan lokal, jadi bisa demo tanpa internet.

## Coba langsung (tanpa install)

Versi online: **https://rnfazler.github.io/gerakpulih-app/** (app pasien di `/pasien/`, dashboard di `/dashboard/`). Dipasang otomatis oleh GitHub Actions (`.github/workflows/pages.yml`) setiap ada push ke `main`, setelah tes lulus. Karena https, USB Serial dan Bluetooth dari Chrome juga jalan di sini. Datanya sama dengan app lain (Firestore yang sama).

## Dokumentasi

Dokumentasi proyek di Google Drive kelompok: **https://drive.google.com/drive/folders/1jGAzrjN3efnysTtQjvnI-H8ZyIfzHXgw**

Isinya: video UI app pasien, video dashboard fisioterapis, video `IMG_6715.MOV`, PDF Progress Checkpoint, dan ekspor desain Google Stitch.

## Cara jalanin

Butuh Node.js 18 ke atas (untuk `npm test` perlu Node 22.15 ke atas karena jsdom). Semua perintah dijalankan dari folder `gerakpulih-app/`.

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

## APK Android + alat lewat Bluetooth

App pasien juga dibungkus jadi APK pakai Capacitor (folder `android/`). Di APK, Bluetooth jalan lewat plugin `@capacitor-community/bluetooth-le`, jadi tidak perlu https. Butuh HP Android (iPhone tidak bisa).

1. **Upload firmware BLE** `firmware/gerakpulih_ble/gerakpulih_ble.ino` ke ESP32-S3 lewat Arduino IDE (board "ESP32S3 Dev Module", port UART). Perlu paket board esp32 **versi 4.x** (pustaka BLE baru, kelas `BLEStream`); di versi 3.x tidak bisa dikompilasi. Perilaku LED, buzzer, tombol, dan Serial sama dengan versi sebelumnya, cuma ditambah Bluetooth bernama `GerakPulih`.
2. **Build APK** (perlu Android Studio terpasang, JDK-nya dipakai Gradle):

   ```
   npm run build
   npx cap sync android
   cd android
   gradlew assembleDebug        # JAVA_HOME = C:\Program Files\Android\Android Studio\jbr
   ```

   Hasilnya `android/app/build/outputs/apk/debug/app-debug.apk`. Bisa juga buka folder `android/` di Android Studio lalu Build > Build APK.
3. **Pasang di HP**: kirim file APK ke HP, buka, izinkan "pasang dari sumber tidak dikenal".
4. **Sambungkan**: buka app, Panel demo > Sumber sensor > **Bluetooth**, izinkan akses Bluetooth/lokasi, pilih `GerakPulih`. Alat harus menyala dan tidak sedang tersambung ke HP lain.

## Sinkron HP <-> laptop (Firebase)

Semua data demo (program, sesi, laporan nyeri) disimpan juga di Firestore project `gerakpulih` (satu dokumen `gerakpulih/demo`), jadi sesi dan nyeri dari app HP langsung muncul di dashboard laptop, dan program yang diubah di dashboard langsung sampai ke HP. Butuh internet di kedua perangkat. Status sinkron terlihat di Panel demo ("Tersinkron online dengan dashboard"). "Reset data demo" mengosongkan data di semua perangkat.

- Konfigurasi di `src/data/firebaseConfig.js`. Kosongkan `apiKey` untuk kembali ke mode offline (data cuma di perangkat itu).
- Kode di `src/lib/cloud.js` (Firestore) dan `src/lib/store.js` (antrean kirim, coba ulang tiap 5 detik kalau offline). Perubahan dikirim lewat transaksi, jadi HP dan laptop yang menyimpan bersamaan tidak saling menimpa.
- Aturan Firestore membuka dokumen demo itu untuk siapa saja (tanpa login). Cuma untuk data dummy, jangan isi data pasien asli.

Isi database di Firebase Console (16 Des 2026). Field `json` berisi seluruh data demo dalam bentuk teks JSON, `diubah` adalah waktu server saat terakhir ada perubahan:

![Firestore, tampilan panel: koleksi gerakpulih, dokumen demo](docs/screenshots/firestore-panel.jpg)

![Firestore, Query builder: dokumen demo dengan kolom diubah dan json](docs/screenshots/firestore-query.jpg)

## Alur demo (tanpa alat)

1. Buka app pasien dan dashboard di dua tab berdampingan.
2. App pasien: Beranda, Mulai latihan, Pasang Alat (kalibrasi 3 detik), Sesi Latihan. Sudut lutut bergerak sendiri dari sensor simulasi dan repetisi terhitung.
3. Tombol bulat ikon `tune` di kiri bawah app pasien (di layar tanpa nav: tab kecil di tepi kiri) membuka Panel demo: pilih skenario "terlalu cepat", "kurang dalam", "nyeri", putus koneksi, atau geser sudut manual. Ada juga +1 repetisi dan selesaikan set biar cepat.
4. Lapor nyeri (0 sampai 10), lalu Ringkasan. Hasil sesi langsung muncul di dashboard (Detail Pak Hendra).
5. Dashboard: Daftar Pasien, Detail, Atur Program, ubah target (boleh tambah pesan untuk pasien), Simpan. Balik ke app pasien: Beranda menampilkan banner program baru dan target ikut berubah.
   Di Detail: klik hari di kalender atau titik grafik untuk rincian sesi, tombol Hubungi untuk mencatat tindak lanjut, dan kolom catatan fisioterapis.
6. Mau ulang dari awal: tombol "Reset data demo" di halaman awal.

Tambahkan `?demo=0` di URL app pasien untuk menyembunyikan panel Demo (misal waktu presentasi).

## Dashboard fisioterapis

Disusun ulang setelah review dari sudut pandang fisioterapis (`../review-fisioterapis-dashboard.md`, 14 Des 2026):

- **Daftar Pasien:** urut dari yang paling perlu perhatian. Kolom status, alasan, sudut/target (heel slide), nyeri terakhir, kepatuhan minggu ini + tanggal latihan terakhir. Pill merah "Laporan baru" sampai Detail dibuka. Chip filter termasuk "sudah ditangani".
- **Aturan status** (`src/logic/rules.js`, angka di `src/logic/config.js`): nyeri ≥7 dalam 3 hari atau 3 hari tidak latihan → Perlu dihubungi; nyeri naik, sesi dihentikan karena nyeri, data sudut tidak wajar (di luar 0–150° atau loncat >25°), atau sudut turun → Perhatian. Setelah fisioterapis mencatat "sudah dihubungi", status jadi "Sudah ditangani" sampai ada kejadian baru.
- **Detail Pasien:** saran sistem (tanda bahaya disebut dulu), tanggal operasi + minggu, kapan data alat terakhir masuk + kalibrasi, grafik sudut per sesi (tooltip sudut/repetisi/nyeri, titik tidak wajar abu-abu), grafik nyeri per hari, kartu "Lurus terbaik (ekstensi)", kalender kepatuhan (sesi dihentikan ditandai amber), log nyeri, riwayat tindak lanjut, riwayat perubahan program, catatan fisioterapis. Klik hari/titik → rincian sesi (jam, set, repetisi, gerakan terlalu cepat/kurang dalam, nyeri, alat).
- **Hubungi:** nomor telepon (nomor **contoh** 0812-0000-00xx), salin nomor, pilih hasil + catatan.
- **Atur Program:** set, repetisi, target sudut (dengan keterangan artinya), pesan untuk pasien.

## Struktur folder

```
index.html, pasien/index.html, dashboard/index.html   halaman (multi-page Vite)
src/
  data/dummy.js        SEMUA data dummy: 7 pasien, program, riwayat sudut, kepatuhan, nyeri
  logic/config.js      angka yang bisa disetel (ambang repetisi, pita nyeri, aturan status)
  logic/repCounter.js  penghitung repetisi dari aliran sudut lutut
  logic/rules.js       aturan status pasien di dashboard (tanpa AI, berbasis aturan)
  lib/store.js         state demo di localStorage, sinkron antar tab dan (kalau Firebase diisi) antar perangkat
  lib/cloud.js         sinkron online lewat Firestore
  sensor/              sumber data sensor (lihat di bawah)
  components/          header, nav, gauge sudut, diagram kaki (pasien); topbar, grafik (dashboard)
  pasien/screens/      Beranda, Pasang Alat, Sesi, Lapor Nyeri, Ringkasan, Riwayat
  dashboard/screens/   Daftar Pasien, Detail Pasien, Atur Program, Program Tersimpan
```

## Colok sensor asli

Semua sumber sensor punya bentuk yang sama (`connect`, `disconnect`, `calibrate`, `onSample`, `onStatus`), jadi layar tidak perlu diubah.

- `src/sensor/protocol.js` fungsi `parseLine()`. Menerima baris status firmware GerakPulih (`Lutut: 42.0 deg | Target: 40 | ...`, 2× per detik), format Serial Plotter dari kode uji lama (`paha:10.0,betis:77.3,lutut:67.3`), dan format ringkas (`a=67.3;r=6;b=80;ev=nyeri`). Baris `>> NYERI ke-…` dari tombol nyeri alat jadi `ev=nyeri` (layar Lapor Nyeri terbuka), baris `IMU …: TIDAK TERDETEKSI` jadi pesan status. Kalau firmware ganti format, cukup ubah di sini.
- `src/sensor/serialSensor.js` USB serial (Web Serial, Chrome desktop, 115200 baud, colok ke port UART/CH343 di YD-ESP32-23). Kalibrasi kirim `k` dan nunggu baris `>> Kalibrasi selesai`. Target program dikirim sebagai `t<derajat>` begitu data pertama masuk dan tiap alat di-reset, jadi LED/buzzer alat ikut target pasien (batas aman alat = target + 10°, alat cuma terima 20–120°). Selama alat masih kalibrasi, sudutnya tidak ditampilkan. Semua perintah diakhiri `\n`.
- `src/sensor/bleSensor.js` Bluetooth LE lewat plugin Capacitor (di APK native, di Chrome laptop jatuh ke Web Bluetooth). UUID pola Nordic UART, sama dengan `firmware/gerakpulih_ble`. Alat kirim `a=42.5` 10× per detik (`m=1` kalau masih kalibrasi), `ev=kal-ok`, `ev=nyeri`, `ev=imu-gagal`; app kirim `k` dan `t35`.
- `src/sensor/alat.js` perilaku bersama USB dan Bluetooth: kirim target, kalibrasi, sembunyikan sudut mentah, teruskan tombol nyeri.
- `src/sensor/mockSensor.js` simulasi 20 Hz yang dipakai demo.
- WebSocket belum dibuat. Kalau mau lewat WiFi, bikin `wsSensor.js` dengan pola yang sama dan daftarkan di `src/sensor/index.js`.

Pilih sumber lewat panel Demo di app pasien.

## Yang masih dummy atau belum

- Semua pasien, riwayat, kepatuhan, dan nyeri di dashboard dummy. Data pasien selain Pak Hendra digenerate. Nomor telepon dan tanggal operasi juga contoh.
- Ambang status (nyeri ≥7 dalam 3 hari, sudut wajar 0–150°, loncatan 25°) dan warna ekstensi (hijau ≤2°, amber ≤5°) masih usulan, belum dicek ke dosen atau fisioterapis.
- "Lurus terbaik" = sudut terkecil tiap sesi, relatif ke posisi kalibrasi (kaki lurus). Kalau pasien sudah tidak bisa lurus penuh saat kalibrasi, kekurangannya tidak terlihat. Data ekstensi dummy lama berupa angka contoh.
- Atur Program belum bisa menambah/menghapus latihan atau mengatur frekuensi sesi. Belum ada ekspor/cetak laporan, laporan bengkak, atau kuesioner fungsi lutut.
- Belum ada login. Data disinkronkan lewat satu dokumen Firestore yang terbuka (lihat "Sinkron HP <-> laptop"); semua pasien dan fisioterapis memakai data yang sama.
- Cuma heel slide yang punya logika hitung. SLR dan sit-to-stand tampil di daftar tapi belum dihitung.
- Target heel slide Pak Hendra 35° (riwayat 18° → 36°), sesuai masukan dosen 10 Des 2026: fase awal pasca operasi sekitar 30–40°. Alur demo fisioterapis menaikkan target jadi 40°. Pasien lain di dashboard masih pakai target lama (70–120°).
- Ambang repetisi (mulai di atas 15°, selesai di bawah 10° seperti `BATAS_LURUS` firmware, minimal 1,5 detik, toleransi 3° dari target) dan teks pita nyeri "sedang" (4 sampai 6) masih tebakan. Ubah di `src/logic/config.js`, cek ke dosen atau fisioterapis.
- Belum ada layar khusus "kalibrasi gagal". Status sensor putus sudah ada.
- Target dari dashboard dikirim ke alat lewat USB maupun Bluetooth (`t35`).
- Repetisi masih dihitung dua kali: app (yang tampil di layar) dan firmware (cuma untuk pola LED alat). Ambangnya beda (app: mulai >15°, selesai <10°, minimal 1,5 detik; firmware: target − 3°, lurus <10°, tanpa batas waktu).
- Gauge dianimasikan sepanjang jarak antar data, jadi 2 data per detik dari alat tetap terlihat mulus tapi telat sekitar setengah detik. Biar lebih responsif, ubah `tCetak >= 500` jadi `100` di firmware.
- Firmware BLE (`firmware/gerakpulih_ble`, butuh core ESP32 v4.x) sudah di-upload dan tersambung ke APK di HP Android (10 Des 2026). Sambung ulang otomatis (5 kali, jeda 3 detik) cuma untuk sumber Bluetooth.
- Kalibrasi lewat USB: kalau 5 detik tidak ada balasan `>> Kalibrasi selesai`, tetap dianggap berhasil. Ini kejadian kalau firmware terus mengulang kalibrasi ("Kaki bergerak, kalibrasi diulang"), misalnya karena IMU belum terbaca.

## Beda dari desain / rencana awal

- Alat tidak memakai motor getar. Umpan balik di alat lewat LED oranye (target tercapai kedip 3×, set selesai nyala panjang) dan buzzer, jadi teks "alat bergetar" di desain diganti "lampu alat berkedip/menyala". Yang bergetar cuma HP (fitur getar HP).
- PRD di Racik Plan menyebut React. Di sini pakai JavaScript biasa sesuai README ini, supaya ringan dan gampang dibaca. Salinan PRD ada di `plan/PRD.md`.
- "Hari ini" pakai tanggal asli perangkat. Data dummy ditulis untuk 26 Nov 2026 lalu digeser otomatis ke hari ini (`DEMO_TODAY` di `src/data/dummy.js`; ganti ke `BASIS` untuk mengunci ke tanggal storyboard). Jadi tanggal di layar beda dengan Stitch.
- Langkah strap di Pasang Alat bisa diketuk untuk menandai selesai. Tombol kalibrasi baru aktif setelah kedua strap ditandai dan alat tersambung.
- Hasil review UI/UX (`../review-uiux-webapp.md`, 12 temuan, semua sudah diperbaiki):
  - Kalau sesi dihentikan karena nyeri tinggi (7 ke atas), Ringkasan dibuka dengan kotak nyeri, saran, dan "Fisioterapis sudah diberi tahu". Sudut dan repetisi jadi daftar kecil, tanpa chip "lebih jauh dari kemarin" dan bar progres.
  - Atur Program di bawah lebar 1024 px (tablet) tampil sebagai kartu per latihan, bukan tabel.
  - Beranda: "target 90°" pindah ke bawah "3 × 10" supaya deskripsi Heel slide muat satu baris.
  - Aksesibilitas: garis fokus teal di semua tombol, satu `h1` per layar, pesan galat Atur Program ditautkan ke field-nya, tautan kembali dashboard 44 px, elemen yang difokus tidak tertutup header/nav, transisi mati kalau `prefers-reduced-motion` aktif.
  - Panel demo jadi dialog modal: Esc menutup, fokus terkunci di dalam panel, tab tepi bisa diketuk di area 44 px.

## Sudah dites

- `tests/smoke.mjs`: 133 cek lulus (termasuk sensor Bluetooth dengan klien BLE palsu, sinkron online dengan server palsu, parser format firmware, sensor USB dengan port palsu, dan semua fitur dashboard dari review fisioterapis).
- TestSprite (tes E2E di browser, 8 tes: daftar & filter, pencarian, Detail, validasi dan simpan Atur Program, Pasang Alat + repetisi, lapor nyeri 7, dampak nyeri 7 di dashboard): 8/8 lulus (14 Des 2026). Dijalankan ke build tanpa sinkron Firebase supaya data demo online tidak berubah: `npm run build:offline` lalu `npm run preview:offline` (port 4173).
- Dengan alat asli (10 Des 2026, COM17): `t45` dan `t40` dibalas firmware, `k` memulai kalibrasi ulang, baris status terbaca. Alur lengkap di app lewat Web Serial belum dicoba karena pilihan port harus diklik sendiri di Chrome.
- Di browser (Chrome, mode HP 375 px dan desktop): Pasang Alat dan kalibrasi, Sesi dengan hitungan otomatis dari simulasi, skenario terlalu cepat, istirahat antar set, lapor nyeri lalu lanjut, Ringkasan, Riwayat, Daftar Pasien, Detail, Atur Program, Program Tersimpan, banner program baru di Beranda, dan sinkron antar tab tanpa reload.
- Setelah perbaikan UI/UX: Ringkasan setelah nyeri 7 (375 px), Atur Program di 768 px dan 1280 px (tidak geser ke samping, galat terbaca), fokus keyboard di tombol utama, panel demo (Tab berputar, Esc).
- Belum: pembaca layar sungguhan (TalkBack/NVDA), HP Android asli, mode lanskap.

## Tes cepat

`tests/smoke.mjs` ngecek penghitung repetisi, parser sensor, aturan status, simpan program, dan render semua layar tanpa browser:

```
npm install --no-save jsdom
npm test
```
