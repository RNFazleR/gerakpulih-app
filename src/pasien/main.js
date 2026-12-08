// Entry app pasien (HP). Router hash: #/beranda, #/pasang, #/sesi, #/nyeri, #/ringkasan, #/riwayat
import '../styles.css';
import { createRouter } from '../lib/router.js';
import { sensor } from '../sensor/index.js';
import { beranda } from './screens/beranda.js';
import { pasang } from './screens/pasang.js';
import { sesi } from './screens/sesi.js';
import { nyeri } from './screens/nyeri.js';
import { ringkasan } from './screens/ringkasan.js';
import { riwayat } from './screens/riwayat.js';
import { pasangDemoPanel } from './demoPanel.js';
import { getSesi, sesiAktif } from './sesiState.js';

// Mulai dengan sensor simulasi supaya demo langsung jalan tanpa alat.
sensor.pakai('mock');

createRouter([
  { path: '/beranda', render: beranda },
  { path: '/pasang', render: pasang },
  { path: '/sesi', render: sesi },
  { path: '/nyeri', render: nyeri },
  { path: '/ringkasan', render: ringkasan },
  { path: '/riwayat', render: riwayat },
], document.getElementById('app'), { awal: '/beranda' });

// Pasien mengetuk alat 2x (ev=nyeri dari firmware) -> buka Lapor Nyeri.
sensor.onSample((s) => {
  if (s.ev !== 'nyeri' || !sesiAktif() || location.hash === '#/nyeri') return;
  getSesi().dijeda = true;
  location.hash = '/nyeri';
});

if (new URLSearchParams(location.search).get('demo') !== '0') pasangDemoPanel();
