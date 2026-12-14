// Entry dashboard fisioterapis (laptop). Router hash:
//   #/                         Daftar Pasien
//   #/pasien/:id               Detail Pasien
//   #/pasien/:id/program       Atur Program
//   #/pasien/:id/tersimpan     Program Tersimpan
import '../styles.css';
import { createRouter } from '../lib/router.js';
import { daftar } from './screens/daftar.js';
import { detail } from './screens/detail.js';
import { aturProgram } from './screens/aturProgram.js';
import { tersimpan } from './screens/tersimpan.js';
import { subscribe } from '../lib/store.js';
import { getPasienList } from '../data/pasienData.js';
import { toast } from '../components/dashboard.js';

createRouter([
  { path: '/', render: daftar },
  { path: '/pasien/:id', render: detail },
  { path: '/pasien/:id/program', render: aturProgram },
  { path: '/pasien/:id/tersimpan', render: tersimpan },
], document.getElementById('app'), { awal: '/' });

// Pemberitahuan: laporan nyeri tinggi yang baru masuk (dari app pasien, < 2 menit lalu)
// langsung muncul sebagai toast di layar mana pun. Laporan lama tidak di-toast.
const sudahDiberitahu = new Set();
subscribe(() => {
  for (const p of getPasienList()) {
    const n = p.nyeriTinggi;
    if (!n?.id || sudahDiberitahu.has(n.id)) continue;
    sudahDiberitahu.add(n.id);
    if (Date.now() - Number(n.id.slice(1)) < 120000) toast(`${p.nama} melaporkan nyeri ${n.skala}/10${n.waktu ? ` pukul ${n.waktu}` : ''}.`);
  }
});
