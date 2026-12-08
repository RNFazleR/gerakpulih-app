// Halaman awal: link ke kedua app, alur demo, tombol reset data demo.
import './styles.css';
import { resetDemo } from './lib/store.js';

const ikon = (n, c = '') => `<span class="material-symbols-outlined ${c}" aria-hidden="true">${n}</span>`;

const kartu = (href, ikonNama, judul, teks) => `<a href="${href}" class="group bg-white rounded-2xl border border-outline-variant p-6 flex flex-col gap-3 hover:border-primary-container hover:shadow-md transition">
  <div class="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary-container">${ikon(ikonNama, 'text-[28px]')}</div>
  <h2 class="text-headline-md text-on-surface">${judul}</h2><p class="text-body-md text-muted">${teks}</p>
  <span class="mt-auto text-label-md text-primary-container flex items-center gap-1">Buka ${ikon('arrow_forward', 'text-[20px] group-hover:translate-x-0.5 transition')}</span></a>`;

const langkah = [
  'Buka app pasien dan dashboard di dua tab berdampingan.',
  'App pasien: Beranda → Mulai latihan → Pasang Alat (tandai strap, kalibrasi 3 detik) → Sesi Latihan. Sudut bergerak sendiri dari sensor simulasi dan repetisi terhitung.',
  'Tombol bulat ikon pengatur di kiri bawah app pasien (Panel demo): skenario terlalu cepat, kurang dalam, ketuk alat 2× (nyeri), putus koneksi, geser sudut manual, +1 repetisi, selesaikan set.',
  'Lapor nyeri (0–10), lalu Ringkasan. Hasil sesi langsung muncul di dashboard (Detail Pak Hendra).',
  'Dashboard: Daftar Pasien → Detail → Atur Program → ubah target → Simpan. Balik ke app pasien: Beranda menampilkan banner program baru dan target ikut berubah.',
  'Mau ulang dari awal: tombol "Reset data demo" di bawah.',
];

document.getElementById('app').innerHTML = `<main class="max-w-4xl mx-auto px-6 py-12 flex flex-col gap-8">
  <header class="flex items-center gap-3">${ikon('accessibility_new', 'text-primary text-[36px]')}
    <div><h1 class="text-headline-lg text-primary">GerakPulih</h1><p class="text-body-md text-muted">Demo FP HMI Team 4 · asisten rehab lutut di rumah</p></div></header>
  <div class="grid sm:grid-cols-2 gap-4">
    ${kartu('./pasien/', 'smartphone', 'App pasien', 'Untuk HP (paling enak mode HP di DevTools, lebar 390–430 px). Sesi latihan dengan sensor simulasi atau alat asli.')}
    ${kartu('./dashboard/', 'monitoring', 'Dashboard fisioterapis', 'Untuk laptop. Daftar pasien, detail perkembangan, atur program.')}
  </div>
  <section class="bg-white rounded-2xl border border-outline-variant p-6">
    <h2 class="text-headline-md mb-3">Alur demo</h2>
    <ol class="list-decimal pl-6 flex flex-col gap-2 text-body-md text-on-surface">${langkah.map((l) => `<li>${l}</li>`).join('')}</ol>
    <p class="text-body-md text-muted mt-4">Tambahkan <code class="bg-surface-container px-1.5 rounded">?demo=0</code> di URL app pasien untuk menyembunyikan panel Demo.</p>
  </section>
  <div class="flex items-center gap-3">
    <button type="button" id="reset" class="min-h-[48px] px-5 rounded-xl border border-st-red-line bg-st-red-bg text-st-red text-label-md flex items-center gap-2">${ikon('restart_alt')}Reset data demo</button>
    <span id="reset-info" class="text-body-md text-muted" role="status"></span>
  </div>
</main>`;

document.getElementById('reset').addEventListener('click', () => {
  if (!confirm('Hapus semua data demo (sesi, nyeri, program yang diubah)?')) return;
  resetDemo();
  document.getElementById('reset-info').textContent = 'Data demo sudah direset. Muat ulang tab app pasien & dashboard yang sedang terbuka.';
});
