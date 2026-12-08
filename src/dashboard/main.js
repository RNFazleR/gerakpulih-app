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

createRouter([
  { path: '/', render: daftar },
  { path: '/pasien/:id', render: detail },
  { path: '/pasien/:id/program', render: aturProgram },
  { path: '/pasien/:id/tersimpan', render: tersimpan },
], document.getElementById('app'), { awal: '/' });
