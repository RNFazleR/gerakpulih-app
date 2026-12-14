// ============================================================
// SINKRON ONLINE lewat Firebase Firestore. Seluruh state demo (lihat store.js) disimpan
// sebagai satu dokumen gerakpulih/demo (isinya JSON), jadi semua perangkat melihat data
// yang sama: sesi & nyeri dari HP muncul di dashboard, program dari dashboard sampai ke HP.
// Perubahan dikirim lewat transaksi: fungsi update() dijalankan ulang di atas data terbaru,
// jadi dua perangkat yang menyimpan bersamaan tidak saling menimpa.
// ============================================================
import { firebaseConfig } from '../data/firebaseConfig.js';

// Sinkron dimatikan supaya tes tidak pernah menyentuh database asli, kalau:
// - globalThis.GERAKPULIH_OFFLINE = true (dipasang tests/smoke.mjs), atau
// - build/dev dengan VITE_OFFLINE=1 (dipakai untuk tes TestSprite, lihat npm run build:offline).
const offline = () => globalThis.GERAKPULIH_OFFLINE || import.meta.env?.VITE_OFFLINE === '1';
export const cloudAktif = () => !offline() && Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

export async function mulaiCloud({ kosong, terimaRemote, pasangSinkron, setStatus }) {
  const { initializeApp } = await import('firebase/app');
  const fs = await import('firebase/firestore');
  const db = fs.getFirestore(initializeApp(firebaseConfig));
  const ref = fs.doc(db, 'gerakpulih', 'demo');
  const baca = (snap) => (snap.exists() ? JSON.parse(snap.data().json) : null);

  fs.onSnapshot(ref, { includeMetadataChanges: true }, (snap) => {
    setStatus(snap.metadata.fromCache ? 'offline' : 'aktif');
    const s = baca(snap);
    if (s) terimaRemote(s);
  }, (err) => { console.warn('Sinkron online gagal:', err); setStatus('gagal', err.code || err.message); });

  pasangSinkron({
    transaksi: (ubah) => fs.runTransaction(db, async (tx) => {
      const sekarang = baca(await tx.get(ref)) ?? kosong();
      tx.set(ref, { json: JSON.stringify(ubah(sekarang)), diubah: fs.serverTimestamp() });
    }),
  });
}
