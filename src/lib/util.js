// Helper kecil: escape HTML, tanggal versi Indonesia.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const BULAN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const pad = (n) => String(n).padStart(2, '0');

// Tanggal disimpan sebagai string 'YYYY-MM-DD' (zona lokal), biar gampang dibandingkan.
export const parseTgl = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
export const isoTgl = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
export const tambahHari = (iso, n) => { const d = parseTgl(iso); d.setDate(d.getDate() + n); return isoTgl(d); };
export const selisihHari = (dari, ke) => Math.round((parseTgl(ke) - parseTgl(dari)) / 86400000);

export const fmtHariTgl = (iso) => { const d = parseTgl(iso); return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]}`; };
export const fmtHariTglTahun = (iso) => `${fmtHariTgl(iso)} ${parseTgl(iso).getFullYear()}`;
export const fmtTgl = (iso) => { const d = parseTgl(iso); return `${d.getDate()} ${BULAN3[d.getMonth()]}`; };
export const fmtJam = (dt = new Date()) => `${pad(dt.getHours())}.${pad(dt.getMinutes())}`;

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const bulat = (v) => Math.round(v);
