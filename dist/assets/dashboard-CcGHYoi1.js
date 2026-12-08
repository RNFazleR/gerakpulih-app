import{e as l,F as K,i as h,f as k,s as W,a as H,h as D,L as P,B as L,g as O,b as G}from"./store-xrH-6Byr.js";import{S as B,u as q,g as U,a as N,b as J,c as Q,d as V,s as X,e as z,f as F,h as Y,i as Z,j as tt}from"./pasienData-BpN4pZFR.js";function R(){return`<header class="fixed top-0 inset-x-0 z-30 bg-white border-b border-outline-variant">
    <div class="h-16 px-8 max-w-[1440px] mx-auto flex items-center justify-between">
      <a href="#/" class="text-d-headline-sm text-primary-container tracking-tight hover:opacity-80">GerakPulih</a>
      <div class="flex items-center gap-3"><span class="text-d-body-md text-on-surface-variant">${l(K.nama)} · ${l(K.peran)}</span>
        <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center">${h("person","text-on-primary text-[18px]")}</div></div>
    </div></header>`}const j={red:{bg:"bg-st-red-bg",fg:"text-st-red",dot:"bg-st-red",line:"border-st-red-line"},amber:{bg:"bg-st-amber-bg",fg:"text-st-amber",dot:"bg-st-amber",line:"border-st-amber-line"},blue:{bg:"bg-st-blue-bg",fg:"text-st-blue",dot:"bg-st-blue",line:"border-st-blue-line"},green:{bg:"bg-st-green-bg",fg:"text-st-green",dot:"bg-st-green",line:"border-st-green-line"}};function C(s){const a=B[s],r=j[a.warna];return`<span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full whitespace-nowrap ${r.bg} ${r.fg} text-d-label-md font-medium">
    <span class="w-2 h-2 rounded-full ${r.dot}"></span>${l(a.label)}</span>`}function et(s){const a=s>=7?j.red:s>=4?j.amber:j.green;return`<span class="px-3 py-1 rounded-full ${a.bg} ${a.fg} font-semibold text-sm whitespace-nowrap">${s} / 10</span>`}function at(s,a){const $=s.map(u=>u.sudutMaks),o=Math.floor((Math.min(...$,a)-8)/20)*20,i=Math.ceil((Math.max(...$,a)+8)/20)*20,t=u=>64+(s.length===1?666/2:u*666/(s.length-1)),n=u=>30+(i-u)*254/(i-o);let d="";for(let u=o;u<=i;u+=20)d+=`<line x1="64" x2="730" y1="${n(u)}" y2="${n(u)}" stroke="#e5e7eb"/><text x="52" y="${n(u)+5}" text-anchor="end" font-size="15" fill="#6e7977">${u}°</text>`;const m=[...new Set([0,Math.floor((s.length-1)/2),s.length-1])].map(u=>`<text x="${t(u)}" y="318" text-anchor="middle" font-size="15" fill="#6e7977">${k(s[u].tanggal)}</text>`).join(""),v=s.map((u,S)=>`${S?"L":"M"} ${t(S).toFixed(1)} ${n(u.sudutMaks).toFixed(1)}`).join(" "),b=s.map((u,S)=>{const I=S===s.length-1;return`<circle cx="${t(S).toFixed(1)}" cy="${n(u.sudutMaks).toFixed(1)}" r="${I?7:5.5}" fill="${I?"#0f766e":"#fff"}" stroke="#0f766e" stroke-width="2.5"><title>${k(u.tanggal)}: ${u.sudutMaks}°</title></circle>`}).join(""),y=s.at(-1),T=t(s.length-1),M=n(y.sudutMaks),w=n(a);return`<svg viewBox="0 0 760 330" class="w-full h-auto" role="img" aria-label="Grafik sudut lutut maksimal ${s.length} sesi, dari ${s[0].sudutMaks} ke ${y.sudutMaks} derajat, target ${a} derajat">
    ${d}
    <line x1="64" x2="730" y1="${w}" y2="${w}" stroke="#005c55" stroke-width="2" stroke-dasharray="7 6"/>
    <rect x="78" y="${w-25}" width="96" height="24" rx="5" fill="#e7f5ec"/><text x="126" y="${w-8}" text-anchor="middle" font-size="15" font-weight="600" fill="#005c55">Target ${a}°</text>
    <path d="${v}" fill="none" stroke="#0f766e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${b}
    <rect x="${T-27}" y="${M-44}" width="54" height="28" rx="6" fill="#0f766e"/><text x="${T}" y="${M-24}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${y.sudutMaks}°</text>
    ${m}
  </svg>`}let _=0;function st(s){let a=document.getElementById("toast");a||(a=document.createElement("div"),a.id="toast",a.setAttribute("role","status"),a.className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-on-surface text-white text-d-body-lg shadow-xl transition-opacity",document.body.appendChild(a)),a.textContent=s,a.style.opacity="1",clearTimeout(_),_=setTimeout(()=>{a.style.opacity="0"},2600)}const nt=[{id:"perhatian",warna:"red",label:s=>`${s} perlu perhatian`},{id:"siap",warna:"blue",label:s=>`${s} siap naik program`},{id:"sesuai",warna:"green",label:s=>`${s} sesuai program`}];function it(s){let a=null,r="";function c(e){const x=B[e.status],g=j[x.warna],$=e.kepatuhanMinggu/7*100,o=e.status==="hubungi"?"bg-st-red":e.status==="perhatian"?"bg-st-amber":"bg-[#15803D]",i=e.status==="sesuai"?`<span class="text-d-body-md text-on-surface-variant">${l(e.alasan)}</span>`:`<span class="text-d-label-lg font-bold ${g.fg}">${l(e.alasan)}</span>`;return`<tr data-id="${l(e.id)}" tabindex="0" role="link" aria-label="Lihat detail ${l(e.nama)}"
      class="h-[72px] border-b border-surface-container-high cursor-pointer hover:bg-primary-fixed/30 focus:bg-primary-fixed/30 transition-colors">
      <td class="pl-6 pr-4">${C(e.status)}</td>
      <td class="px-4 whitespace-nowrap"><div class="text-d-title-md text-on-surface">${l(e.nama)}</div>
        <div class="text-d-caption text-on-surface-variant">${l(e.operasi)} · minggu ${e.minggu}</div></td>
      <td class="px-4">${i}</td>
      <td class="px-4 whitespace-nowrap text-d-body-md">${e.latihanTerakhir===D()?"Hari ini":l(k(e.latihanTerakhir))}</td>
      <td class="pl-4 pr-6 whitespace-nowrap"><div class="flex items-center gap-3">
        <div class="w-28 h-2 rounded-full bg-surface-container-low overflow-hidden"><div class="h-full rounded-full ${o}" style="width:${$.toFixed(1)}%"></div></div>
        <span class="text-d-label-lg font-bold text-on-surface">${e.kepatuhanMinggu}/7</span></div></td>
      <td class="pr-6 text-right">${h("chevron_right","text-primary-container text-[22px] align-middle")}</td></tr>`}function p(){const e=q(U()),x=o=>e.filter(i=>B[i.status].grup===o).length,g=e.filter(o=>(!a||B[o.status].grup===a)&&o.nama.toLowerCase().includes(r.toLowerCase())),$=nt.map(o=>{const i=j[o.warna],t=a===o.id;return`<button type="button" data-filter="${o.id}" aria-pressed="${t}"
        class="h-[52px] px-4 rounded-xl border flex items-center gap-2.5 text-[17px] font-bold ${i.fg} ${i.bg} ${t?"ring-2 ring-offset-2 ring-current":i.line}">
        <span class="w-2.5 h-2.5 rounded-full ${i.dot}"></span><span>${o.label(x(o.id))}</span></button>`}).join("");s.innerHTML=`${R()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8">
        <h1 class="text-d-headline-lg text-on-surface">Pasien</h1>
        <p class="text-d-body-md text-on-surface-variant mt-1">Diurutkan dari yang paling perlu perhatian · ${l(H(D()))} · ${e.length} pasien aktif</p>
        <div class="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div class="flex flex-wrap items-center gap-3" role="group" aria-label="Filter status pasien">${$}</div>
          <div class="flex flex-col gap-2 w-full sm:w-72"><label class="text-d-label-md font-medium text-on-surface" for="cari">Cari pasien</label>
            <input id="cari" type="search" value="${l(r)}" placeholder="Nama pasien" autocomplete="off"
              class="w-full h-12 px-4 rounded-lg bg-white border border-outline text-d-body-lg placeholder:text-on-surface-variant focus:outline-none focus:border-2 focus:border-primary-container"></div>
        </div>
        <div class="mt-6 bg-white border border-outline-variant rounded-xl overflow-hidden"><div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-outline-variant text-d-label-md font-medium text-on-surface-variant">
              <th class="py-3.5 pl-6 pr-4">Status</th><th class="py-3.5 px-4">Pasien</th><th class="py-3.5 px-4">Alasan</th>
              <th class="py-3.5 px-4">Latihan terakhir</th><th class="py-3.5 pl-4 pr-6">Kepatuhan minggu ini</th><th class="w-10" aria-label="Aksi"></th></tr></thead>
            <tbody>${g.map(c).join("")||'<tr><td colspan="6" class="px-6 py-8 text-center text-d-body-lg text-on-surface-variant">Tidak ada pasien yang cocok.</td></tr>'}</tbody>
          </table></div></div>
        <p class="mt-4 text-d-caption text-on-surface-variant">Urutan dan alasan dibuat sistem dari data alat; keputusan tetap di tangan fisioterapis.</p>
      </div></main>`}return s.addEventListener("click",e=>{const x=e.target.closest("[data-filter]");if(x){a=a===x.dataset.filter?null:x.dataset.filter,p();return}const g=e.target.closest("tr[data-id]");g&&(location.hash=`/pasien/${g.dataset.id}`)}),s.addEventListener("keydown",e=>{const x=e.target.closest("tr[data-id]");x&&(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),location.hash=`/pasien/${x.dataset.id}`)}),s.addEventListener("input",e=>{if(e.target.id!=="cari")return;r=e.target.value;const x=e.target.selectionStart;p();const g=s.querySelector("#cari");g.focus(),g.setSelectionRange(x,x)}),p(),W(p)}const lt={0:{ikon:"close",cls:"bg-surface-container-low text-outline",label:"terlewat"},1:{ikon:"check",cls:"bg-primary-container text-on-primary",label:"1 sesi"},2:{ikon:"done_all",cls:"bg-primary text-on-primary",label:"2 sesi"}};function rt(s,{id:a}){function r(){const c=N(a);if(!c){location.replace("#/");return}const p=J(a).slice(-14),e=Q(a),x=V(a).slice(0,5),g=e.filter(n=>n.sesi>0).length,o=[e.slice(0,7),e.slice(7,14)].filter(n=>n.length).map(n=>`<div class="flex items-center gap-2">
      <span class="text-d-caption text-secondary w-24 shrink-0">${k(n[0].tanggal)}–${k(n.at(-1).tanggal)}</span>
      <div class="flex items-center gap-2 flex-1 justify-between">${n.map(d=>{const f=lt[Math.min(2,d.sesi)];return`<div class="w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${f.cls}" title="${k(d.tanggal)}: ${f.label}" aria-label="${k(d.tanggal)}: ${f.label}">${h(f.ikon,"text-[18px]")}</div>`}).join("")}</div></div>`).join(""),i=x.map((n,d)=>`<div class="h-14 flex items-center justify-between px-2 ${d<x.length-1?"border-b border-surface-container-high":""}">
      <div class="flex items-center gap-2"><span class="text-d-body-md text-on-surface font-medium">${k(n.tanggal)}${n.waktu?` · ${l(n.waktu)}`:""}</span>
        <span class="text-outline text-xs">·</span><span class="text-d-body-md text-on-surface-variant">${n.latihan?l(P[n.latihan].nama):"Di luar sesi"}</span></div>
      ${et(n.skala)}</div>`).join("")||'<p class="text-d-body-md text-on-surface-variant py-4">Belum ada laporan nyeri.</p>',t=p.at(-1).sudutMaks-p[0].sudutMaks;s.innerHTML=`${R()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div class="flex flex-col gap-1">
            <a href="#/" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${h("chevron_left","text-[18px] mr-1")}Semua pasien</a>
            <div class="flex flex-wrap items-center gap-3 mt-1"><h1 class="text-d-headline-lg text-on-surface">${l(c.nama)}</h1>${C(c.status)}</div>
            <p class="text-d-body-lg text-on-surface-variant">${l(c.diagnosis||`Pasca ${c.operasi} ${c.sisi}`)} · minggu ${c.minggu} · ${c.usia} tahun</p>
          </div>
          <div class="flex items-center gap-3">
            <button type="button" data-act="hubungi" class="h-[52px] px-5 rounded-[10px] bg-white border border-[#8A94A0] hover:bg-surface-container-low text-[#1E293B] text-d-label-lg font-medium inline-flex items-center gap-2">${h("call","text-[20px]")}Hubungi</button>
            <a href="#/pasien/${l(a)}/program" class="h-[52px] px-5 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2">${h("tune","text-[20px]")}Atur program</a>
          </div>
        </div>
        <section class="bg-st-blue-bg rounded-xl px-6 py-5 flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
          <div class="flex items-start gap-3 flex-1">${h("auto_awesome","text-st-blue text-[22px] mt-0.5")}
            <p class="text-d-body-lg text-on-surface"><span class="text-st-blue font-semibold">Saran sistem</span> · ${l(X(c,p,e))}</p></div>
          <span class="text-d-body-md text-on-surface-variant shrink-0">Keputusan tetap di tangan fisioterapis</span>
        </section>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section class="lg:col-span-7 bg-white rounded-xl p-6 flex flex-col gap-3">
            <div class="flex items-center justify-between"><h2 class="text-d-headline-sm text-on-surface">Sudut lutut maksimal per sesi</h2>
              <span class="text-d-caption text-on-surface-variant">${p.length} sesi terakhir</span></div>
            ${at(p,c.target)}
            <div class="flex flex-wrap items-center justify-between gap-2 text-d-caption text-on-surface-variant">
              <span>* Diukur sensor gerak tiap sesi mandiri di rumah.</span>
              <span class="font-medium text-primary-container">Kenaikan total: ${t>=0?"+":""}${t}°</span></div>
          </section>
          <div class="lg:col-span-5 flex flex-col gap-6">
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-4">Kepatuhan ${e.length} hari</h2>
              <div class="flex flex-col gap-4">${o}</div>
              <div class="mt-4 pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                <span class="text-d-title-md text-on-surface">${g} dari ${e.length} hari latihan</span>
                <div class="flex items-center gap-4 text-d-caption text-secondary">
                  <span class="inline-flex items-center gap-1">${h("check","text-[16px] text-primary-container")}1 sesi</span>
                  <span class="inline-flex items-center gap-1">${h("done_all","text-[16px] text-primary")}2 sesi</span>
                  <span class="inline-flex items-center gap-1">${h("close","text-[16px] text-outline")}Terlewat</span></div>
              </div>
            </section>
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-2">Laporan nyeri (skala 0–10)</h2>
              <div class="flex flex-col">${i}</div>
            </section>
          </div>
        </div>
      </div></main>`}return s.addEventListener("click",c=>{c.target.closest('[data-act="hubungi"]')&&st(`Demo: panggilan ke ${N(a).nama} belum tersambung ke telepon.`)}),r(),W(r)}const A={set:{label:"Set",rentang:L.set,langkah:1,satuan:""},repetisi:{label:"Repetisi",rentang:L.repetisi,langkah:1,satuan:""},target:{label:"Target sudut",rentang:L.target,langkah:L.langkahTarget,satuan:"°"}},E=s=>s==="target"?`Target sudut (${L.target.join("–")}°)`:`${A[s].label} (${L[s].join("–")})`;function ot(s,{id:a}){const r=N(a);if(!r){location.replace("#/");return}const c=z(a),p=c.map(i=>({...i})),e={},x=(i,t)=>Number.isInteger(t)&&t>=A[i].rentang[0]&&t<=A[i].rentang[1],g=()=>Object.keys(e).length>0;function $(i,t){const n=A[t],d=p[i][t],f=`${i}:${t}`,m=e[f],v=c[i][t]!==d&&m===void 0,b=m!==void 0,y=P[p[i].latihan].nama,T=(w,u)=>`<button type="button" data-step="${w}" data-i="${i}" data-f="${t}" ${u?"disabled":""}
      aria-label="${w==="+"?"Tambah":"Kurangi"} ${n.label.toLowerCase()} ${l(y)}"
      class="w-14 h-full flex items-center justify-center text-primary-container text-2xl font-bold hover:bg-surface-container-low disabled:opacity-30 disabled:cursor-not-allowed">${w==="+"?"+":"−"}</button>`,M=`galat-${i}-${t}`;return`<div class="flex flex-col gap-1.5">
      <span class="lg:hidden text-d-label-md font-semibold text-on-surface-variant" aria-hidden="true">${E(t)}</span>
      <div class="h-16 w-[220px] rounded-[10px] border ${b?"border-2 border-st-red":v?"border-2 border-primary-container":"border-[#8A94A0]"} bg-white flex items-stretch overflow-hidden focus-within:ring-2 focus-within:ring-primary-container focus-within:ring-offset-2">
        ${T("-",b||d<=n.rentang[0])}
        <label class="flex-1 flex items-center justify-center border-x border-[#8A94A0]">
          <span class="sr-only">${n.label} ${l(y)}</span>
          <input data-i="${i}" data-f="${t}" inputmode="numeric" value="${l(m??d)}" aria-invalid="${b}"${b?` aria-describedby="${M}"`:""}
            class="w-16 text-center text-[22px] font-semibold text-on-surface bg-transparent focus:outline-none"><span class="text-[22px] font-semibold">${n.satuan}</span></label>
        ${T("+",b||d>=n.rentang[1])}
      </div>
      ${b?`<span id="${M}" class="text-d-label-md font-semibold text-st-red" role="alert">Harus ${n.rentang[0]}–${n.rentang[1]}${n.satuan}</span>`:""}
      ${v?`<span class="text-d-label-md"><b class="text-primary-container">Diubah</b> <span class="text-on-surface-variant">· sebelumnya ${c[i][t]}${n.satuan}</span></span>`:""}
    </div>`}function o(){var d,f;const i=(f=(d=document.activeElement)==null?void 0:d.matches)!=null&&f.call(d,"input[data-i]")?`${document.activeElement.dataset.i}:${document.activeElement.dataset.f}`:null,t=p.map((m,v)=>{const b=P[m.latihan],y=b.targetBisaDiubah?$(v,"target"):`<div class="flex flex-col gap-1.5"><span class="lg:hidden text-d-label-md font-semibold text-on-surface-variant">Target sudut</span><span class="text-d-body-lg text-on-surface-variant">${l(b.targetTetapLabel)}</span></div>`;return`<tr class="flex flex-wrap gap-x-2 pb-4 lg:pb-0 lg:table-row ${v<p.length-1?"border-b border-outline-variant":""}">
        <td class="w-full lg:w-auto px-6 pt-6 pb-2 lg:py-6 lg:pl-8 lg:pr-4 align-top"><div class="text-d-title-md text-on-surface">${l(b.nama)}</div><div class="text-d-body-md text-on-surface-variant">${l(b.deskripsi)}</div></td>
        <td class="px-6 py-2 lg:py-6 lg:px-4 align-top">${$(v,"set")}</td>
        <td class="px-6 py-2 lg:py-6 lg:px-4 align-top">${$(v,"repetisi")}</td>
        <td class="px-6 py-2 lg:py-6 lg:pl-4 lg:pr-8 align-top">${y}</td></tr>`}).join(""),n=F(c,p).length;if(s.innerHTML=`${R()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div class="flex flex-col gap-1">
            <a href="#/pasien/${l(a)}" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${h("chevron_left","text-[18px] mr-1")}${l(r.nama)}</a>
            <h1 class="text-d-headline-lg text-on-surface mt-1">Atur program latihan</h1>
            <p class="text-d-body-lg text-on-surface-variant">${l(r.nama)} · Pasca ${l(r.operasi)} ${l(r.sisi)} · minggu ${r.minggu}</p>
          </div>
          <dl class="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-outline-variant bg-white px-6 py-3 text-d-body-md">
            <dt class="text-d-label-md font-semibold uppercase tracking-wide text-on-surface-variant">Data terakhir</dt>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Sudut maks</dt><dd class="font-semibold">${r.sudutMaks}°</dd></div>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Nyeri terakhir</dt><dd class="font-semibold">${r.nyeriTerakhir}/10</dd></div>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Kepatuhan</dt><dd class="font-semibold">${r.kepatuhanMinggu}/7 hari</dd></div>
          </dl>
        </div>
        <div class="bg-white border border-outline-variant rounded-xl overflow-x-auto">
          <table class="block lg:table w-full text-left border-collapse lg:min-w-[900px]">
            <thead class="hidden lg:table-header-group bg-surface-container-low/60"><tr class="border-b border-outline-variant text-d-label-lg font-semibold text-on-surface-variant">
              <th class="py-4 pl-8 pr-4">Latihan</th><th class="py-4 px-4">${E("set")}</th>
              <th class="py-4 px-4">${E("repetisi")}</th><th class="py-4 pl-4 pr-8">${E("target")}</th></tr></thead>
            <tbody class="block lg:table-row-group">${t}</tbody></table></div>
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <p class="flex items-start gap-2 text-d-body-lg text-on-surface-variant max-w-xl">${h("info","text-[22px] mt-0.5")}Berlaku mulai sesi berikutnya. ${l(r.nama)} akan mendapat notifikasi di aplikasinya.</p>
          <div class="flex items-center gap-3">
            <button type="button" data-act="batal" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low">Batal</button>
            <button type="button" data-act="simpan" ${g()?"disabled":""} class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">${h("check","text-[20px]")}Simpan program${n?` (${n} perubahan)`:""}</button>
          </div>
        </div>
      </div></main>`,i){const[m,v]=i.split(":"),b=s.querySelector(`input[data-i="${m}"][data-f="${v}"]`);if(b){b.focus();const y=b.value.length;b.setSelectionRange(y,y)}}}s.addEventListener("click",i=>{const t=i.target.closest("[data-step],[data-act]");if(!(!t||t.disabled)){if(t.dataset.step){const n=Number(t.dataset.i),d=t.dataset.f,f=A[d],m=p[n][d]+(t.dataset.step==="+"?f.langkah:-f.langkah);p[n][d]=Math.min(f.rentang[1],Math.max(f.rentang[0],m)),o()}t.dataset.act==="batal"&&(!(F(c,p).length||g())||confirm("Buang perubahan yang belum disimpan?"))&&(location.hash=`/pasien/${a}`),t.dataset.act==="simpan"&&!g()&&(Y(a,p),location.hash=`/pasien/${a}/tersimpan`)}}),s.addEventListener("input",i=>{const t=i.target.closest("input[data-i]");if(!t)return;const n=Number(t.dataset.i),d=t.dataset.f,f=`${n}:${d}`,m=Number(t.value.trim());t.value.trim()!==""&&x(d,m)?(p[n][d]=m,delete e[f]):e[f]=t.value,o()}),o()}function dt(s,{id:a}){const r=N(a);if(!r){location.replace("#/");return}const c=z(a),p=Z(a)||c,e=O().programBaru[a],x=e?`${H(e.tanggal)}, ${G(new Date(e.waktu))}`:H(D()),g=(o,i)=>{const t=p.find(m=>m.latihan===o.latihan),n=o[i],d=i==="target"?"°":"",f=t&&t[i]!==n?`<span class="ml-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-st-green-bg text-primary text-d-label-md font-medium">● Diperbarui · dari ${t[i]}${d}</span>`:"";return`<span class="text-[22px] font-semibold text-on-surface">${n}${d}</span>${f}`},$=c.map((o,i)=>{const t=P[o.latihan];return`<tr class="${i<c.length-1?"border-b border-outline-variant":""}">
      <td class="py-6 pl-8 pr-4"><div class="text-d-title-md text-on-surface">${l(t.nama)}</div><div class="text-d-body-md text-on-surface-variant">${l(t.deskripsi)}</div></td>
      <td class="py-6 px-4">${g(o,"set")}</td><td class="py-6 px-4">${g(o,"repetisi")}</td>
      <td class="py-6 pl-4 pr-8">${t.targetBisaDiubah?g(o,"target"):`<span class="text-d-body-lg text-on-surface-variant">${l(t.targetTetapLabel)}</span>`}</td></tr>`}).join("");s.innerHTML=`${R()}
    <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
      <div class="flex flex-col gap-1">
        <a href="#/pasien/${l(a)}" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${h("chevron_left","text-[18px] mr-1")}${l(r.nama)}</a>
        <h1 class="text-d-headline-lg text-on-surface mt-1">Program latihan</h1>
        <p class="text-d-body-lg text-on-surface-variant">${l(r.nama)} · Pasca ${l(r.operasi)} ${l(r.sisi)} · minggu ${r.minggu}</p>
      </div>
      <section class="rounded-xl border border-st-green-line bg-st-green-bg px-6 py-5 flex items-center gap-4" role="status">
        <div class="w-10 h-10 rounded-full bg-st-green flex items-center justify-center shrink-0">${h("check","text-white text-[22px]")}</div>
        <p class="text-d-body-lg text-st-green"><b>Program tersimpan dan dikirim ke aplikasi ${l(r.nama)}.</b> · Berlaku mulai sesi berikutnya · ${l(x)}</p>
      </section>
      <div class="bg-white border border-outline-variant rounded-xl overflow-x-auto">
        <table class="w-full text-left border-collapse min-w-[800px]">
          <thead class="bg-surface-container-low/60"><tr class="border-b border-outline-variant text-d-label-lg font-semibold text-on-surface-variant">
            <th class="py-4 pl-8 pr-4">Latihan</th><th class="py-4 px-4">Set</th><th class="py-4 px-4">Repetisi</th><th class="py-4 pl-4 pr-8">Target sudut</th></tr></thead>
          <tbody>${$}</tbody></table></div>
      <div class="flex justify-end gap-3">
        <a href="#/pasien/${l(a)}" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low inline-flex items-center">Lihat detail pasien</a>
        <a href="#/" class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center">Kembali ke daftar pasien</a>
      </div>
    </div></main>`}tt([{path:"/",render:it},{path:"/pasien/:id",render:rt},{path:"/pasien/:id/program",render:ot},{path:"/pasien/:id/tersimpan",render:dt}],document.getElementById("app"),{awal:"/"});
