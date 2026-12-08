// Router hash sederhana: '#/pasien/hendra' -> { path: '/pasien/:id', params: {id:'hendra'} }.
// render(el, params) boleh mengembalikan fungsi cleanup (dipanggil saat pindah layar).

function cocok(pola, path) {
  const a = pola.split('/'), b = path.split('/');
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

export function createRouter(routes, el, { awal }) {
  let cleanup = null, sekarang = null;

  function jalan() {
    const path = location.hash.replace(/^#/, '') || awal;
    let params = null;
    const route = routes.find((r) => (params = cocok(r.path, path)));
    if (!route) { location.replace(`#${awal}`); return; }
    if (typeof cleanup === 'function') cleanup();
    cleanup = null;
    sekarang = { path: route.path, params };
    // Wadah baru tiap layar, jadi event listener layar lama ikut hilang.
    const wadah = document.createElement('div');
    el.replaceChildren(wadah);
    window.scrollTo?.(0, 0);
    cleanup = route.render(wadah, params);
  }

  window.addEventListener('hashchange', jalan);
  jalan();
  return {
    get sekarang() { return sekarang; },
    ke(path) { if (location.hash === `#${path}`) jalan(); else location.hash = path; },
    ganti(path) { location.replace(`#${path}`); },
    muatUlang: jalan,
  };
}
