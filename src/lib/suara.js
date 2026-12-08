// ============================================================
// PANDUAN SUARA (Web Speech API, T11): sebut hitungan repetisi, "tekuk sedikit lagi",
// "terlalu cepat". Bisa dimatikan dari layar sesi. Pilihan disimpan di localStorage.
// ============================================================
const KEY = 'gerakpulih-suara';
const SATUAN = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];

export function angkaKata(n) {
  if (n < 12) return SATUAN[n];
  if (n < 20) return `${SATUAN[n - 10]} belas`;
  if (n < 100) return `${SATUAN[Math.floor(n / 10)]} puluh${n % 10 ? ` ${SATUAN[n % 10]}` : ''}`;
  return String(n);
}

export const suaraDidukung = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const suaraAktif = () => suaraDidukung() && localStorage.getItem(KEY) !== '0';
export const setSuara = (on) => { localStorage.setItem(KEY, on ? '1' : '0'); if (!on) window.speechSynthesis?.cancel(); };

export function ucapkan(teks, { sela = true } = {}) {
  if (!suaraAktif()) return;
  const synth = window.speechSynthesis;
  if (sela) synth.cancel();
  const u = new SpeechSynthesisUtterance(teks);
  u.lang = 'id-ID';
  u.rate = 1.05;
  const id = synth.getVoices().find((v) => v.lang?.toLowerCase().startsWith('id'));
  if (id) u.voice = id;
  synth.speak(u);
}
