import{e as n,F as G,i as h,f as k,s as W,a as _,h as B,L as E,B as T,g as tt,b as et}from"./store-Cvi5_uwa.js";import{S as H,u as at,g as Q,a as I,b as st,c as nt,d as it,k as rt,s as lt,t as ot,e as V,f as q,h as dt,i as ct,j as pt}from"./pasienData-CUZNEjIo.js";function K(){return`<header class="fixed top-0 inset-x-0 z-30 bg-white border-b border-outline-variant">
    <div class="h-16 px-8 max-w-[1440px] mx-auto flex items-center justify-between">
      <a href="#/" class="text-d-headline-sm text-primary-container tracking-tight hover:opacity-80">GerakPulih</a>
      <div class="flex items-center gap-3"><span class="text-d-body-md text-on-surface-variant">${n(G.nama)} · ${n(G.peran)}</span>
        <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center">${h("person","text-on-primary text-[18px]")}</div></div>
    </div></header>`}const M={red:{bg:"bg-st-red-bg",fg:"text-st-red",dot:"bg-st-red",line:"border-st-red-line"},amber:{bg:"bg-st-amber-bg",fg:"text-st-amber",dot:"bg-st-amber",line:"border-st-amber-line"},blue:{bg:"bg-st-blue-bg",fg:"text-st-blue",dot:"bg-st-blue",line:"border-st-blue-line"},green:{bg:"bg-st-green-bg",fg:"text-st-green",dot:"bg-st-green",line:"border-st-green-line"}};function X(s){const t=H[s],c=M[t.warna];return`<span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full whitespace-nowrap ${c.bg} ${c.fg} text-d-label-md font-medium">
    <span class="w-2 h-2 rounded-full ${c.dot}"></span>${n(t.label)}</span>`}function ut(s){const t=s>=7?M.red:s>=4?M.amber:M.green;return`<span class="px-3 py-1 rounded-full ${t.bg} ${t.fg} font-semibold text-sm whitespace-nowrap">${s} / 10</span>`}function xt(s,t){var C;const $=s.filter(o=>!o.meragukan),p=$.map(o=>o.sudutMaks),i=Math.floor((Math.min(...p,t)-8)/20)*20,e=Math.ceil((Math.max(...p,t)+8)/20)*20,d=o=>64+(s.length===1?666/2:o*666/(s.length-1)),l=o=>30+(e-Math.min(e,Math.max(i,o)))*254/(e-i);let m="";for(let o=i;o<=e;o+=20)m+=`<line x1="64" x2="730" y1="${l(o)}" y2="${l(o)}" stroke="#e5e7eb"/><text x="52" y="${l(o)+5}" text-anchor="end" font-size="15" fill="#6e7977">${o}°</text>`;const y=[...new Set([0,Math.floor((s.length-1)/2),s.length-1])].map(o=>`<text x="${d(o)}" y="318" text-anchor="middle" font-size="15" fill="#6e7977">${k(s[o].tanggal)}</text>`).join(""),r=s.map((o,L)=>({d:o,i:L})).filter(({d:o})=>!o.meragukan),v=r.map(({d:o,i:L},S)=>`${S?"L":"M"} ${d(L).toFixed(1)} ${l(o.sudutMaks).toFixed(1)}`).join(" "),w=(C=r.at(-1))==null?void 0:C.i,N=s.map((o,L)=>{const S=d(L).toFixed(1),D=l(o.sudutMaks).toFixed(1);if(o.meragukan){const Z=o.sudutMaks>e;return`<g><circle cx="${S}" cy="${D}" r="6" fill="#fff" stroke="#8A94A0" stroke-width="2" stroke-dasharray="3 2"/>
        <text x="${S}" y="${Z?Number(D)+26:Number(D)-12}" text-anchor="middle" font-size="13" font-weight="600" fill="#5b6670">${o.sudutMaks}°?</text>
        <title>${k(o.tanggal)}: ${o.sudutMaks}° — tidak wajar, perlu dicek</title></g>`}const O=L===w;return`<circle cx="${S}" cy="${D}" r="${O?7:5.5}" fill="${O?"#0f766e":"#fff"}" stroke="#0f766e" stroke-width="2.5"><title>${k(o.tanggal)}: ${o.sudutMaks}°</title></circle>`}).join(""),j=s[w],F=j?`<rect x="${d(w)-27}" y="${l(j.sudutMaks)-44}" width="54" height="28" rx="6" fill="#0f766e"/><text x="${d(w)}" y="${l(j.sudutMaks)-24}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${j.sudutMaks}°</text>`:"",z=s.length-$.length,P=l(t);return`<svg viewBox="0 0 760 330" class="w-full h-auto" role="img" aria-label="${$.length?`Grafik sudut lutut maksimal ${s.length} sesi, dari ${$[0].sudutMaks} ke ${j.sudutMaks} derajat, target ${t} derajat${z?`, ${z} titik tidak wajar ditandai abu-abu`:""}`:`Grafik sudut lutut maksimal, semua ${s.length} titik tidak wajar`}">
    ${m}
    <line x1="64" x2="730" y1="${P}" y2="${P}" stroke="#005c55" stroke-width="2" stroke-dasharray="7 6"/>
    <rect x="78" y="${P-25}" width="96" height="24" rx="5" fill="#e7f5ec"/><text x="126" y="${P-8}" text-anchor="middle" font-size="15" font-weight="600" fill="#005c55">Target ${t}°</text>
    <path d="${v}" fill="none" stroke="#0f766e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${N}
    ${F}
    ${y}
  </svg>`}let U=0;function Y(s){let t=document.getElementById("toast");t||(t=document.createElement("div"),t.id="toast",t.setAttribute("role","status"),t.className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-on-surface text-white text-d-body-lg shadow-xl transition-opacity",document.body.appendChild(t)),t.textContent=s,t.style.opacity="1",clearTimeout(U),U=setTimeout(()=>{t.style.opacity="0"},2600)}const gt=[{id:"perhatian",warna:"red",label:s=>`${s} perlu perhatian`},{id:"siap",warna:"blue",label:s=>`${s} siap naik program`},{id:"sesuai",warna:"green",label:s=>`${s} sesuai program`}];function ft(s){let t=null,c="";function u(a){const f=H[a.status],b=M[f.warna],$=a.kepatuhanMinggu/7*100,p=a.status==="hubungi"?"bg-st-red":a.status==="perhatian"?"bg-st-amber":"bg-[#15803D]",i=a.status==="sesuai"?`<span class="text-d-body-md text-on-surface-variant">${n(a.alasan)}</span>`:`<span class="text-d-label-lg font-bold ${b.fg}">${n(a.alasan)}</span>`;return`<tr data-id="${n(a.id)}" tabindex="0" role="link" aria-label="Lihat detail ${n(a.nama)}"
      class="h-[72px] border-b border-surface-container-high cursor-pointer hover:bg-primary-fixed/30 focus:bg-primary-fixed/30 transition-colors">
      <td class="pl-6 pr-4">${X(a.status)}</td>
      <td class="px-4 whitespace-nowrap"><div class="flex items-center gap-2"><span class="text-d-title-md text-on-surface">${n(a.nama)}</span>${a.nyeriBaru?`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-st-red text-white text-[13px] font-semibold">${h("notifications","text-[14px]")}Laporan baru</span>`:""}</div>
        <div class="text-d-caption text-on-surface-variant">${n(a.operasi)} · minggu ${a.minggu}</div></td>
      <td class="px-4">${i}</td>
      <td class="px-4 whitespace-nowrap text-d-body-md">${a.latihanTerakhir===B()?"Hari ini":n(k(a.latihanTerakhir))}</td>
      <td class="pl-4 pr-6 whitespace-nowrap"><div class="flex items-center gap-3">
        <div class="w-28 h-2 rounded-full bg-surface-container-low overflow-hidden"><div class="h-full rounded-full ${p}" style="width:${$.toFixed(1)}%"></div></div>
        <span class="text-d-label-lg font-bold text-on-surface">${a.kepatuhanMinggu}/7</span></div></td>
      <td class="pr-6 text-right">${h("chevron_right","text-primary-container text-[22px] align-middle")}</td></tr>`}function g(){const a=at(Q()),f=p=>a.filter(i=>H[i.status].grup===p).length,b=a.filter(p=>(!t||H[p.status].grup===t)&&p.nama.toLowerCase().includes(c.toLowerCase())),$=gt.map(p=>{const i=M[p.warna],e=t===p.id;return`<button type="button" data-filter="${p.id}" aria-pressed="${e}"
        class="h-[52px] px-4 rounded-xl border flex items-center gap-2.5 text-[17px] font-bold ${i.fg} ${i.bg} ${e?"ring-2 ring-offset-2 ring-current":i.line}">
        <span class="w-2.5 h-2.5 rounded-full ${i.dot}"></span><span>${p.label(f(p.id))}</span></button>`}).join("");s.innerHTML=`${K()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8">
        <h1 class="text-d-headline-lg text-on-surface">Pasien</h1>
        <p class="text-d-body-md text-on-surface-variant mt-1">Diurutkan dari yang paling perlu perhatian · ${n(_(B()))} · ${a.length} pasien aktif</p>
        <div class="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div class="flex flex-wrap items-center gap-3" role="group" aria-label="Filter status pasien">${$}</div>
          <div class="flex flex-col gap-2 w-full sm:w-72"><label class="text-d-label-md font-medium text-on-surface" for="cari">Cari pasien</label>
            <input id="cari" type="search" value="${n(c)}" placeholder="Nama pasien" autocomplete="off"
              class="w-full h-12 px-4 rounded-lg bg-white border border-outline text-d-body-lg placeholder:text-on-surface-variant focus:outline-none focus:border-2 focus:border-primary-container"></div>
        </div>
        <div class="mt-6 bg-white border border-outline-variant rounded-xl overflow-hidden"><div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-outline-variant text-d-label-md font-medium text-on-surface-variant">
              <th class="py-3.5 pl-6 pr-4">Status</th><th class="py-3.5 px-4">Pasien</th><th class="py-3.5 px-4">Alasan</th>
              <th class="py-3.5 px-4">Latihan terakhir</th><th class="py-3.5 pl-4 pr-6">Kepatuhan minggu ini</th><th class="w-10" aria-label="Aksi"></th></tr></thead>
            <tbody>${b.map(u).join("")||'<tr><td colspan="6" class="px-6 py-8 text-center text-d-body-lg text-on-surface-variant">Tidak ada pasien yang cocok.</td></tr>'}</tbody>
          </table></div></div>
        <p class="mt-4 text-d-caption text-on-surface-variant">Urutan dan alasan dibuat sistem dari data alat; keputusan tetap di tangan fisioterapis.</p>
      </div></main>`}return s.addEventListener("click",a=>{const f=a.target.closest("[data-filter]");if(f){t=t===f.dataset.filter?null:f.dataset.filter,g();return}const b=a.target.closest("tr[data-id]");b&&(location.hash=`/pasien/${b.dataset.id}`)}),s.addEventListener("keydown",a=>{const f=a.target.closest("tr[data-id]");f&&(a.key==="Enter"||a.key===" ")&&(a.preventDefault(),location.hash=`/pasien/${f.dataset.id}`)}),s.addEventListener("input",a=>{if(a.target.id!=="cari")return;c=a.target.value;const f=a.target.selectionStart;g();const b=s.querySelector("#cari");b.focus(),b.setSelectionRange(f,f)}),g(),W(g)}const bt={0:{ikon:"close",cls:"bg-surface-container-low text-outline",label:"terlewat"},1:{ikon:"check",cls:"bg-primary-container text-on-primary",label:"1 sesi"},2:{ikon:"done_all",cls:"bg-primary text-on-primary",label:"2 sesi"}};function mt(s,{id:t}){function c(){const u=I(t);if(!u){location.replace("#/");return}const g=st(t).slice(-14),a=nt(t),f=it(t).slice(0,5),b=a.filter(r=>r.sesi>0).length,p=[a.slice(0,7),a.slice(7,14)].filter(r=>r.length).map(r=>`<div class="flex items-center gap-2">
      <span class="text-d-caption text-secondary w-24 shrink-0">${k(r[0].tanggal)}–${k(r.at(-1).tanggal)}</span>
      <div class="flex items-center gap-2 flex-1 justify-between">${r.map(v=>{const w=bt[Math.min(2,v.sesi)];return`<div class="w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${w.cls}" title="${k(v.tanggal)}: ${w.label}" aria-label="${k(v.tanggal)}: ${w.label}">${h(w.ikon,"text-[18px]")}</div>`}).join("")}</div></div>`).join(""),i=f.map((r,v)=>`<div class="h-14 flex items-center justify-between px-2 ${v<f.length-1?"border-b border-surface-container-high":""}">
      <div class="flex items-center gap-2"><span class="text-d-body-md text-on-surface font-medium">${k(r.tanggal)}${r.waktu?` · ${n(r.waktu)}`:""}</span>
        <span class="text-outline text-xs">·</span><span class="text-d-body-md text-on-surface-variant">${r.latihan?n(E[r.latihan].nama):"Di luar sesi"}</span></div>
      ${ut(r.skala)}</div>`).join("")||'<p class="text-d-body-md text-on-surface-variant py-4">Belum ada laporan nyeri.</p>',e=g.filter(r=>!r.meragukan),d=e.length?e.at(-1).sudutMaks-e[0].sudutMaks:0,l=g.filter(r=>r.meragukan),m=l.length?`<p class="flex items-start gap-2 rounded-lg bg-surface-container-low px-4 py-3 text-d-body-md text-on-surface">${h("help","text-[20px] text-on-surface-variant mt-0.5")}
          <span><b>Perlu dicek:</b> ${l.map(r=>`${r.sudutMaks}° (${n(k(r.tanggal))})`).join(", ")} di luar rentang wajar atau loncat terlalu jauh dari sesi sebelumnya. Kemungkinan alat bergeser atau kalibrasi salah. Titik abu-abu ini tidak dipakai untuk status, saran, dan kenaikan total.</span></p>`:"",x=u.nyeriTinggi,y=x?`<section class="rounded-xl border-2 border-st-red-line bg-st-red-bg px-6 py-4 flex items-start gap-3" role="alert">
          ${h("warning","text-st-red text-[24px] mt-0.5")}
          <p class="text-d-body-lg text-on-surface"><b class="text-st-red">Laporan nyeri tinggi ${x.skala}/10</b>
            · ${n(rt(x.tanggal,B()))}${x.waktu?` pukul ${n(x.waktu)}`:""} · ${x.latihan?n(E[x.latihan].nama):"di luar sesi"}${x.set?` (set ${x.set})`:""}.
            Di aplikasinya pasien diminta berhenti dan diberi tahu bahwa fisioterapis akan mendapat kabar.</p>
        </section>`:"";s.innerHTML=`${K()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div class="flex flex-col gap-1">
            <a href="#/" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${h("chevron_left","text-[18px] mr-1")}Semua pasien</a>
            <div class="flex flex-wrap items-center gap-3 mt-1"><h1 class="text-d-headline-lg text-on-surface">${n(u.nama)}</h1>${X(u.status)}</div>
            <p class="text-d-body-lg text-on-surface-variant">${n(u.diagnosis||`Pasca ${u.operasi} ${u.sisi}`)} · minggu ${u.minggu} · ${u.usia} tahun</p>
          </div>
          <div class="flex items-center gap-3">
            <button type="button" data-act="hubungi" class="h-[52px] px-5 rounded-[10px] bg-white border border-[#8A94A0] hover:bg-surface-container-low text-[#1E293B] text-d-label-lg font-medium inline-flex items-center gap-2">${h("call","text-[20px]")}Hubungi</button>
            <a href="#/pasien/${n(t)}/program" class="h-[52px] px-5 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2">${h("tune","text-[20px]")}Atur program</a>
          </div>
        </div>
        ${y}
        <section class="bg-st-blue-bg rounded-xl px-6 py-5 flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
          <div class="flex items-start gap-3 flex-1">${h("auto_awesome","text-st-blue text-[22px] mt-0.5")}
            <p class="text-d-body-lg text-on-surface"><span class="text-st-blue font-semibold">Saran sistem</span> · ${n(lt(u,g,a,B()))}</p></div>
          <span class="text-d-body-md text-on-surface-variant shrink-0">Keputusan tetap di tangan fisioterapis</span>
        </section>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section class="lg:col-span-7 bg-white rounded-xl p-6 flex flex-col gap-3">
            <div class="flex items-center justify-between"><h2 class="text-d-headline-sm text-on-surface">Sudut lutut maksimal per sesi</h2>
              <span class="text-d-caption text-on-surface-variant">${g.length} sesi terakhir</span></div>
            ${xt(g,u.target)}
            <div class="flex flex-wrap items-center justify-between gap-2 text-d-caption text-on-surface-variant">
              <span>* Diukur sensor gerak tiap sesi mandiri di rumah.</span>
              <span class="font-medium text-primary-container">Kenaikan total: ${d>=0?"+":""}${d}°</span></div>
            ${m}
          </section>
          <div class="lg:col-span-5 flex flex-col gap-6">
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-4">Kepatuhan ${a.length} hari</h2>
              <div class="flex flex-col gap-4">${p}</div>
              <div class="mt-4 pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                <span class="text-d-title-md text-on-surface">${b} dari ${a.length} hari latihan</span>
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
      </div></main>`,u.nyeriBaru&&ot(t)}return s.addEventListener("click",u=>{u.target.closest('[data-act="hubungi"]')&&Y(`Demo: panggilan ke ${I(t).nama} belum tersambung ke telepon.`)}),c(),W(c)}const A={set:{label:"Set",rentang:T.set,langkah:1,satuan:""},repetisi:{label:"Repetisi",rentang:T.repetisi,langkah:1,satuan:""},target:{label:"Target sudut",rentang:T.target,langkah:T.langkahTarget,satuan:"°"}},R=s=>s==="target"?`Target sudut (${T.target.join("–")}°)`:`${A[s].label} (${T[s].join("–")})`;function ht(s,{id:t}){const c=I(t);if(!c){location.replace("#/");return}const u=V(t),g=u.map(i=>({...i})),a={},f=(i,e)=>Number.isInteger(e)&&e>=A[i].rentang[0]&&e<=A[i].rentang[1],b=()=>Object.keys(a).length>0;function $(i,e){const d=A[e],l=g[i][e],m=`${i}:${e}`,x=a[m],y=u[i][e]!==l&&x===void 0,r=x!==void 0,v=E[g[i].latihan].nama,w=(j,F)=>`<button type="button" data-step="${j}" data-i="${i}" data-f="${e}" ${F?"disabled":""}
      aria-label="${j==="+"?"Tambah":"Kurangi"} ${d.label.toLowerCase()} ${n(v)}"
      class="w-14 h-full flex items-center justify-center text-primary-container text-2xl font-bold hover:bg-surface-container-low disabled:opacity-30 disabled:cursor-not-allowed">${j==="+"?"+":"−"}</button>`,N=`galat-${i}-${e}`;return`<div class="flex flex-col gap-1.5">
      <span class="lg:hidden text-d-label-md font-semibold text-on-surface-variant" aria-hidden="true">${R(e)}</span>
      <div class="h-16 w-[220px] rounded-[10px] border ${r?"border-2 border-st-red":y?"border-2 border-primary-container":"border-[#8A94A0]"} bg-white flex items-stretch overflow-hidden focus-within:ring-2 focus-within:ring-primary-container focus-within:ring-offset-2">
        ${w("-",r||l<=d.rentang[0])}
        <label class="flex-1 flex items-center justify-center border-x border-[#8A94A0]">
          <span class="sr-only">${d.label} ${n(v)}</span>
          <input data-i="${i}" data-f="${e}" inputmode="numeric" value="${n(x??l)}" aria-invalid="${r}"${r?` aria-describedby="${N}"`:""}
            class="w-16 text-center text-[22px] font-semibold text-on-surface bg-transparent focus:outline-none"><span class="text-[22px] font-semibold">${d.satuan}</span></label>
        ${w("+",r||l>=d.rentang[1])}
      </div>
      ${r?`<span id="${N}" class="text-d-label-md font-semibold text-st-red" role="alert">Harus ${d.rentang[0]}–${d.rentang[1]}${d.satuan}</span>`:""}
      ${y?`<span class="text-d-label-md"><b class="text-primary-container">Diubah</b> <span class="text-on-surface-variant">· sebelumnya ${u[i][e]}${d.satuan}</span></span>`:""}
    </div>`}function p(){var l,m;const i=(m=(l=document.activeElement)==null?void 0:l.matches)!=null&&m.call(l,"input[data-i]")?`${document.activeElement.dataset.i}:${document.activeElement.dataset.f}`:null,e=g.map((x,y)=>{const r=E[x.latihan],v=r.targetBisaDiubah?$(y,"target"):`<div class="flex flex-col gap-1.5"><span class="lg:hidden text-d-label-md font-semibold text-on-surface-variant">Target sudut</span><span class="text-d-body-lg text-on-surface-variant">${n(r.targetTetapLabel)}</span></div>`;return`<tr class="flex flex-wrap gap-x-2 pb-4 lg:pb-0 lg:table-row ${y<g.length-1?"border-b border-outline-variant":""}">
        <td class="w-full lg:w-auto px-6 pt-6 pb-2 lg:py-6 lg:pl-8 lg:pr-4 align-top"><div class="text-d-title-md text-on-surface">${n(r.nama)}</div><div class="text-d-body-md text-on-surface-variant">${n(r.deskripsi)}</div></td>
        <td class="px-6 py-2 lg:py-6 lg:px-4 align-top">${$(y,"set")}</td>
        <td class="px-6 py-2 lg:py-6 lg:px-4 align-top">${$(y,"repetisi")}</td>
        <td class="px-6 py-2 lg:py-6 lg:pl-4 lg:pr-8 align-top">${v}</td></tr>`}).join(""),d=q(u,g).length;if(s.innerHTML=`${K()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div class="flex flex-col gap-1">
            <a href="#/pasien/${n(t)}" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${h("chevron_left","text-[18px] mr-1")}${n(c.nama)}</a>
            <h1 class="text-d-headline-lg text-on-surface mt-1">Atur program latihan</h1>
            <p class="text-d-body-lg text-on-surface-variant">${n(c.nama)} · Pasca ${n(c.operasi)} ${n(c.sisi)} · minggu ${c.minggu}</p>
          </div>
          <dl class="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-outline-variant bg-white px-6 py-3 text-d-body-md">
            <dt class="text-d-label-md font-semibold uppercase tracking-wide text-on-surface-variant">Data terakhir</dt>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Sudut maks</dt><dd class="font-semibold">${c.sudutMaks}°</dd></div>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Nyeri terakhir</dt><dd class="font-semibold">${c.nyeriTerakhir}/10</dd></div>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Kepatuhan</dt><dd class="font-semibold">${c.kepatuhanMinggu}/7 hari</dd></div>
          </dl>
        </div>
        <div class="bg-white border border-outline-variant rounded-xl overflow-x-auto">
          <table class="block lg:table w-full text-left border-collapse lg:min-w-[900px]">
            <thead class="hidden lg:table-header-group bg-surface-container-low/60"><tr class="border-b border-outline-variant text-d-label-lg font-semibold text-on-surface-variant">
              <th class="py-4 pl-8 pr-4">Latihan</th><th class="py-4 px-4">${R("set")}</th>
              <th class="py-4 px-4">${R("repetisi")}</th><th class="py-4 pl-4 pr-8">${R("target")}</th></tr></thead>
            <tbody class="block lg:table-row-group">${e}</tbody></table></div>
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <p class="flex items-start gap-2 text-d-body-lg text-on-surface-variant max-w-xl">${h("info","text-[22px] mt-0.5")}Berlaku mulai sesi berikutnya. ${n(c.nama)} akan mendapat notifikasi di aplikasinya.</p>
          <div class="flex items-center gap-3">
            <button type="button" data-act="batal" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low">Batal</button>
            <button type="button" data-act="simpan" ${b()?"disabled":""} class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">${h("check","text-[20px]")}Simpan program${d?` (${d} perubahan)`:""}</button>
          </div>
        </div>
      </div></main>`,i){const[x,y]=i.split(":"),r=s.querySelector(`input[data-i="${x}"][data-f="${y}"]`);if(r){r.focus();const v=r.value.length;r.setSelectionRange(v,v)}}}s.addEventListener("click",i=>{const e=i.target.closest("[data-step],[data-act]");if(!(!e||e.disabled)){if(e.dataset.step){const d=Number(e.dataset.i),l=e.dataset.f,m=A[l],x=g[d][l]+(e.dataset.step==="+"?m.langkah:-m.langkah);g[d][l]=Math.min(m.rentang[1],Math.max(m.rentang[0],x)),p()}e.dataset.act==="batal"&&(!(q(u,g).length||b())||confirm("Buang perubahan yang belum disimpan?"))&&(location.hash=`/pasien/${t}`),e.dataset.act==="simpan"&&!b()&&(dt(t,g),location.hash=`/pasien/${t}/tersimpan`)}}),s.addEventListener("input",i=>{const e=i.target.closest("input[data-i]");if(!e)return;const d=Number(e.dataset.i),l=e.dataset.f,m=`${d}:${l}`,x=Number(e.value.trim());e.value.trim()!==""&&f(l,x)?(g[d][l]=x,delete a[m]):a[m]=e.value,p()}),p()}function $t(s,{id:t}){const c=I(t);if(!c){location.replace("#/");return}const u=V(t),g=ct(t)||u,a=tt().programBaru[t],f=a?`${_(a.tanggal)}, ${et(new Date(a.waktu))}`:_(B()),b=(p,i)=>{const e=g.find(x=>x.latihan===p.latihan),d=p[i],l=i==="target"?"°":"",m=e&&e[i]!==d?`<span class="ml-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-st-green-bg text-primary text-d-label-md font-medium">● Diperbarui · dari ${e[i]}${l}</span>`:"";return`<span class="text-[22px] font-semibold text-on-surface">${d}${l}</span>${m}`},$=u.map((p,i)=>{const e=E[p.latihan];return`<tr class="${i<u.length-1?"border-b border-outline-variant":""}">
      <td class="py-6 pl-8 pr-4"><div class="text-d-title-md text-on-surface">${n(e.nama)}</div><div class="text-d-body-md text-on-surface-variant">${n(e.deskripsi)}</div></td>
      <td class="py-6 px-4">${b(p,"set")}</td><td class="py-6 px-4">${b(p,"repetisi")}</td>
      <td class="py-6 pl-4 pr-8">${e.targetBisaDiubah?b(p,"target"):`<span class="text-d-body-lg text-on-surface-variant">${n(e.targetTetapLabel)}</span>`}</td></tr>`}).join("");s.innerHTML=`${K()}
    <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
      <div class="flex flex-col gap-1">
        <a href="#/pasien/${n(t)}" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${h("chevron_left","text-[18px] mr-1")}${n(c.nama)}</a>
        <h1 class="text-d-headline-lg text-on-surface mt-1">Program latihan</h1>
        <p class="text-d-body-lg text-on-surface-variant">${n(c.nama)} · Pasca ${n(c.operasi)} ${n(c.sisi)} · minggu ${c.minggu}</p>
      </div>
      <section class="rounded-xl border border-st-green-line bg-st-green-bg px-6 py-5 flex items-center gap-4" role="status">
        <div class="w-10 h-10 rounded-full bg-st-green flex items-center justify-center shrink-0">${h("check","text-white text-[22px]")}</div>
        <p class="text-d-body-lg text-st-green"><b>Program tersimpan dan dikirim ke aplikasi ${n(c.nama)}.</b> · Berlaku mulai sesi berikutnya · ${n(f)}</p>
      </section>
      <div class="bg-white border border-outline-variant rounded-xl overflow-x-auto">
        <table class="w-full text-left border-collapse min-w-[800px]">
          <thead class="bg-surface-container-low/60"><tr class="border-b border-outline-variant text-d-label-lg font-semibold text-on-surface-variant">
            <th class="py-4 pl-8 pr-4">Latihan</th><th class="py-4 px-4">Set</th><th class="py-4 px-4">Repetisi</th><th class="py-4 pl-4 pr-8">Target sudut</th></tr></thead>
          <tbody>${$}</tbody></table></div>
      <div class="flex justify-end gap-3">
        <a href="#/pasien/${n(t)}" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low inline-flex items-center">Lihat detail pasien</a>
        <a href="#/" class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center">Kembali ke daftar pasien</a>
      </div>
    </div></main>`}pt([{path:"/",render:ft},{path:"/pasien/:id",render:mt},{path:"/pasien/:id/program",render:ht},{path:"/pasien/:id/tersimpan",render:$t}],document.getElementById("app"),{awal:"/"});const J=new Set;W(()=>{for(const s of Q()){const t=s.nyeriTinggi;!(t!=null&&t.id)||J.has(t.id)||(J.add(t.id),Date.now()-Number(t.id.slice(1))<12e4&&Y(`${s.nama} melaporkan nyeri ${t.skala}/10${t.waktu?` pukul ${t.waktu}`:""}.`))}});
