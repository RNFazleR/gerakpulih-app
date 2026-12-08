import{F as I,s as _,h as N,L as B,B as k,g as C}from"./store-DBkTcYXM.js";import{e as r,S as E,f as w,u as O,g as G,a as H,b as P,c as q,d as U,h as J,s as Q,i as W,j as F,k as V,l as X,m as Y,n as Z}from"./pasienData-B_pLKV8p.js";const h=(s,t="")=>`<span class="material-symbols-outlined ${t}" aria-hidden="true">${s}</span>`;function R(){return`<header class="fixed top-0 inset-x-0 z-30 bg-white border-b border-outline-variant">
    <div class="h-16 px-8 max-w-[1440px] mx-auto flex items-center justify-between">
      <a href="#/" class="text-d-headline-sm text-primary-container tracking-tight hover:opacity-80">GerakPulih</a>
      <div class="flex items-center gap-3"><span class="text-d-body-md text-on-surface-variant">${r(I.nama)} · ${r(I.peran)}</span>
        <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center">${h("person","text-on-primary text-[18px]")}</div></div>
    </div></header>`}const T={red:{bg:"bg-st-red-bg",fg:"text-st-red",dot:"bg-st-red",line:"border-st-red-line"},amber:{bg:"bg-st-amber-bg",fg:"text-st-amber",dot:"bg-st-amber",line:"border-st-amber-line"},blue:{bg:"bg-st-blue-bg",fg:"text-st-blue",dot:"bg-st-blue",line:"border-st-blue-line"},green:{bg:"bg-st-green-bg",fg:"text-st-green",dot:"bg-st-green",line:"border-st-green-line"}};function z(s){const t=E[s],l=T[t.warna];return`<span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full whitespace-nowrap ${l.bg} ${l.fg} text-d-label-md font-medium">
    <span class="w-2 h-2 rounded-full ${l.dot}"></span>${r(t.label)}</span>`}function tt(s){const t=s>=7?T.red:s>=4?T.amber:T.green;return`<span class="px-3 py-1 rounded-full ${t.bg} ${t.fg} font-semibold text-sm whitespace-nowrap">${s} / 10</span>`}function et(s,t){const $=s.map(x=>x.sudutMaks),o=Math.floor((Math.min(...$,t)-8)/20)*20,i=Math.ceil((Math.max(...$,t)+8)/20)*20,a=x=>64+(s.length===1?666/2:x*666/(s.length-1)),n=x=>30+(i-x)*254/(i-o);let d="";for(let x=o;x<=i;x+=20)d+=`<line x1="64" x2="730" y1="${n(x)}" y2="${n(x)}" stroke="#e5e7eb"/><text x="52" y="${n(x)+5}" text-anchor="end" font-size="15" fill="#6e7977">${x}°</text>`;const b=[...new Set([0,Math.floor((s.length-1)/2),s.length-1])].map(x=>`<text x="${a(x)}" y="318" text-anchor="middle" font-size="15" fill="#6e7977">${w(s[x].tanggal)}</text>`).join(""),v=s.map((x,M)=>`${M?"L":"M"} ${a(M).toFixed(1)} ${n(x.sudutMaks).toFixed(1)}`).join(" "),m=s.map((x,M)=>{const D=M===s.length-1;return`<circle cx="${a(M).toFixed(1)}" cy="${n(x.sudutMaks).toFixed(1)}" r="${D?7:5.5}" fill="${D?"#0f766e":"#fff"}" stroke="#0f766e" stroke-width="2.5"><title>${w(x.tanggal)}: ${x.sudutMaks}°</title></circle>`}).join(""),y=s.at(-1),S=a(s.length-1),L=n(y.sudutMaks),j=n(t);return`<svg viewBox="0 0 760 330" class="w-full h-auto" role="img" aria-label="Grafik sudut lutut maksimal ${s.length} sesi, dari ${s[0].sudutMaks} ke ${y.sudutMaks} derajat, target ${t} derajat">
    ${d}
    <line x1="64" x2="730" y1="${j}" y2="${j}" stroke="#005c55" stroke-width="2" stroke-dasharray="7 6"/>
    <rect x="78" y="${j-25}" width="96" height="24" rx="5" fill="#e7f5ec"/><text x="126" y="${j-8}" text-anchor="middle" font-size="15" font-weight="600" fill="#005c55">Target ${t}°</text>
    <path d="${v}" fill="none" stroke="#0f766e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${m}
    <rect x="${S-27}" y="${L-44}" width="54" height="28" rx="6" fill="#0f766e"/><text x="${S}" y="${L-24}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${y.sudutMaks}°</text>
    ${b}
  </svg>`}let K=0;function at(s){let t=document.getElementById("toast");t||(t=document.createElement("div"),t.id="toast",t.setAttribute("role","status"),t.className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-on-surface text-white text-d-body-lg shadow-xl transition-opacity",document.body.appendChild(t)),t.textContent=s,t.style.opacity="1",clearTimeout(K),K=setTimeout(()=>{t.style.opacity="0"},2600)}const st=[{id:"perhatian",warna:"red",label:s=>`${s} perlu perhatian`},{id:"siap",warna:"blue",label:s=>`${s} siap naik program`},{id:"sesuai",warna:"green",label:s=>`${s} sesuai program`}];function nt(s){let t=null,l="";function c(e){const u=E[e.status],f=T[u.warna],$=e.kepatuhanMinggu/7*100,o=e.status==="hubungi"?"bg-st-red":e.status==="perhatian"?"bg-st-amber":"bg-[#15803D]",i=e.status==="sesuai"?`<span class="text-d-body-md text-on-surface-variant">${r(e.alasan)}</span>`:`<span class="text-d-label-lg font-bold ${f.fg}">${r(e.alasan)}</span>`;return`<tr data-id="${r(e.id)}" tabindex="0" role="link" aria-label="Lihat detail ${r(e.nama)}"
      class="h-[72px] border-b border-surface-container-high cursor-pointer hover:bg-primary-fixed/30 focus:bg-primary-fixed/30 transition-colors">
      <td class="pl-6 pr-4">${z(e.status)}</td>
      <td class="px-4 whitespace-nowrap"><div class="text-d-title-md text-on-surface">${r(e.nama)}</div>
        <div class="text-d-caption text-on-surface-variant">${r(e.operasi)} · minggu ${e.minggu}</div></td>
      <td class="px-4">${i}</td>
      <td class="px-4 whitespace-nowrap text-d-body-md">${e.latihanTerakhir===N()?"Hari ini":r(w(e.latihanTerakhir))}</td>
      <td class="pl-4 pr-6 whitespace-nowrap"><div class="flex items-center gap-3">
        <div class="w-28 h-2 rounded-full bg-surface-container-low overflow-hidden"><div class="h-full rounded-full ${o}" style="width:${$.toFixed(1)}%"></div></div>
        <span class="text-d-label-lg font-bold text-on-surface">${e.kepatuhanMinggu}/7</span></div></td>
      <td class="pr-6 text-right">${h("chevron_right","text-primary-container text-[22px] align-middle")}</td></tr>`}function p(){const e=O(G()),u=o=>e.filter(i=>E[i.status].grup===o).length,f=e.filter(o=>(!t||E[o.status].grup===t)&&o.nama.toLowerCase().includes(l.toLowerCase())),$=st.map(o=>{const i=T[o.warna],a=t===o.id;return`<button type="button" data-filter="${o.id}" aria-pressed="${a}"
        class="h-[52px] px-4 rounded-xl border flex items-center gap-2.5 text-[17px] font-bold ${i.fg} ${i.bg} ${a?"ring-2 ring-offset-2 ring-current":i.line}">
        <span class="w-2.5 h-2.5 rounded-full ${i.dot}"></span><span>${o.label(u(o.id))}</span></button>`}).join("");s.innerHTML=`${R()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8">
        <h1 class="text-d-headline-lg text-on-surface">Pasien</h1>
        <p class="text-d-body-md text-on-surface-variant mt-1">Diurutkan dari yang paling perlu perhatian · ${r(H(N()))} · ${e.length} pasien aktif</p>
        <div class="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div class="flex flex-wrap items-center gap-3" role="group" aria-label="Filter status pasien">${$}</div>
          <div class="flex flex-col gap-2 w-full sm:w-72"><label class="text-d-label-md font-medium text-on-surface" for="cari">Cari pasien</label>
            <input id="cari" type="search" value="${r(l)}" placeholder="Nama pasien" autocomplete="off"
              class="w-full h-12 px-4 rounded-lg bg-white border border-outline text-d-body-lg placeholder:text-on-surface-variant focus:outline-none focus:border-2 focus:border-primary-container"></div>
        </div>
        <div class="mt-6 bg-white border border-outline-variant rounded-xl overflow-hidden"><div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-outline-variant text-d-label-md font-medium text-on-surface-variant">
              <th class="py-3.5 pl-6 pr-4">Status</th><th class="py-3.5 px-4">Pasien</th><th class="py-3.5 px-4">Alasan</th>
              <th class="py-3.5 px-4">Latihan terakhir</th><th class="py-3.5 pl-4 pr-6">Kepatuhan minggu ini</th><th class="w-10" aria-label="Aksi"></th></tr></thead>
            <tbody>${f.map(c).join("")||'<tr><td colspan="6" class="px-6 py-8 text-center text-d-body-lg text-on-surface-variant">Tidak ada pasien yang cocok.</td></tr>'}</tbody>
          </table></div></div>
        <p class="mt-4 text-d-caption text-on-surface-variant">Urutan dan alasan dibuat sistem dari data alat; keputusan tetap di tangan fisioterapis.</p>
      </div></main>`}return s.addEventListener("click",e=>{const u=e.target.closest("[data-filter]");if(u){t=t===u.dataset.filter?null:u.dataset.filter,p();return}const f=e.target.closest("tr[data-id]");f&&(location.hash=`/pasien/${f.dataset.id}`)}),s.addEventListener("keydown",e=>{const u=e.target.closest("tr[data-id]");u&&(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),location.hash=`/pasien/${u.dataset.id}`)}),s.addEventListener("input",e=>{if(e.target.id!=="cari")return;l=e.target.value;const u=e.target.selectionStart;p();const f=s.querySelector("#cari");f.focus(),f.setSelectionRange(u,u)}),p(),_(p)}const it={0:{ikon:"close",cls:"bg-surface-container-low text-outline",label:"terlewat"},1:{ikon:"check",cls:"bg-primary-container text-on-primary",label:"1 sesi"},2:{ikon:"done_all",cls:"bg-primary text-on-primary",label:"2 sesi"}};function rt(s,{id:t}){function l(){const c=P(t);if(!c){location.replace("#/");return}const p=q(t).slice(-14),e=U(t),u=J(t).slice(0,5),f=e.filter(n=>n.sesi>0).length,o=[e.slice(0,7),e.slice(7,14)].filter(n=>n.length).map(n=>`<div class="flex items-center gap-2">
      <span class="text-d-caption text-secondary w-24 shrink-0">${w(n[0].tanggal)}–${w(n.at(-1).tanggal)}</span>
      <div class="flex items-center gap-2 flex-1 justify-between">${n.map(d=>{const g=it[Math.min(2,d.sesi)];return`<div class="w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${g.cls}" title="${w(d.tanggal)}: ${g.label}" aria-label="${w(d.tanggal)}: ${g.label}">${h(g.ikon,"text-[18px]")}</div>`}).join("")}</div></div>`).join(""),i=u.map((n,d)=>`<div class="h-14 flex items-center justify-between px-2 ${d<u.length-1?"border-b border-surface-container-high":""}">
      <div class="flex items-center gap-2"><span class="text-d-body-md text-on-surface font-medium">${w(n.tanggal)}${n.waktu?` · ${r(n.waktu)}`:""}</span>
        <span class="text-outline text-xs">·</span><span class="text-d-body-md text-on-surface-variant">${n.latihan?r(B[n.latihan].nama):"Di luar sesi"}</span></div>
      ${tt(n.skala)}</div>`).join("")||'<p class="text-d-body-md text-on-surface-variant py-4">Belum ada laporan nyeri.</p>',a=p.at(-1).sudutMaks-p[0].sudutMaks;s.innerHTML=`${R()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div class="flex flex-col gap-1">
            <a href="#/" class="inline-flex items-center text-primary-container text-d-label-md font-medium hover:underline w-fit">${h("chevron_left","text-[18px] mr-1")}Semua pasien</a>
            <div class="flex flex-wrap items-center gap-3 mt-1"><h1 class="text-d-headline-lg text-on-surface">${r(c.nama)}</h1>${z(c.status)}</div>
            <p class="text-d-body-lg text-on-surface-variant">${r(c.diagnosis||`Pasca ${c.operasi} ${c.sisi}`)} · minggu ${c.minggu} · ${c.usia} tahun</p>
          </div>
          <div class="flex items-center gap-3">
            <button type="button" data-act="hubungi" class="h-[52px] px-5 rounded-[10px] bg-white border border-[#8A94A0] hover:bg-surface-container-low text-[#1E293B] text-d-label-lg font-medium inline-flex items-center gap-2">${h("call","text-[20px]")}Hubungi</button>
            <a href="#/pasien/${r(t)}/program" class="h-[52px] px-5 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2">${h("tune","text-[20px]")}Atur program</a>
          </div>
        </div>
        <section class="bg-st-blue-bg rounded-xl px-6 py-5 flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
          <div class="flex items-start gap-3 flex-1">${h("auto_awesome","text-st-blue text-[22px] mt-0.5")}
            <p class="text-d-body-lg text-on-surface"><span class="text-st-blue font-semibold">Saran sistem</span> · ${r(Q(c,p,e))}</p></div>
          <span class="text-d-body-md text-on-surface-variant shrink-0">Keputusan tetap di tangan fisioterapis</span>
        </section>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section class="lg:col-span-7 bg-white rounded-xl p-6 flex flex-col gap-3">
            <div class="flex items-center justify-between"><h2 class="text-d-headline-sm text-on-surface">Sudut lutut maksimal per sesi</h2>
              <span class="text-d-caption text-on-surface-variant">${p.length} sesi terakhir</span></div>
            ${et(p,c.target)}
            <div class="flex flex-wrap items-center justify-between gap-2 text-d-caption text-on-surface-variant">
              <span>* Diukur sensor gerak tiap sesi mandiri di rumah.</span>
              <span class="font-medium text-primary-container">Kenaikan total: ${a>=0?"+":""}${a}°</span></div>
          </section>
          <div class="lg:col-span-5 flex flex-col gap-6">
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-4">Kepatuhan ${e.length} hari</h2>
              <div class="flex flex-col gap-4">${o}</div>
              <div class="mt-4 pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                <span class="text-d-title-md text-on-surface">${f} dari ${e.length} hari latihan</span>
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
      </div></main>`}return s.addEventListener("click",c=>{c.target.closest('[data-act="hubungi"]')&&at(`Demo: panggilan ke ${P(t).nama} belum tersambung ke telepon.`)}),l(),_(l)}const A={set:{label:"Set",rentang:k.set,langkah:1,satuan:""},repetisi:{label:"Repetisi",rentang:k.repetisi,langkah:1,satuan:""},target:{label:"Target sudut",rentang:k.target,langkah:k.langkahTarget,satuan:"°"}};function lt(s,{id:t}){const l=P(t);if(!l){location.replace("#/");return}const c=W(t),p=c.map(i=>({...i})),e={},u=(i,a)=>Number.isInteger(a)&&a>=A[i].rentang[0]&&a<=A[i].rentang[1],f=()=>Object.keys(e).length>0;function $(i,a){const n=A[a],d=p[i][a],g=`${i}:${a}`,b=e[g],v=c[i][a]!==d&&b===void 0,m=b!==void 0,y=B[p[i].latihan].nama,S=(L,j)=>`<button type="button" data-step="${L}" data-i="${i}" data-f="${a}" ${j?"disabled":""}
      aria-label="${L==="+"?"Tambah":"Kurangi"} ${n.label.toLowerCase()} ${r(y)}"
      class="w-14 h-full flex items-center justify-center text-primary-container text-2xl font-bold hover:bg-surface-container-low disabled:opacity-30 disabled:cursor-not-allowed">${L==="+"?"+":"−"}</button>`;return`<div class="flex flex-col gap-1.5">
      <div class="h-16 w-[220px] rounded-[10px] border ${m?"border-2 border-st-red":v?"border-2 border-primary-container":"border-[#8A94A0]"} bg-white flex items-stretch overflow-hidden">
        ${S("-",m||d<=n.rentang[0])}
        <label class="flex-1 flex items-center justify-center border-x border-[#8A94A0]">
          <span class="sr-only">${n.label} ${r(y)}</span>
          <input data-i="${i}" data-f="${a}" inputmode="numeric" value="${r(b??d)}" aria-invalid="${m}"
            class="w-16 text-center text-[22px] font-semibold text-on-surface bg-transparent focus:outline-none"><span class="text-[22px] font-semibold">${n.satuan}</span></label>
        ${S("+",m||d>=n.rentang[1])}
      </div>
      ${m?`<span class="text-d-label-md font-semibold text-st-red" role="alert">Harus ${n.rentang[0]}–${n.rentang[1]}${n.satuan}</span>`:""}
      ${v?`<span class="text-d-label-md"><b class="text-primary-container">Diubah</b> <span class="text-on-surface-variant">· sebelumnya ${c[i][a]}${n.satuan}</span></span>`:""}
    </div>`}function o(){var d,g;const i=(g=(d=document.activeElement)==null?void 0:d.matches)!=null&&g.call(d,"input[data-i]")?`${document.activeElement.dataset.i}:${document.activeElement.dataset.f}`:null,a=p.map((b,v)=>{const m=B[b.latihan],y=m.targetBisaDiubah?$(v,"target"):`<span class="text-d-body-lg text-on-surface-variant">${r(m.targetTetapLabel)}</span>`;return`<tr class="${v<p.length-1?"border-b border-outline-variant":""}">
        <td class="py-6 pl-8 pr-4 align-top"><div class="text-d-title-md text-on-surface">${r(m.nama)}</div><div class="text-d-body-md text-on-surface-variant">${r(m.deskripsi)}</div></td>
        <td class="py-6 px-4 align-top">${$(v,"set")}</td>
        <td class="py-6 px-4 align-top">${$(v,"repetisi")}</td>
        <td class="py-6 pl-4 pr-8 align-top">${y}</td></tr>`}).join(""),n=F(c,p).length;if(s.innerHTML=`${R()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div class="flex flex-col gap-1">
            <a href="#/pasien/${r(t)}" class="inline-flex items-center text-primary-container text-d-label-md font-medium hover:underline w-fit">${h("chevron_left","text-[18px] mr-1")}${r(l.nama)}</a>
            <h1 class="text-d-headline-lg text-on-surface mt-1">Atur program latihan</h1>
            <p class="text-d-body-lg text-on-surface-variant">${r(l.nama)} · Pasca ${r(l.operasi)} ${r(l.sisi)} · minggu ${l.minggu}</p>
          </div>
          <dl class="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-outline-variant bg-white px-6 py-3 text-d-body-md">
            <dt class="text-d-label-md font-semibold uppercase tracking-wide text-on-surface-variant">Data terakhir</dt>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Sudut maks</dt><dd class="font-semibold">${l.sudutMaks}°</dd></div>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Nyeri terakhir</dt><dd class="font-semibold">${l.nyeriTerakhir}/10</dd></div>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Kepatuhan</dt><dd class="font-semibold">${l.kepatuhanMinggu}/7 hari</dd></div>
          </dl>
        </div>
        <div class="bg-white border border-outline-variant rounded-xl overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[900px]">
            <thead class="bg-surface-container-low/60"><tr class="border-b border-outline-variant text-d-label-lg font-semibold text-on-surface-variant">
              <th class="py-4 pl-8 pr-4">Latihan</th><th class="py-4 px-4">Set (${k.set.join("–")})</th>
              <th class="py-4 px-4">Repetisi (${k.repetisi.join("–")})</th><th class="py-4 pl-4 pr-8">Target sudut (${k.target.join("–")}°)</th></tr></thead>
            <tbody>${a}</tbody></table></div>
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <p class="flex items-start gap-2 text-d-body-lg text-on-surface-variant max-w-xl">${h("info","text-[22px] mt-0.5")}Berlaku mulai sesi berikutnya. ${r(l.nama)} akan mendapat notifikasi di aplikasinya.</p>
          <div class="flex items-center gap-3">
            <button type="button" data-act="batal" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low">Batal</button>
            <button type="button" data-act="simpan" ${f()?"disabled":""} class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">${h("check","text-[20px]")}Simpan program${n?` (${n} perubahan)`:""}</button>
          </div>
        </div>
      </div></main>`,i){const[b,v]=i.split(":"),m=s.querySelector(`input[data-i="${b}"][data-f="${v}"]`);if(m){m.focus();const y=m.value.length;m.setSelectionRange(y,y)}}}s.addEventListener("click",i=>{const a=i.target.closest("[data-step],[data-act]");if(!(!a||a.disabled)){if(a.dataset.step){const n=Number(a.dataset.i),d=a.dataset.f,g=A[d],b=p[n][d]+(a.dataset.step==="+"?g.langkah:-g.langkah);p[n][d]=Math.min(g.rentang[1],Math.max(g.rentang[0],b)),o()}a.dataset.act==="batal"&&(!(F(c,p).length||f())||confirm("Buang perubahan yang belum disimpan?"))&&(location.hash=`/pasien/${t}`),a.dataset.act==="simpan"&&!f()&&(V(t,p),location.hash=`/pasien/${t}/tersimpan`)}}),s.addEventListener("input",i=>{const a=i.target.closest("input[data-i]");if(!a)return;const n=Number(a.dataset.i),d=a.dataset.f,g=`${n}:${d}`,b=Number(a.value.trim());a.value.trim()!==""&&u(d,b)?(p[n][d]=b,delete e[g]):e[g]=a.value,o()}),o()}function ot(s,{id:t}){const l=P(t);if(!l){location.replace("#/");return}const c=W(t),p=X(t)||c,e=C().programBaru[t],u=e?`${H(e.tanggal)}, ${Y(new Date(e.waktu))}`:H(N()),f=(o,i)=>{const a=p.find(b=>b.latihan===o.latihan),n=o[i],d=i==="target"?"°":"",g=a&&a[i]!==n?`<span class="ml-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-st-green-bg text-primary text-d-label-md font-medium">● Diperbarui · dari ${a[i]}${d}</span>`:"";return`<span class="text-[22px] font-semibold text-on-surface">${n}${d}</span>${g}`},$=c.map((o,i)=>{const a=B[o.latihan];return`<tr class="${i<c.length-1?"border-b border-outline-variant":""}">
      <td class="py-6 pl-8 pr-4"><div class="text-d-title-md text-on-surface">${r(a.nama)}</div><div class="text-d-body-md text-on-surface-variant">${r(a.deskripsi)}</div></td>
      <td class="py-6 px-4">${f(o,"set")}</td><td class="py-6 px-4">${f(o,"repetisi")}</td>
      <td class="py-6 pl-4 pr-8">${a.targetBisaDiubah?f(o,"target"):`<span class="text-d-body-lg text-on-surface-variant">${r(a.targetTetapLabel)}</span>`}</td></tr>`}).join("");s.innerHTML=`${R()}
    <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
      <div class="flex flex-col gap-1">
        <a href="#/pasien/${r(t)}" class="inline-flex items-center text-primary-container text-d-label-md font-medium hover:underline w-fit">${h("chevron_left","text-[18px] mr-1")}${r(l.nama)}</a>
        <h1 class="text-d-headline-lg text-on-surface mt-1">Program latihan</h1>
        <p class="text-d-body-lg text-on-surface-variant">${r(l.nama)} · Pasca ${r(l.operasi)} ${r(l.sisi)} · minggu ${l.minggu}</p>
      </div>
      <section class="rounded-xl border border-st-green-line bg-st-green-bg px-6 py-5 flex items-center gap-4" role="status">
        <div class="w-10 h-10 rounded-full bg-st-green flex items-center justify-center shrink-0">${h("check","text-white text-[22px]")}</div>
        <p class="text-d-body-lg text-st-green"><b>Program tersimpan dan dikirim ke aplikasi ${r(l.nama)}.</b> · Berlaku mulai sesi berikutnya · ${r(u)}</p>
      </section>
      <div class="bg-white border border-outline-variant rounded-xl overflow-x-auto">
        <table class="w-full text-left border-collapse min-w-[800px]">
          <thead class="bg-surface-container-low/60"><tr class="border-b border-outline-variant text-d-label-lg font-semibold text-on-surface-variant">
            <th class="py-4 pl-8 pr-4">Latihan</th><th class="py-4 px-4">Set</th><th class="py-4 px-4">Repetisi</th><th class="py-4 pl-4 pr-8">Target sudut</th></tr></thead>
          <tbody>${$}</tbody></table></div>
      <div class="flex justify-end gap-3">
        <a href="#/pasien/${r(t)}" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low inline-flex items-center">Lihat detail pasien</a>
        <a href="#/" class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center">Kembali ke daftar pasien</a>
      </div>
    </div></main>`}Z([{path:"/",render:nt},{path:"/pasien/:id",render:rt},{path:"/pasien/:id/program",render:lt},{path:"/pasien/:id/tersimpan",render:ot}],document.getElementById("app"),{awal:"/"});
