// ============================================================
// KONFIGURASI FIREBASE (sinkron app pasien di HP <-> dashboard di laptop).
// Isi dari Firebase Console > Project settings > Your apps > Web app > "firebaseConfig".
// Nilai ini memang dibaca browser (bukan rahasia); yang menjaga data adalah aturan
// Firestore. Biarkan apiKey kosong untuk mode offline (data cuma di perangkat itu).
// Simpan HANYA data demo/dummy di sini, jangan data pasien asli.
// ============================================================
export const firebaseConfig = {
  apiKey: 'AIzaSyDfR6luF7TDoNdUMVlmbpjcuhfBd9-xd_Q',
  authDomain: 'gerakpulih.firebaseapp.com',
  projectId: 'gerakpulih',
  storageBucket: 'gerakpulih.firebasestorage.app',
  messagingSenderId: '332083485576',
  appId: '1:332083485576:web:1302552d27fdea669d383d',
};
