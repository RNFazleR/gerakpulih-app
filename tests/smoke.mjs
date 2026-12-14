// Tes cepat tanpa browser: penghitung repetisi, parser sensor, aturan status,
// simpan program, dan render semua layar di jsdom.
//   npm install --no-save jsdom
//   node tests/smoke.mjs .
import { JSDOM } from 'jsdom';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(process.argv[2] || '.');
const imp = (p) => import(pathToFileURL(resolve(root, p)).href);
// Jangan pernah sinkron ke Firebase asli selama tes (lihat src/lib/cloud.js).
globalThis.GERAKPULIH_OFFLINE = true;

// ---------- lingkungan browser palsu ----------
const dom = new JSDOM('<!doctype html><body><div id="app"></div></body>', { url: 'http://localhost/pasien/', pretendToBeVisual: true });
const g = globalThis;
for (const k of ['window', 'document', 'localStorage', 'location', 'HTMLElement', 'Event', 'CustomEvent', 'Node']) {
  Object.defineProperty(g, k, { value: dom.window[k], configurable: true, writable: true });
}
Object.defineProperty(g, 'navigator', { value: dom.window.navigator, configurable: true });
dom.window.confirm = () => true;
g.confirm = () => true;
dom.window.scrollTo = () => {};

let gagal = 0, lulus = 0;
function cek(nama, kondisi, info = '') {
  if (kondisi) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const div = () => { const d = document.createElement('div'); document.body.appendChild(d); return d; };

// ---------- parser ----------
console.log('parser sensor');
const { parseLine } = await imp('src/sensor/protocol.js');
const a = parseLine('paha:-3.12,betis:-70.45,lutut:67.33');
cek('format plotter', a.paha === -3.12 && a.betis === -70.45 && a.lutut === 67.33, JSON.stringify(a));
const b = parseLine('a=67.3;r=6;b=80;ev=nyeri');
cek('format ringkas', b.lutut === 67.3 && b.rep === 6 && b.bat === 80 && b.ev === 'nyeri', JSON.stringify(b));
cek('info kalibrasi', parseLine('>> Kalibrasi selesai').ev === 'kal-ok');
cek('baris kosong / sampah', parseLine('') === null && parseLine('halo dunia') === null);
const fw = parseLine('Lutut:   42.5 deg | Target:  40 | Maks:  50 | Rep: 3/10 | Kec:    12 deg/s | target tercapai');
cek('format firmware GerakPulih', fw.lutut === 42.5 && fw.target === 40 && fw.maks === 50 && !fw.mentah, JSON.stringify(fw));
cek('firmware: sudut saat kalibrasi ditandai mentah', parseLine('Lutut:  170.6 deg | Target:  40 | Maks:  50 | Rep: 0/10 | Kec:     0 deg/s | kalibrasi').mentah === true);
cek('firmware: tombol nyeri', parseLine('>> NYERI ke-1 dilaporkan. Sesi dijeda.').ev === 'nyeri');
cek('firmware: kalibrasi selesai', parseLine('>> Kalibrasi selesai. Offset = 172.2 deg. Kaki lurus = 0 deg.').ev === 'kal-ok');
cek('firmware: baris nyala', parseLine('=== GerakPulih - alat rehab lutut pasca operasi (2 Jalur I2C) ===').ev === 'boot');
const imu = parseLine('IMU paha (GPIO 8/9, 0x68): OK | IMU betis (GPIO 17/18, 0x68): TIDAK TERDETEKSI');
cek('firmware: IMU tidak terdeteksi', imu.ev === 'imu-gagal' && imu.imu.join() === 'betis', JSON.stringify(imu));

// ---------- sensor USB (port palsu) ----------
console.log('sensor USB serial');
{
  const terkirim = [];
  let dorong;
  const port = {
    readable: new ReadableStream({ start(c) { dorong = (s) => c.enqueue(new TextEncoder().encode(s)); } }),
    writable: new WritableStream({ write(b) { terkirim.push(new TextDecoder().decode(b)); } }),
    async open() {}, async close() {},
  };
  Object.defineProperty(g.navigator, 'serial', { value: { requestPort: async () => port }, configurable: true });
  const { createSerialSensor } = await imp('src/sensor/serialSensor.js');
  const s = createSerialSensor();
  const sampel = [];
  s.onSample((x) => sampel.push(x));
  s.setTarget(45);
  await s.connect();
  const tunggu = () => new Promise((r) => setTimeout(r, 20));
  dorong('=== GerakPulih ===\r\nIMU paha (GPIO 8/9, 0x68): OK | IMU betis (GPIO 17/18, 0x68): TIDAK TERDETEKSI\r\n');
  await tunggu();
  cek('USB: pesan IMU tidak terdeteksi', s.getStatus().message === 'IMU betis tidak terdeteksi, cek kabel', s.getStatus().message);
  dorong('Lutut:  170.6 deg | Target:  40 | Maks:  50 | Rep: 0/10 | Kec:     0 deg/s | kalibrasi\r\n');
  await tunggu();
  cek('USB: sudut mentah tidak dikirim ke layar', sampel.length === 0);
  cek('USB: target program dikirim ke alat', terkirim.includes('t45\n'), JSON.stringify(terkirim));
  dorong('>> Kalibrasi selesai. Offset = 1.0 deg.\r\nLutut:   12.0 deg | Target:  45 | Maks:  55 | Rep: 0/10 | Kec:     0 deg/s | latihan\r\n');
  await tunggu();
  cek('USB: sudut latihan masuk', sampel.at(-1)?.lutut === 12 && s.getStatus().calibrated);
  const kal = s.calibrate();
  await tunggu();
  cek('USB: kalibrasi kirim k', terkirim.includes('k\n'), JSON.stringify(terkirim));
  dorong('>> Kalibrasi selesai. Offset = 0.5 deg.\r\n');
  cek('USB: kalibrasi menunggu balasan alat', (await kal).ok === true);
  dorong('>> NYERI ke-1 dilaporkan. Sesi dijeda.\r\n');
  await tunggu();
  cek('USB: tombol nyeri di alat diteruskan', sampel.at(-1)?.ev === 'nyeri');
  s.setTarget(50);
  await tunggu();
  cek('USB: ganti target langsung dikirim', terkirim.includes('t50\n'));
  await s.disconnect();
}

// ---------- sensor Bluetooth (klien BLE palsu) ----------
console.log('sensor Bluetooth');
{
  cek('BLE: format ringkas mentah', parseLine('a=170.2;m=1').mentah === 1 && parseLine('ev=kal-ok').ev === 'kal-ok');
  const terkirim = [];
  let notif = null, putus = null;
  const enc = (t) => new DataView(new TextEncoder().encode(t).buffer);
  const client = {
    async initialize() {},
    async requestDevice(o) { client.opsi = o; return { deviceId: 'gp-1' }; },
    async connect(id, onDisc) { putus = onDisc; },
    async startNotifications(id, s, c, cb) { notif = cb; },
    async write(id, s, c, dv) { terkirim.push(new TextDecoder().decode(dv)); },
    async disconnect() {},
  };
  const { createBleSensor, BLE_CONFIG } = await imp('src/sensor/bleSensor.js');
  const s = createBleSensor({ client });
  const sampel = [];
  s.onSample((x) => sampel.push(x));
  s.setTarget(35);
  await s.connect();
  cek('BLE: cari perangkat GerakPulih', client.opsi.namePrefix === 'GerakPulih' && client.opsi.optionalServices[0] === BLE_CONFIG.serviceUuid);
  cek('BLE: status tersambung', s.getStatus().connected && s.getStatus().message === 'Tersambung (Bluetooth)');
  notif(enc('ev=kal-ok\na=170.2;m=1\n'));
  await new Promise((r) => setTimeout(r, 10));
  cek('BLE: kalibrasi dari alat terbaca, sudut mentah disembunyikan', s.getStatus().calibrated && sampel.length === 0);
  cek('BLE: target dikirim ke alat', terkirim.includes('t35\n'), JSON.stringify(terkirim));
  notif(enc('a=4')); notif(enc('2.5\n'));   // satu baris terpotong jadi dua paket
  cek('BLE: paket terpotong digabung', sampel.at(-1)?.lutut === 42.5, JSON.stringify(sampel));
  notif(enc('ev=nyeri\n'));
  cek('BLE: tombol nyeri diteruskan', sampel.at(-1)?.ev === 'nyeri');
  notif(enc('ev=imu-gagal\n'));
  cek('BLE: pesan IMU tidak terdeteksi', s.getStatus().message === 'IMU tidak terdeteksi, cek kabel', s.getStatus().message);
  const kal = s.calibrate();
  await new Promise((r) => setTimeout(r, 10));
  notif(enc('ev=kal-ok\n'));
  cek('BLE: kalibrasi kirim k dan menunggu balasan', terkirim.includes('k\n') && (await kal).ok === true);
  putus('gp-1');
  cek('BLE: alat putus terdeteksi', !s.getStatus().connected && s.getStatus().message === 'Sensor terputus');
}

// ---------- penghitung repetisi ----------
console.log('penghitung repetisi');
const { createRepCounter } = await imp('src/logic/repCounter.js');
function gerak(counter, puncak, durasiMs, t0) {
  const ev = [];
  const n = Math.round(durasiMs / 50);
  for (let i = 0; i <= n; i++) {
    const x = i / n;
    const v = 2 + Math.sin(Math.PI * x) * (puncak - 2);
    const e = counter.push(v, t0 + i * 50);
    if (e) ev.push(e.type);
  }
  counter.push(2, t0 + durasiMs + 100);
  return ev;
}
const rc = createRepCounter({ target: 90 });
let t = 0;
for (let i = 0; i < 10; i++) { gerak(rc, 93, 4000, t); t += 5000; }
cek('10 gerakan normal = 10 repetisi', rc.count === 10, `count=${rc.count}`);
cek('sudut maks tercatat', Math.round(rc.maxSesi) === 93, `max=${rc.maxSesi}`);
{
  // target pasca operasi 35°, data alat 2x per detik
  const rk = createRepCounter({ target: 35 });
  const jalur = [1, 9, 18, 27, 34, 38, 30, 19, 8, 2];
  const evs = jalur.map((v, i) => rk.push(v, i * 500)?.type).filter(Boolean);
  cek('target 35° dengan data 2 Hz = 1 repetisi', rk.count === 1 && evs.includes('target'), evs.join());
  const rd = createRepCounter({ target: 35 });
  [1, 12, 20, 24, 20, 12, 3].forEach((v, i) => rd.push(v, i * 500));
  cek('puncak 24° di target 35° = kurang dalam', rd.count === 0);
}
const evCepat = gerak(rc, 93, 900, t); t += 2000;
cek('terlalu cepat tidak dihitung', evCepat.includes('terlalu-cepat') && rc.count === 10, evCepat.join());
const evDangkal = gerak(rc, 70, 4000, t);
cek('kurang dalam tidak dihitung', evDangkal.includes('kurang-dalam') && rc.count === 10, evDangkal.join());

// ---------- aturan status ----------
console.log('aturan status dashboard');
const data = await imp('src/data/pasienData.js');
const { urutkanPasien } = await imp('src/logic/rules.js');
const store = await imp('src/lib/store.js');
store.resetDemo();
const list = urutkanPasien(data.getPasienList());
const st = Object.fromEntries(list.map((p) => [p.id, p.status]));
cek('Pak Budi perlu dihubungi', st.budi === 'hubungi');
cek('Bu Sari & Pak Agus perhatian', st.sari === 'perhatian' && st.agus === 'perhatian');
cek('Pak Hendra siap naik program', st.hendra === 'siap', list.find((p) => p.id === 'hendra').alasan);
cek('Rina, Dwi, Maya sesuai', ['rina', 'dwi', 'maya'].every((id) => st[id] === 'sesuai'));
cek('urutan: Budi paling atas', list[0].id === 'budi' && list[3].id === 'hendra');
cek('alasan Budi "3 hari tidak latihan"', list[0].alasan === '3 hari tidak latihan', list[0].alasan);

// ---------- simpan program ----------
console.log('simpan program');
const prog = data.getProgram('hendra').map((x) => ({ ...x }));
prog[0].target = 40;
const { perubahan } = data.simpanProgram('hendra', prog);
cek('target heel slide jadi 40', data.getProgram('hendra')[0].target === 40);
cek('teks banner', data.teksPerubahan(perubahan) === 'Target heel slide naik dari 35° ke 40°.', data.teksPerubahan(perubahan));
cek('banner program baru belum dilihat', store.getState().programBaru.hendra?.dilihat === false);
cek('Pak Hendra jadi sesuai program setelah target naik', data.getPasien('hendra').status === 'sesuai');

// ---------- render layar ----------
console.log('render layar app pasien');
const { beranda } = await imp('src/pasien/screens/beranda.js');
const { pasang } = await imp('src/pasien/screens/pasang.js');
const { sesi } = await imp('src/pasien/screens/sesi.js');
const { nyeri } = await imp('src/pasien/screens/nyeri.js');
const { ringkasan } = await imp('src/pasien/screens/ringkasan.js');
const { riwayat } = await imp('src/pasien/screens/riwayat.js');
const sesiState = await imp('src/pasien/sesiState.js');
const { sensor } = await imp('src/sensor/index.js');
await sensor.pakai('mock');

let el = div(); const offB = beranda(el);
cek('Beranda: sapaan', el.textContent.includes('Halo, Pak Hendra'));
cek('Beranda: banner program baru', el.textContent.includes('Target heel slide naik dari 35° ke 40°'));
cek('Beranda: target 40° di daftar', el.textContent.includes('3 × 10') && el.textContent.includes('target 40°'));
offB?.();

el = div(); const offP = pasang(el);
cek('Pasang Alat: tombol kalibrasi mati sebelum strap ditandai', el.querySelector('[data-act="kalibrasi"]')?.disabled === true);
el.querySelector('[data-act="paha"]').click(); el.querySelector('[data-act="betis"]').click();
cek('Pasang Alat: tombol kalibrasi aktif setelah strap ditandai', el.querySelector('[data-act="kalibrasi"]')?.disabled === false);
cek('Pasang Alat: belum ada tombol Lanjut', !el.querySelector('[data-act="lanjut"]'));
offP?.();

const s = sesiState.mulaiSesi(data.getProgram('hendra')[0]);
el = div(); const offS = sesi(el);
cek('Sesi: judul set', el.textContent.includes('Heel slide · set 1 dari 3'));
cek('Sesi: hitungan 0 / 10', el.querySelector('[data-rep]').textContent === '0 / 10');
window.dispatchEvent(new Event('gp:tambah-rep'));
cek('Sesi: +1 repetisi dari panel demo', el.querySelector('[data-rep]').textContent === '1 / 10');
window.dispatchEvent(new Event('gp:selesai-set'));
cek('Sesi: set 1 selesai -> istirahat', s.istirahat === true && s.repPerSet[0] === 10);
el.querySelector('[data-act="set-berikut"]').click();
cek('Sesi: lanjut set 2', el.textContent.includes('set 2 dari 3'));
offS?.();

el = div(); nyeri(el);
el.querySelector('[data-skala="3"]').click();
cek('Lapor Nyeri: skala 3 = Respons Normal', el.textContent.includes('Respons Normal'));
el.querySelector('[data-skala="7"]').click();
cek('Lapor Nyeri: skala 7 = sebaiknya berhenti', el.textContent.includes('Sebaiknya berhenti dulu.') && !!el.querySelector('[data-act="berhenti"]'));
el.querySelector('[data-act="berhenti"]').click();
cek('Lapor Nyeri: berhenti mengakhiri sesi', s.selesai && s.dihentikan && s.nyeri.skala === 7);

el = div(); ringkasan(el);
cek('Ringkasan: sesi dihentikan', el.textContent.includes('Sesi dihentikan'));
cek('Ringkasan: nyeri 7 / 10', el.textContent.includes('7 / 10'));
cek('Ringkasan: tersimpan ke store', store.getState().sesi.length === 1 && store.getState().nyeri.length === 1);

el = div(); const offR = riwayat(el);
cek('Riwayat: ada baris Hari ini', el.textContent.includes('Hari ini'));
offR?.();

console.log('render layar dashboard');
const { daftar } = await imp('src/dashboard/screens/daftar.js');
const { detail } = await imp('src/dashboard/screens/detail.js');
const { aturProgram } = await imp('src/dashboard/screens/aturProgram.js');
const { tersimpan } = await imp('src/dashboard/screens/tersimpan.js');

el = div(); const offD = daftar(el);
cek('Daftar: 7 baris pasien', el.querySelectorAll('tbody tr[data-id]').length === 7);
cek('Daftar: Pak Hendra latihan hari ini', el.querySelector('tr[data-id="hendra"]').textContent.includes('Hari ini'));
offD?.();

el = div(); const offDt = detail(el, { id: 'hendra' });
cek('Detail: saran sistem', el.textContent.includes('Saran sistem'));
cek('Detail: nyeri 7/10 dari app muncul', el.textContent.includes('7 / 10'));
cek('Detail: grafik', !!el.querySelector('svg[role="img"]'));
offDt?.();
el = div(); detail(el, { id: 'sari' });
cek('Detail pasien lain (data generate) jalan', el.textContent.includes('Bu Sari'));

el = div(); aturProgram(el, { id: 'hendra' });
const inp = el.querySelector('input[data-i="0"][data-f="set"]');
inp.value = '9'; inp.dispatchEvent(new Event('input', { bubbles: true }));
cek('Atur Program: nilai di luar rentang ditolak', el.textContent.includes('Harus 1–5') && el.querySelector('[data-act="simpan"]').disabled);
const inp2 = el.querySelector('input[data-i="0"][data-f="set"]');
inp2.value = '4'; inp2.dispatchEvent(new Event('input', { bubbles: true }));
cek('Atur Program: nilai valid diterima', !el.querySelector('[data-act="simpan"]').disabled);
el.querySelector('[data-act="simpan"]').click();
cek('Atur Program: tersimpan', data.getProgram('hendra')[0].set === 4);

el = div(); tersimpan(el, { id: 'hendra' });
cek('Program Tersimpan: pesan', el.textContent.includes('Program tersimpan dan dikirim'));

// ---------- review fisioterapis: nyeri tinggi, sudut per latihan, data tidak wajar ----------
console.log('review fisioterapis');
{
  const { tambahHari } = await imp('src/lib/util.js');
  const hari = store.hariIni();

  store.resetDemo();
  data.simpanNyeri({ latihan: 'heel_slide', skala: 10, waktu: '20.45', tanggal: tambahHari(hari, -2) });
  data.simpanNyeri({ latihan: 'heel_slide', skala: 8, waktu: '16.25' });
  let h = data.getPasien('hendra');
  cek('nyeri 10 lalu 8 (turun) tetap Perlu dihubungi', h.status === 'hubungi' && h.alasan === 'Nyeri tinggi 8/10 hari ini', h.alasan);
  const ny = data.getNyeriList('hendra');
  cek('log nyeri urut terbaru dulu', ny[0].skala === 8 && ny.every((n, i) => i === 0 || ny[i - 1].tanggal >= n.tanggal), ny.map((n) => n.tanggal).join());

  el = div(); let off = daftar(el);
  cek('Daftar: tanda "Laporan baru" di Pak Hendra', el.querySelector('tr[data-id="hendra"]').textContent.includes('Laporan baru'));
  off?.();
  el = div(); off = detail(el, { id: 'hendra' });
  cek('Detail: peringatan nyeri tinggi', el.textContent.includes('Laporan nyeri tinggi 8/10') && el.textContent.includes('16.25'));
  cek('Detail: saran menyebut nyeri dulu', el.textContent.includes('Pasien melaporkan nyeri 8/10'));
  off?.();
  el = div(); off = daftar(el);
  cek('Daftar: tanda hilang setelah Detail dibuka', !el.querySelector('tr[data-id="hendra"]').textContent.includes('Laporan baru'));
  off?.();

  store.resetDemo();
  data.simpanNyeri({ latihan: 'heel_slide', skala: 9, tanggal: tambahHari(hari, -5) });
  cek('nyeri tinggi 5 hari lalu tidak lagi memicu status', data.getPasien('hendra').status !== 'hubungi');

  store.resetDemo();
  data.simpanSesi({ latihan: 'heel_slide', sudutMaks: 37, dihentikan: true, nyeri: 5 });
  h = data.getPasien('hendra');
  cek('sesi dihentikan karena nyeri -> Perhatian', h.status === 'perhatian' && h.alasan === 'Sesi dihentikan karena nyeri hari ini', h.alasan);
  // A6: sesi dihentikan tetap dihitung latihan, tapi ditandai di kalender kepatuhan
  data.simpanSesi({ latihan: 'heel_slide', sudutMaks: 30, dihentikan: true, nyeri: 6, tanggal: tambahHari(hari, -3) });
  data.simpanSesi({ latihan: 'sit_to_stand', sudutMaks: 85, tanggal: tambahHari(hari, -3) });
  data.simpanSesi({ latihan: 'heel_slide', sudutMaks: 34, dihentikan: true, nyeri: null, tanggal: tambahHari(hari, -2) });
  const kp = data.getKepatuhan('hendra');
  const kpHari = (n) => kp.find((k) => k.tanggal === tambahHari(hari, n));
  cek('kepatuhan: hari ini 1 sesi, 1 dihentikan', kp.at(-1).tanggal === hari && kp.at(-1).sesi === 1 && kp.at(-1).dihentikan === 1, JSON.stringify(kp.at(-1)));
  cek('kepatuhan: hari lalu pakai sesi dari app (2 sesi, 1 dihentikan)', kpHari(-3)?.sesi === 2 && kpHari(-3)?.dihentikan === 1, JSON.stringify(kpHari(-3)));
  cek('kepatuhan: diakhiri tanpa laporan nyeri tidak dihitung dihentikan karena nyeri', kpHari(-2)?.dihentikan === 0);
  el = div(); off = detail(el, { id: 'hendra' });
  cek('Detail: kalender menandai hari dihentikan', !!el.querySelector('[aria-label*="2 sesi, 1 dihentikan karena nyeri"]') && !!el.querySelector('[aria-label*="1 sesi, dihentikan karena nyeri"]'));
  cek('Detail: hitungan hari dihentikan + legenda', el.textContent.includes('2 hari ada sesi dihentikan karena nyeri') && el.textContent.includes('Dihentikan (nyeri)'));
  off?.();
  store.resetDemo();
  el = div(); off = detail(el, { id: 'hendra' });
  cek('Detail: tanpa sesi dihentikan, legenda tidak muncul', !el.textContent.includes('Dihentikan (nyeri)'));
  off?.();

  // B1/B2: daftar lebih ringkas untuk triase
  el = div(); off = daftar(el);
  const barisMaya = el.querySelector('tr[data-id="maya"]').textContent;
  cek('Daftar: pasien sesuai tidak lagi bertulisan "Tidak ada"', !el.textContent.includes('Tidak ada'));
  cek('Daftar: kolom sudut/target dan nyeri terakhir', barisMaya.includes('118°') && barisMaya.includes('/ 120°') && barisMaya.includes('0 / 10'), barisMaya);
  cek('Daftar: latihan terakhir pindah ke bawah kepatuhan', barisMaya.includes('Terakhir:'));
  off?.();

  // B3/B4: hubungi + catat tindak lanjut -> keluar dari daftar merah sampai ada data baru
  data.simpanNyeri({ latihan: 'heel_slide', skala: 8, waktu: '09.10' });
  el = div(); off = detail(el, { id: 'hendra' });
  el.querySelector('[data-act="hubungi"]').click();
  cek('Detail: panel Hubungi berisi nomor contoh', el.textContent.includes('0812-0000-0004') && el.textContent.includes('nomor contoh'));
  cek('Detail: Simpan mati sebelum hasil dipilih', el.querySelector('[data-act="simpan-tl"]').disabled);
  const r = el.querySelector('input[name="hasil"][value="tidak-angkat"]');
  r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true }));
  el.querySelector('[data-act="simpan-tl"]').click();
  cek('tidak diangkat: status tetap Perlu dihubungi', data.getPasien('hendra').status === 'hubungi');
  el.querySelector('[data-act="hubungi"]').click();
  const r2 = el.querySelector('input[name="hasil"][value="aman"]');
  r2.checked = true; r2.dispatchEvent(new Event('change', { bubbles: true }));
  const ta = el.querySelector('[data-catatan]');
  ta.value = 'Kursi terlalu rendah, sudah diganti'; ta.dispatchEvent(new Event('input', { bubbles: true }));
  el.querySelector('[data-act="simpan-tl"]').click();
  h = data.getPasien('hendra');
  cek('sudah dihubungi, aman -> Sudah ditangani', h.status === 'ditangani' && h.statusAsli === 'hubungi', h.status);
  cek('Detail: riwayat tindak lanjut + peringatan merah hilang', el.textContent.includes('Kursi terlalu rendah') && el.textContent.includes('Belum tersambung') && !el.textContent.includes('Laporan nyeri tinggi 8/10'));
  cek('Detail: saran menyebut sudah ditangani', el.textContent.includes('Nyeri tinggi 8/10 hari ini: sudah ditangani pukul'));
  off?.();
  el = div(); off = daftar(el);
  cek('Daftar: chip "sudah ditangani" + baris menyebut waktu', el.textContent.includes('1 sudah ditangani') && el.querySelector('tr[data-id="hendra"]').textContent.includes('Ditangani hari ini'));
  off?.();
  await new Promise((res) => setTimeout(res, 2)); // id laporan pakai Date.now()
  data.simpanNyeri({ latihan: 'heel_slide', skala: 9, waktu: '19.00' });
  cek('laporan nyeri tinggi baru -> Perlu dihubungi lagi', data.getPasien('hendra').status === 'hubungi');
  store.resetDemo();

  // B5/B6: pesan untuk pasien + keterangan target
  el = div(); aturProgram(el, { id: 'hendra' });
  cek('Atur Program: keterangan target sit-to-stand', el.textContent.includes('Sudut tekuk lutut saat duduk di kursi'));
  const ps = el.querySelector('[data-pesan]');
  ps.value = 'Pakai kursi yang lebih tinggi dulu.'; ps.dispatchEvent(new Event('input', { bubbles: true }));
  el.querySelector('[data-act="simpan"]').click();
  const pb = store.getState().programBaru.hendra;
  cek('pesan saja (tanpa ubah angka) tetap terkirim', pb?.pesan === 'Pakai kursi yang lebih tinggi dulu.' && pb.perubahan.length === 0, JSON.stringify(pb));
  el = div(); tersimpan(el, { id: 'hendra' });
  cek('Program Tersimpan: menampilkan pesan', el.textContent.includes('Pakai kursi yang lebih tinggi dulu.'));
  el = div(); off = beranda(el);
  cek('Beranda pasien: banner "Pesan dari Fisioterapis"', el.textContent.includes('Pesan dari Fisioterapis') && el.textContent.includes('Pakai kursi yang lebih tinggi dulu.'));
  off?.();
  store.resetDemo();

  // C1/C3/C4/C5/C6: penyajian informasi di Detail
  data.simpanSesi({ latihan: 'heel_slide', sudutMaks: 38, repetisi: 27, repTarget: 30, nyeri: 4, waktu: '16.25', alat: 'Simulasi', kalibrasi: true });
  h = data.getPasien('hendra');
  cek('minggu dihitung dari tanggal operasi', h.minggu === 3 && h.tanggalOperasi === tambahHari(hari, -17), `${h.minggu} ${h.tanggalOperasi}`);
  cek('data alat terakhir dari sesi app', h.dataAlat?.waktu === '16.25' && h.dataAlat.kalibrasi === true && h.dataAlat.alat === 'Simulasi', JSON.stringify(h.dataAlat));
  const titikHariIni = data.getRiwayatSudut('hendra').at(-1);
  cek('titik grafik membawa info sesi', titikHariIni.repetisi === 27 && titikHariIni.nyeriSesi === 4);
  data.simpanProgram('hendra', data.getProgram('hendra').map((x) => (x.latihan === 'heel_slide' ? { ...x, target: 40 } : x)), 'Tahan 2 detik di puncak.');
  el = div(); off = detail(el, { id: 'hendra' });
  const tooltip = [...el.querySelectorAll('svg g[data-tgl] > title')].map((t) => t.textContent);
  cek('Detail: tooltip titik = sudut + repetisi + nyeri', tooltip.some((t) => t.includes('38° · 27/30 repetisi · nyeri 4/10')), tooltip.at(-1));
  cek('Detail: "Titik terakhir" terlihat tanpa hover', el.textContent.includes('Titik terakhir:') && el.textContent.includes('27/30 repetisi'));
  cek('Detail: grafik nyeri dengan ambang 7', !!el.querySelector('svg[aria-label^="Grafik nyeri"]') && el.textContent.includes('7 = perlu dihubungi'));
  cek('Detail: tanggal operasi + minggu', /operasi \d+ \w+ \d{4}, minggu 3/.test(el.textContent));
  cek('Detail: baris data alat + kalibrasi', el.textContent.includes('Data alat terakhir masuk') && el.textContent.includes('hari ini 16.25') && el.textContent.includes('kalibrasi berhasil'));
  cek('Detail: riwayat perubahan program', el.textContent.includes('Riwayat perubahan program') && el.textContent.includes('Target heel slide naik dari 35° ke 40°') && el.textContent.includes('Tahan 2 detik di puncak.'));
  off?.();
  el = div(); off = detail(el, { id: 'budi' });
  cek('Detail pasien dummy: data alat cuma tanggal, belum ada riwayat program', el.textContent.includes('Data alat terakhir masuk') && el.textContent.includes('Belum ada perubahan sejak program awal'));
  off?.();
  store.resetDemo();

  // D: ekstensi, rincian per sesi, catatan klinis, penghitung gerakan tak sah
  const { createRepCounter } = await imp('src/logic/repCounter.js');
  const rc = createRepCounter({ target: 30 });
  [4, 2.4, 20, 35, 1.6, 3].forEach((v, i) => rc.push(v, i * 1000));
  cek('penghitung repetisi mencatat sudut terkecil (lurus)', rc.minSesi === 1.6 && rc.maxSesi === 35);
  let eks = data.getEkstensi('hendra');
  cek('ekstensi data contoh membaik ke arah 0°', eks && eks.terakhir.sudut < eks.awal.sudut, JSON.stringify(eks));
  data.simpanSesi({ latihan: 'slr', sudutMaks: 5, sudutLurus: 1, waktu: '08.10', mulai: '08.00', setSelesai: 3, setTotal: 3, repetisi: 30, repTarget: 30 });
  data.simpanSesi({ latihan: 'heel_slide', sudutMaks: 37, sudutLurus: 3, waktu: '16.40', mulai: '16.25', setSelesai: 2, setTotal: 3, repetisi: 18, repTarget: 30, terlaluCepat: 4, kurangDalam: 1, nyeri: 6, dihentikan: true, alat: 'Simulasi', kalibrasi: true });
  eks = data.getEkstensi('hendra');
  cek('ekstensi hari ini dari sesi app (terkecil dari semua latihan)', eks.terakhir.tanggal === hari && eks.terakhir.sudut === 1, JSON.stringify(eks.terakhir));
  el = div(); off = detail(el, { id: 'hendra' });
  cek('Detail: kartu "Lurus terbaik (ekstensi)"', el.textContent.includes('Lurus terbaik (ekstensi)') && el.textContent.includes('0° = lutut bisa lurus penuh'));
  el.querySelector(`button[data-tgl="${hari}"]`).click();
  const rincian = el.querySelector('#rincian-hari')?.textContent ?? '';
  cek('Detail: klik hari kalender -> rincian 2 sesi', rincian.includes('Straight leg raise') && rincian.includes('Heel slide') && rincian.includes('08.00–08.10'), rincian.slice(0, 120));
  cek('Detail: rincian menyebut set, repetisi, gerakan terlalu cepat, dihentikan', rincian.includes('2/3 set') && rincian.includes('18/30 repetisi') && rincian.includes('4 gerakan terlalu cepat') && rincian.includes('Dihentikan karena nyeri'));
  el.querySelector('[data-act="tutup-rincian"]').click();
  cek('Detail: rincian bisa ditutup', !el.querySelector('#rincian-hari'));
  el.querySelector(`svg g[data-tgl="${tambahHari(hari, -5)}"]`)?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  const rincianLama = el.querySelector('#rincian-hari')?.textContent ?? '';
  cek('Detail: klik titik grafik hari dummy -> ringkasan "Data contoh"', rincianLama.includes('Data contoh') && rincianLama.includes('sudut maks'), rincianLama.slice(0, 120));
  const tk = el.querySelector('[data-catatan-klinis]');
  cek('Detail: tombol simpan catatan mati saat kosong', el.querySelector('[data-act="simpan-catatan"]').disabled);
  tk.value = 'Nyeri karena jatuh di kamar mandi, cek lagi minggu depan'; tk.dispatchEvent(new Event('input', { bubbles: true }));
  el.querySelector('[data-act="simpan-catatan"]').click();
  cek('Detail: catatan klinis tersimpan dan tampil', data.getCatatanKlinis('hendra')[0]?.teks.startsWith('Nyeri karena jatuh') && el.textContent.includes('Nyeri karena jatuh di kamar mandi') && el.querySelector('[data-catatan-klinis]').value === '');
  off?.();
  store.resetDemo();

  store.resetDemo();
  data.simpanSesi({ latihan: 'sit_to_stand', sudutMaks: 95 });
  cek('sudut sit-to-stand tidak masuk grafik heel slide', data.getRiwayatSudut('hendra').every((r) => r.sudutMaks !== 95));
  cek('sudut sit-to-stand tersimpan di riwayatnya sendiri', data.getRiwayatSudut('hendra', 'sit_to_stand').at(-1)?.sudutMaks === 95);
  cek('sit-to-stand tetap dihitung latihan hari ini', data.getPasien('hendra').latihanTerakhir === hari);

  store.resetDemo();
  data.simpanSesi({ latihan: 'heel_slide', sudutMaks: 162 });
  const riw = data.getRiwayatSudut('hendra');
  h = data.getPasien('hendra');
  cek('162° ditandai meragukan', riw.at(-1).meragukan === true && riw.slice(0, -1).every((r) => !r.meragukan));
  cek('status pakai sudut wajar terakhir', h.sudutMaks === 36 && h.status === 'perhatian' && h.alasan === 'Data sudut perlu dicek', `${h.sudutMaks} ${h.alasan}`);
  el = div(); off = detail(el, { id: 'hendra' });
  cek('Detail: catatan "Perlu dicek" + titik abu-abu', el.textContent.includes('Perlu dicek:') && el.querySelector('svg').textContent.includes('162°?'));
  cek("Detail: kenaikan total tanpa titik meragukan", el.textContent.includes("Kenaikan total: +16°"), el.textContent.match(/Kenaikan total: [^*]{0,8}/)?.[0]);
  off?.();
  store.resetDemo();
}

// ---------- sinkron online (server Firestore palsu) ----------
console.log('sinkron online');
{
  const tunggu = (ms = 20) => new Promise((r) => setTimeout(r, ms));
  let server = { sesi: [{ id: 'dari-laptop' }], nyeri: [], program: {}, programSebelumnya: {}, programBaru: {} };
  let gagalSekali = true;
  cek('tanpa Firebase status "mati"', store.getSinkron().status === 'mati');
  store.pasangSinkron({
    jedaUlang: 10,
    async transaksi(ubah) {
      if (gagalSekali) { gagalSekali = false; throw new Error('offline'); }
      server = ubah(structuredClone(server));
    },
  });
  data.simpanNyeri({ skala: 6 });
  await tunggu(60);
  cek('perubahan lokal ditumpuk di atas data server (tidak menimpa sesi laptop)',
    server.sesi[0]?.id === 'dari-laptop' && server.nyeri.at(-1)?.skala === 6, JSON.stringify(server));
  cek('gagal kirim dicoba ulang', gagalSekali === false && server.nyeri.length === 1);
  store.terimaRemote({ ...server, sesi: [...server.sesi, { id: 'dari-hp' }] });
  cek('data dari perangkat lain muncul', store.getState().sesi.some((x) => x.id === 'dari-hp'));
  store.resetDemo();
  await tunggu();
  cek('reset ikut mengosongkan data online', server.sesi.length === 0 && server.nyeri.length === 0);
}

console.log(`\n${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
