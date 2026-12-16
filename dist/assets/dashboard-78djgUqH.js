import{e as t,F as ot,i as y,f as T,s as dt,a as st,b as et,h as W,L as C,c as kt,B as F,g as vt,d as wt}from"./store-puc2aPJE.js";import{S as Q,u as jt,g as xt,k as nt,s as Lt,a as X,b as Tt,c as Mt,d as St,e as At,H as at,f as Bt,t as Ht,h as Et,i as Nt,j as Pt,l as Rt,m as Dt,n as It,o as bt,p as ct,q as Kt,r as Ct,v as Wt}from"./pasienData-Xu9lfkM4.js";function Y(){return`<header class="fixed top-0 inset-x-0 z-30 bg-white border-b border-outline-variant">
    <div class="h-16 px-8 max-w-[1440px] mx-auto flex items-center justify-between">
      <a href="#/" class="text-d-headline-sm text-primary-container tracking-tight hover:opacity-80">GerakPulih</a>
      <div class="flex items-center gap-3"><span class="text-d-body-md text-on-surface-variant">${t(ot.nama)} · ${t(ot.peran)}</span>
        <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center">${y("person","text-on-primary text-[18px]")}</div></div>
    </div></header>`}const z={red:{bg:"bg-st-red-bg",fg:"text-st-red",dot:"bg-st-red",line:"border-st-red-line"},amber:{bg:"bg-st-amber-bg",fg:"text-st-amber",dot:"bg-st-amber",line:"border-st-amber-line"},blue:{bg:"bg-st-blue-bg",fg:"text-st-blue",dot:"bg-st-blue",line:"border-st-blue-line"},green:{bg:"bg-st-green-bg",fg:"text-st-green",dot:"bg-st-green",line:"border-st-green-line"},neutral:{bg:"bg-surface-container-low",fg:"text-on-surface-variant",dot:"bg-outline",line:"border-outline-variant"}};function ft(a){const e=Q[a],u=z[e.warna];return`<span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full whitespace-nowrap ${u.bg} ${u.fg} text-d-label-md font-medium">
    <span class="w-2 h-2 rounded-full ${u.dot}"></span>${t(e.label)}</span>`}function mt(a){const e=a>=7?z.red:a>=4?z.amber:z.green;return`<span class="px-3 py-1 rounded-full ${e.bg} ${e.fg} font-semibold text-sm whitespace-nowrap">${a} / 10</span>`}function ht(a){const e=[`${T(a.tanggal)}: ${a.sudutMaks}°`];typeof a.repetisi=="number"&&e.push(`${a.repetisi}/${a.repTarget??"?"} repetisi`);const u=typeof a.nyeriSesi=="number"?a.nyeriSesi:a.nyeri;return typeof u=="number"&&e.push(`nyeri ${u}/10`),a.dihentikan&&e.push("sesi dihentikan"),e.join(" · ")}function _t(a,e){if(!a.length)return"";const d=a.length,l=o=>64+(d===1?666/2:o*666/(d-1)),x=o=>{const L=a.findIndex(B=>B.tanggal===o);if(L>=0)return L;if(o<a[0].tanggal||o>a[d-1].tanggal)return null;const N=a.findIndex(B=>B.tanggal>o),R=a[N-1].tanggal,D=a[N].tanggal;return N-1+dt(R,o)/dt(R,D)},r=new Map;for(const o of e)typeof o.skala=="number"&&r.set(o.tanggal,Math.max(r.get(o.tanggal)??-1,o.skala));const i=[...r].map(([o,L])=>({tanggal:o,skala:L,i:x(o)})).filter(o=>o.i!==null).sort((o,L)=>o.i-L.i),c=o=>18+(10-o)*142/10,b=o=>o>=7?"#b91c1c":o>=4?"#b45309":"#15803d",m=i.map((o,L)=>`${L?"L":"M"} ${l(o.i).toFixed(1)} ${c(o.skala).toFixed(1)}`).join(" "),M=[0,5,10].map(o=>`<line x1="64" x2="730" y1="${c(o)}" y2="${c(o)}" stroke="#eef0f2"/><text x="52" y="${c(o)+5}" text-anchor="end" font-size="15" fill="#6e7977">${o}</text>`).join(""),S=[...new Set([0,Math.floor((d-1)/2),d-1])].map(o=>`<text x="${l(o)}" y="188" text-anchor="middle" font-size="15" fill="#6e7977">${T(a[o].tanggal)}</text>`).join(""),h=`<line x1="64" x2="730" y1="${c(7)}" y2="${c(7)}" stroke="#b91c1c" stroke-width="1.5" stroke-dasharray="5 5" opacity=".6"/>
    <text x="730" y="${c(7)-6}" text-anchor="end" font-size="15" font-weight="600" fill="#b91c1c">7 = perlu dihubungi</text>`,A=i.map(o=>`<circle cx="${l(o.i).toFixed(1)}" cy="${c(o.skala).toFixed(1)}" r="7" fill="${b(o.skala)}" stroke="#fff" stroke-width="2"><title>${T(o.tanggal)}: nyeri ${o.skala}/10</title></circle>`).join(""),j=i.length?`Grafik nyeri ${i.length} laporan: ${i.map(o=>`${T(o.tanggal)} ${o.skala}`).join(", ")}`:"Grafik nyeri: belum ada laporan nyeri di rentang ini";return`<svg viewBox="0 0 760 200" class="w-full h-auto" role="img" aria-label="${t(j)}">
    ${M}${h}
    ${i.length>1?`<path d="${m}" fill="none" stroke="#8A94A0" stroke-width="2.5" stroke-linejoin="round"/>`:""}
    ${A}${S}
    ${i.length?"":`<text x="${794/2}" y="${200/2}" text-anchor="middle" font-size="15" fill="#6e7977">Belum ada laporan nyeri di rentang ini</text>`}
  </svg>`}function Ft(a,e,u=null){var O;const l=a.filter(g=>!g.meragukan),x=l.map(g=>g.sudutMaks),r=Math.floor((Math.min(...x,e)-8)/20)*20,i=Math.ceil((Math.max(...x,e)+8)/20)*20,c=g=>64+(a.length===1?666/2:g*666/(a.length-1)),b=g=>30+(i-Math.min(i,Math.max(r,g)))*254/(i-r);let m="";for(let g=r;g<=i;g+=20)m+=`<line x1="64" x2="730" y1="${b(g)}" y2="${b(g)}" stroke="#e5e7eb"/><text x="52" y="${b(g)+5}" text-anchor="end" font-size="15" fill="#6e7977">${g}°</text>`;const S=[...new Set([0,Math.floor((a.length-1)/2),a.length-1])].map(g=>`<text x="${c(g)}" y="318" text-anchor="middle" font-size="15" fill="#6e7977">${T(a[g].tanggal)}</text>`).join(""),h=a.map((g,I)=>({d:g,i:I})).filter(({d:g})=>!g.meragukan),A=h.map(({d:g,i:I},H)=>`${H?"L":"M"} ${c(I).toFixed(1)} ${b(g.sudutMaks).toFixed(1)}`).join(" "),j=(O=h.at(-1))==null?void 0:O.i,o=a.map((g,I)=>{const H=c(I).toFixed(1),K=b(g.sudutMaks).toFixed(1);if(g.meragukan){const tt=g.sudutMaks>i;return`<g data-tgl="${g.tanggal}" style="cursor:pointer"><circle cx="${H}" cy="${K}" r="6" fill="#fff" stroke="#8A94A0" stroke-width="2" stroke-dasharray="3 2"/>
        <text x="${H}" y="${tt?Number(K)+26:Number(K)-12}" text-anchor="middle" font-size="13" font-weight="600" fill="#5b6670">${g.sudutMaks}°?</text>
        <title>${T(g.tanggal)}: ${g.sudutMaks}° — tidak wajar, perlu dicek</title></g>`}const E=I===j;return`<g data-tgl="${g.tanggal}" style="cursor:pointer"><circle cx="${H}" cy="${K}" r="14" fill="transparent"/><circle cx="${H}" cy="${K}" r="${E?7:5.5}" fill="${E?"#0f766e":"#fff"}" stroke="#0f766e" stroke-width="2.5"/><title>${t(ht(g))}</title></g>`}).join(""),L=a[j],N=L?`<rect x="${c(j)-27}" y="${b(L.sudutMaks)-44}" width="54" height="28" rx="6" fill="#0f766e"/><text x="${c(j)}" y="${b(L.sudutMaks)-24}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${L.sudutMaks}°</text>`:"",R=a.length-l.length,D=b(e),B=u?a.findIndex(g=>g.tanggal===u):-1,Z=B>=0?`<line x1="${c(B)}" x2="${c(B)}" y1="30" y2="284" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="3 4" opacity=".7"/>`:"";return`<svg viewBox="0 0 760 330" class="w-full h-auto" role="img" aria-label="${l.length?`Grafik sudut lutut maksimal ${a.length} sesi, dari ${l[0].sudutMaks} ke ${L.sudutMaks} derajat, target ${e} derajat${R?`, ${R} titik tidak wajar ditandai abu-abu`:""}`:`Grafik sudut lutut maksimal, semua ${a.length} titik tidak wajar`}">
    ${m}${Z}
    <line x1="64" x2="730" y1="${D}" y2="${D}" stroke="#005c55" stroke-width="2" stroke-dasharray="7 6"/>
    <rect x="78" y="${D-25}" width="96" height="24" rx="5" fill="#e7f5ec"/><text x="126" y="${D-8}" text-anchor="middle" font-size="15" font-weight="600" fill="#005c55">Target ${e}°</text>
    <path d="${A}" fill="none" stroke="#0f766e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${o}
    ${N}
    ${S}
  </svg>`}let ut=0;function q(a){let e=document.getElementById("toast");e||(e=document.createElement("div"),e.id="toast",e.setAttribute("role","status"),e.className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-on-surface text-white text-d-body-lg shadow-xl transition-opacity",document.body.appendChild(e)),e.textContent=a,e.style.opacity="1",clearTimeout(ut),ut=setTimeout(()=>{e.style.opacity="0"},2600)}const zt=[{id:"perhatian",warna:"red",label:a=>`${a} perlu perhatian`},{id:"siap",warna:"blue",label:a=>`${a} siap naik program`},{id:"sesuai",warna:"green",label:a=>`${a} sesuai program`},{id:"ditangani",warna:"neutral",label:a=>`${a} sudah ditangani`,sembunyiKalauNol:!0}];function Ot(a){let e=null,u="";function v(s){const k=Q[s.status],$=z[k.warna],d=s.kepatuhanMinggu/7*100,l=s.status==="hubungi"?"bg-st-red":s.status==="perhatian"?"bg-st-amber":"bg-[#15803D]";let x;s.status==="ditangani"?x=`<span class="block text-d-body-md text-on-surface-variant">${t(s.alasanAsli)}</span>
        <span class="inline-flex items-center gap-1 text-d-label-md font-semibold text-on-surface">${y("task_alt","text-[16px]")}Ditangani ${t(nt(s.ditangani.tanggal,W()))} ${t(s.ditangani.waktu)}</span>`:s.status==="sesuai"?x='<span class="text-d-body-md text-on-surface-variant" aria-label="Tidak ada masalah">—</span>':x=`<span class="text-d-label-lg font-bold ${$.fg}">${t(s.alasan)}</span>`;const r=s.latihanTerakhir===W()?"Hari ini":T(s.latihanTerakhir);return`<tr data-id="${t(s.id)}" tabindex="0" role="link" aria-label="Lihat detail ${t(s.nama)}"
      class="h-[72px] border-b border-surface-container-high cursor-pointer hover:bg-primary-fixed/30 focus:bg-primary-fixed/30 transition-colors">
      <td class="pl-6 pr-4">${ft(s.status)}</td>
      <td class="px-4 whitespace-nowrap"><div class="flex items-center gap-2"><span class="text-d-title-md text-on-surface">${t(s.nama)}</span>${s.nyeriBaru?`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-st-red text-white text-[13px] font-semibold">${y("notifications","text-[14px]")}Laporan baru</span>`:""}</div>
        <div class="text-d-caption text-on-surface-variant">${t(s.operasi)} · minggu ${s.minggu}</div></td>
      <td class="px-4">${x}</td>
      <td class="px-4 whitespace-nowrap"><span class="text-d-title-md text-on-surface tabular-nums">${s.sudutMaks}°</span><span class="text-d-body-md text-on-surface-variant tabular-nums"> / ${s.target}°</span>
        <div class="text-d-caption text-on-surface-variant">heel slide</div></td>
      <td class="px-4 whitespace-nowrap">${mt(s.nyeriTerakhir)}</td>
      <td class="pl-4 pr-6 whitespace-nowrap"><div class="flex items-center gap-3">
        <div class="w-24 h-2 rounded-full bg-surface-container-low overflow-hidden"><div class="h-full rounded-full ${l}" style="width:${d.toFixed(1)}%"></div></div>
        <span class="text-d-label-lg font-bold text-on-surface">${s.kepatuhanMinggu}/7</span></div>
        <div class="text-d-caption text-on-surface-variant mt-0.5">Terakhir: ${t(r)}</div></td>
      <td class="pr-6 text-right">${y("chevron_right","text-primary-container text-[22px] align-middle")}</td></tr>`}function f(){const s=jt(xt()),k=l=>s.filter(x=>Q[x.status].grup===l).length,$=s.filter(l=>(!e||Q[l.status].grup===e)&&l.nama.toLowerCase().includes(u.toLowerCase())),d=zt.filter(l=>!l.sembunyiKalauNol||k(l.id)>0||e===l.id).map(l=>{const x=z[l.warna],r=e===l.id;return`<button type="button" data-filter="${l.id}" aria-pressed="${r}"
        class="h-[52px] px-4 rounded-xl border flex items-center gap-2.5 text-[17px] font-bold ${x.fg} ${x.bg} ${r?"ring-2 ring-offset-2 ring-current":x.line}">
        <span class="w-2.5 h-2.5 rounded-full ${x.dot}"></span><span>${l.label(k(l.id))}</span></button>`}).join("");a.innerHTML=`${Y()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8">
        <h1 class="text-d-headline-lg text-on-surface">Pasien</h1>
        <p class="text-d-body-md text-on-surface-variant mt-1">Diurutkan dari yang paling perlu perhatian · ${t(et(W()))} · ${s.length} pasien aktif</p>
        <div class="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div class="flex flex-wrap items-center gap-3" role="group" aria-label="Filter status pasien">${d}</div>
          <div class="flex flex-col gap-2 w-full sm:w-72"><label class="text-d-label-md font-medium text-on-surface" for="cari">Cari pasien</label>
            <input id="cari" type="search" value="${t(u)}" placeholder="Nama pasien" autocomplete="off"
              class="w-full h-12 px-4 rounded-lg bg-white border border-outline text-d-body-lg placeholder:text-on-surface-variant focus:outline-none focus:border-2 focus:border-primary-container"></div>
        </div>
        <div class="mt-6 bg-white border border-outline-variant rounded-xl overflow-hidden"><div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-outline-variant text-d-label-md font-medium text-on-surface-variant">
              <th class="py-3.5 pl-6 pr-4">Status</th><th class="py-3.5 px-4">Pasien</th><th class="py-3.5 px-4">Alasan</th>
              <th class="py-3.5 px-4">Sudut / target</th><th class="py-3.5 px-4">Nyeri terakhir</th>
              <th class="py-3.5 pl-4 pr-6">Kepatuhan minggu ini</th><th class="w-10" aria-label="Aksi"></th></tr></thead>
            <tbody>${$.map(v).join("")||'<tr><td colspan="7" class="px-6 py-8 text-center text-d-body-lg text-on-surface-variant">Tidak ada pasien yang cocok.</td></tr>'}</tbody>
          </table></div></div>
        <p class="mt-4 text-d-caption text-on-surface-variant">Urutan dan alasan dibuat sistem dari data alat; keputusan tetap di tangan fisioterapis.</p>
      </div></main>`}return a.addEventListener("click",s=>{const k=s.target.closest("[data-filter]");if(k){e=e===k.dataset.filter?null:k.dataset.filter,f();return}const $=s.target.closest("tr[data-id]");$&&(location.hash=`/pasien/${$.dataset.id}`)}),a.addEventListener("keydown",s=>{const k=s.target.closest("tr[data-id]");k&&(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),location.hash=`/pasien/${k.dataset.id}`)}),a.addEventListener("input",s=>{if(s.target.id!=="cari")return;u=s.target.value;const k=s.target.selectionStart;f();const $=a.querySelector("#cari");$.focus(),$.setSelectionRange(k,k)}),f(),st(f)}const pt={0:{ikon:"close",cls:"bg-surface-container-low text-outline",label:"terlewat"},1:{ikon:"check",cls:"bg-primary-container text-on-primary",label:"1 sesi"},2:{ikon:"done_all",cls:"bg-primary text-on-primary",label:"2 sesi"},henti:{ikon:"pause",cls:"bg-st-amber-bg text-st-amber ring-2 ring-st-amber",label:"dihentikan karena nyeri"}};function qt(a,{id:e}){let u=!1,v=null,f="";const s={hasil:null,catatan:""};function k(d){if(!u)return"";const l=Object.entries(at).map(([r,i])=>`<label class="flex items-center gap-3 min-h-[44px] px-4 rounded-lg border ${s.hasil===r?"border-2 border-primary-container bg-primary-fixed/30":"border-outline-variant"} cursor-pointer">
        <input type="radio" name="hasil" value="${r}" ${s.hasil===r?"checked":""} class="w-5 h-5 accent-[#0f766e]"><span class="text-d-body-lg text-on-surface">${t(i.label)}</span></label>`).join(""),x=d.status==="sesuai"?"":`<p class="text-d-body-md text-on-surface-variant">Status sekarang: <b class="text-on-surface">${t(d.alasanAsli??d.alasan)}</b>. Hasil "sudah dihubungi" menandai status ini sebagai sudah ditangani sampai ada data baru.</p>`;return`<section class="bg-white rounded-xl border border-outline-variant p-6 flex flex-col gap-5" aria-labelledby="judul-hubungi">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div><h2 id="judul-hubungi" class="text-d-headline-sm text-on-surface">Hubungi ${t(d.nama)}</h2>
          <p class="text-d-body-lg mt-1"><span class="font-semibold text-on-surface tabular-nums">${t(d.telepon)}</span> <span class="text-on-surface-variant">· nomor contoh (data demo)</span></p></div>
        <button type="button" data-act="salin" class="h-11 px-4 rounded-[10px] bg-white border border-[#8A94A0] hover:bg-surface-container-low text-d-label-lg font-medium inline-flex items-center gap-2">${y("content_copy","text-[18px]")}Salin nomor</button>
      </div>
      ${x}
      <fieldset class="flex flex-col gap-2"><legend class="text-d-label-lg font-semibold text-on-surface mb-2">Hasil menghubungi</legend>${l}</fieldset>
      <label class="flex flex-col gap-2"><span class="text-d-label-lg font-semibold text-on-surface">Catatan (opsional)</span>
        <textarea data-catatan maxlength="300" rows="3" placeholder="Misal: nyeri karena kursi terlalu rendah, intensitas diturunkan" class="w-full px-4 py-3 rounded-lg bg-white border border-outline text-d-body-lg placeholder:text-on-surface-variant focus:outline-none focus:border-2 focus:border-primary-container">${t(s.catatan)}</textarea></label>
      <div class="flex flex-wrap justify-end gap-3">
        <button type="button" data-act="tutup" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low">Batal</button>
        <button type="button" data-act="simpan-tl" ${s.hasil?"":"disabled"} class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">${y("check","text-[20px]")}Simpan tindak lanjut</button>
      </div>
    </section>`}function $(){const d=X(e);if(!d){location.replace("#/");return}const l=Tt(e),x=l.slice(0,5),r=new Map;for(const n of l)r.set(n.tanggal,Math.max(r.get(n.tanggal)??-1,n.skala));const i=Mt(e).slice(-14).map(n=>r.has(n.tanggal)?{...n,nyeri:r.get(n.tanggal)}:n),c=St(e),b=c.filter(n=>n.sesi>0).length,m=c.filter(n=>n.dihentikan>0).length,S=[c.slice(0,7),c.slice(7,14)].filter(n=>n.length).map(n=>`<div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2 lg:flex-col lg:items-stretch lg:gap-1 xl:flex-row xl:items-center xl:gap-2">
      <span class="text-d-caption text-secondary shrink-0 sm:w-24 lg:w-auto xl:w-24">${T(n[0].tanggal)}–${T(n.at(-1).tanggal)}</span>
      <div class="flex items-center gap-2 flex-1 justify-between">${n.map(w=>{const P=w.dihentikan?pt.henti:pt[Math.min(2,w.sesi)],U=w.dihentikan?`${w.sesi} sesi, ${w.dihentikan===w.sesi?w.sesi>1?"semua ":"":`${w.dihentikan} `}dihentikan karena nyeri`:P.label,J=w.tanggal===v;return`<button type="button" data-tgl="${w.tanggal}" aria-pressed="${J}" class="w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${P.cls} ${J?"outline outline-2 outline-offset-2 outline-primary-container":""} hover:opacity-80" title="${T(w.tanggal)}: ${U}. Klik untuk rincian" aria-label="${T(w.tanggal)}: ${U}. Lihat rincian">${y(P.ikon,"text-[18px]")}</button>`}).join("")}</div></div>`).join(""),h=x.map((n,w)=>`<div class="h-14 flex items-center justify-between px-2 ${w<x.length-1?"border-b border-surface-container-high":""}">
      <div class="flex items-center gap-2"><span class="text-d-body-md text-on-surface font-medium">${T(n.tanggal)}${n.waktu?` · ${t(n.waktu)}`:""}</span>
        <span class="text-outline text-xs">·</span><span class="text-d-body-md text-on-surface-variant">${n.latihan?t(C[n.latihan].nama):"Di luar sesi"}</span></div>
      ${mt(n.skala)}</div>`).join("")||'<p class="text-d-body-md text-on-surface-variant py-4">Belum ada laporan nyeri.</p>',A=At(e).slice(0,5),j=A.map((n,w)=>{var P;return`<div class="py-3 px-2 ${w<A.length-1?"border-b border-surface-container-high":""}">
        <div class="text-d-body-md font-medium text-on-surface">${t(T(n.tanggal))} · ${t(n.waktu)} · ${t(((P=at[n.hasil])==null?void 0:P.label)??n.hasil)}</div>
        ${n.catatan?`<p class="text-d-body-md text-on-surface mt-0.5">${t(n.catatan)}</p>`:""}
        ${n.alasan?`<p class="text-d-caption text-on-surface-variant mt-0.5">Saat itu: ${t(n.alasan)}</p>`:""}</div>`}).join("")||'<p class="text-d-body-md text-on-surface-variant py-2">Belum ada. Catat lewat tombol Hubungi.</p>',o=i.filter(n=>!n.meragukan),L=o.length?o.at(-1).sudutMaks-o[0].sudutMaks:0,N=i.filter(n=>n.meragukan),R=o.at(-1),D=d.tanggalOperasi?` · operasi ${T(d.tanggalOperasi)} ${d.tanggalOperasi.slice(0,4)}, minggu ${d.minggu}`:` · minggu ${d.minggu}`,B=d.dataAlat,Z=B?`${nt(B.tanggal,W())}${B.waktu?` ${B.waktu}`:""}`:"",it=B?`<p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-d-body-md text-on-surface-variant">${y("sensors","text-[18px]")}
        <span>Data alat terakhir masuk <b class="text-on-surface font-medium">${t(Z)}</b>${B.alat?` · ${t(B.alat)}`:""}</span>${B.kalibrasi===!0?`<span class="inline-flex items-center gap-1 text-st-green font-medium">${y("check_circle","text-[16px]")}kalibrasi berhasil</span>`:B.kalibrasi===!1?`<span class="inline-flex items-center gap-1 text-st-amber font-semibold">${y("warning","text-[16px]")}kalibrasi tidak tercatat, cek posisi alat</span>`:""}</p>`:"",O=Bt(e).slice(0,5),g=O.map((n,w)=>`<div class="py-3 px-2 ${w<O.length-1?"border-b border-surface-container-high":""}">
        <div class="text-d-body-md font-medium text-on-surface">${t(T(n.tanggal))} · ${t(n.waktu)} · ${t(n.oleh)}</div>
        ${n.perubahan.length?`<p class="text-d-body-md text-on-surface mt-0.5">${t(Ht(n.perubahan))}</p>`:""}
        ${n.pesan?`<p class="text-d-body-md text-on-surface-variant mt-0.5">Pesan: "${t(n.pesan)}"</p>`:""}</div>`).join("")||'<p class="text-d-body-md text-on-surface-variant py-2">Belum ada perubahan sejak program awal.</p>',I=N.length?`<p class="flex items-start gap-2 rounded-lg bg-surface-container-low px-4 py-3 text-d-body-md text-on-surface">${y("help","text-[20px] text-on-surface-variant mt-0.5")}
          <span><b>Perlu dicek:</b> ${N.map(n=>`${n.sudutMaks}° (${t(T(n.tanggal))})`).join(", ")} di luar rentang wajar atau loncat terlalu jauh dari sesi sebelumnya. Kemungkinan alat bergeser atau kalibrasi salah. Titik abu-abu ini tidak dipakai untuk status, saran, dan kenaikan total.</span></p>`:"",H=d.status==="ditangani"?null:d.nyeriTinggi,K=H?`<section class="rounded-xl border-2 border-st-red-line bg-st-red-bg px-6 py-4 flex items-start gap-3" role="alert">
          ${y("warning","text-st-red text-[24px] mt-0.5")}
          <p class="text-d-body-lg text-on-surface"><b class="text-st-red">Laporan nyeri tinggi ${H.skala}/10</b>
            · ${t(nt(H.tanggal,W()))}${H.waktu?` pukul ${t(H.waktu)}`:""} · ${H.latihan?t(C[H.latihan].nama):"di luar sesi"}${H.set?` (set ${H.set})`:""}.
            Di aplikasinya pasien diminta berhenti dan diberi tahu bahwa fisioterapis akan mendapat kabar.</p>
        </section>`:"",E=Et(e),tt=E?(()=>{const n=E.awal.sudut-E.terakhir.sudut,w=E.jumlah<2?"":n>0?`membaik ${n}° dari ${T(E.awal.tanggal)} (${E.awal.sudut}°)`:n<0?`memburuk ${-n}° dari ${T(E.awal.tanggal)} (${E.awal.sudut}°)`:`sama dengan ${T(E.awal.tanggal)}`;return`<div class="mt-2 pt-4 border-t border-[#E5E7EB] flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h3 class="text-d-title-md text-on-surface">Lurus terbaik (ekstensi)</h3>
          <span class="text-[22px] font-bold tabular-nums ${E.terakhir.sudut<=2?"text-st-green":E.terakhir.sudut<=5?"text-st-amber":"text-st-red"}">${E.terakhir.sudut}°</span>
          <span class="text-d-body-md text-on-surface-variant">${T(E.terakhir.tanggal)}${w?` · ${w}`:""}</span>
          <p class="basis-full text-d-caption text-on-surface-variant">0° = lutut bisa lurus penuh. Diukur dari sudut terkecil tiap sesi, relatif ke posisi saat kalibrasi.</p></div>`})():"";let rt="";if(v){const n=Nt(e,v),w=n.sesi.map(p=>{const _=C[p.latihan??"heel_slide"],yt=[p.mulai&&p.waktu?`${p.mulai}–${p.waktu}`:p.waktu,typeof p.setSelesai=="number"?`${p.setSelesai}/${p.setTotal} set`:null,typeof p.repetisi=="number"?`${p.repetisi}/${p.repTarget} repetisi`:null,typeof p.sudutMaks=="number"?`sudut maks ${p.sudutMaks}°${p.target?` (target ${p.target}°)`:""}`:null,typeof p.sudutLurus=="number"?`lurus ${p.sudutLurus}°`:null,p.terlaluCepat?`${p.terlaluCepat} gerakan terlalu cepat`:null,p.kurangDalam?`${p.kurangDalam} kurang dalam`:null,typeof p.nyeri=="number"?`nyeri ${p.nyeri}/10`:null,p.alat?`${p.alat}${p.kalibrasi===!1?", kalibrasi tidak tercatat":""}`:null].filter(Boolean);return`<li class="py-3 border-b border-surface-container-high last:border-b-0">
            <div class="flex flex-wrap items-center gap-2"><span class="text-d-title-md text-on-surface">${t((_==null?void 0:_.nama)??p.latihan)}</span>${p.dihentikan?`<span class="px-2 py-0.5 rounded-full bg-st-amber-bg text-st-amber text-d-label-md font-semibold">Dihentikan${typeof p.nyeri=="number"?" karena nyeri":""}</span>`:""}</div>
            <p class="text-d-body-md text-on-surface mt-0.5">${t(yt.join(" · "))}</p></li>`}).join(""),P=n.ringkas?`<p class="text-d-body-md text-on-surface">Heel slide: sudut maks ${n.ringkas.sudutMaks}°${n.ringkas.meragukan?" (tidak wajar)":""}${typeof n.ringkas.sudutLurus=="number"?`, lurus ${n.ringkas.sudutLurus}°`:""}. <span class="text-on-surface-variant">Data contoh, tanpa rincian set dan repetisi.</span></p>`:"",U=n.nyeri.length?`<p class="text-d-body-md text-on-surface">Laporan nyeri: ${t(n.nyeri.map(p=>{var _;return`${p.skala}/10${p.waktu?` pukul ${p.waktu}`:""} (${((_=C[p.latihan])==null?void 0:_.nama)??p.latihan}${p.set?`, set ${p.set}`:""})`}).join("; "))}</p>`:"",J=!n.sesi.length&&!n.ringkas?`<p class="text-d-body-md text-on-surface-variant">${n.adaLatihan?"Ada latihan tercatat, tapi tidak ada rincian sesi untuk hari ini.":"Tidak ada latihan di hari ini."}</p>`:"";rt=`<section id="rincian-hari" class="bg-white rounded-xl border-2 border-primary-container p-6 flex flex-col gap-3" aria-labelledby="judul-rincian">
          <div class="flex items-center justify-between gap-3"><h2 id="judul-rincian" class="text-d-headline-sm text-on-surface">Rincian ${t(kt(v))}</h2>
            <button type="button" data-act="tutup-rincian" class="h-11 px-4 rounded-[10px] bg-white border border-[#8A94A0] hover:bg-surface-container-low text-d-label-lg font-medium inline-flex items-center gap-1">${y("close","text-[18px]")}Tutup</button></div>
          ${n.sesi.length?`<ul class="flex flex-col">${w}</ul>`:""}${P}${U}${J}
        </section>`}const lt=Pt(e).slice(0,5),$t=lt.map(n=>`<li class="py-3 border-b border-surface-container-high last:border-b-0">
        <div class="text-d-caption text-on-surface-variant">${t(T(n.tanggal))} · ${t(n.waktu)} · ${t(n.oleh)}</div>
        <p class="text-d-body-lg text-on-surface whitespace-pre-line">${t(n.teks)}</p></li>`).join("");a.innerHTML=`${Y()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div class="flex flex-col gap-1">
            <a href="#/" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${y("chevron_left","text-[18px] mr-1")}Semua pasien</a>
            <div class="flex flex-wrap items-center gap-3 mt-1"><h1 class="text-d-headline-lg text-on-surface">${t(d.nama)}</h1>${ft(d.status)}</div>
            <p class="text-d-body-lg text-on-surface-variant">${t(d.diagnosis||`Pasca ${d.operasi} ${d.sisi}`)} ${t(D)} · ${d.usia} tahun</p>
            ${it}
          </div>
          <div class="flex items-center gap-3">
            <button type="button" data-act="hubungi" aria-expanded="${u}" class="h-[52px] px-5 rounded-[10px] bg-white border border-[#8A94A0] hover:bg-surface-container-low text-[#1E293B] text-d-label-lg font-medium inline-flex items-center gap-2">${y("call","text-[20px]")}Hubungi</button>
            <a href="#/pasien/${t(e)}/program" class="h-[52px] px-5 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2">${y("tune","text-[20px]")}Atur program</a>
          </div>
        </div>
        ${K}
        ${k(d)}
        <section class="bg-st-blue-bg rounded-xl px-6 py-5 flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
          <div class="flex items-start gap-3 flex-1">${y("auto_awesome","text-st-blue text-[22px] mt-0.5")}
            <p class="text-d-body-lg text-on-surface"><span class="text-st-blue font-semibold">Saran sistem</span> · ${t(Rt(d,i,c,W()))}</p></div>
          <span class="text-d-body-md text-on-surface-variant shrink-0">Keputusan tetap di tangan fisioterapis</span>
        </section>
        ${rt}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 flex flex-col gap-6">
          <section class="bg-white rounded-xl p-6 flex flex-col gap-3">
            <div class="flex items-center justify-between"><h2 class="text-d-headline-sm text-on-surface">Sudut lutut maksimal per sesi</h2>
              <span class="text-d-caption text-on-surface-variant">${i.length} sesi terakhir</span></div>
            ${Ft(i,d.target,v)}
            <div class="flex flex-wrap items-center justify-between gap-2 text-d-caption text-on-surface-variant">
              <span>* Diukur sensor gerak tiap sesi mandiri di rumah.</span>
              <span class="font-medium text-primary-container">Kenaikan total: ${L>=0?"+":""}${L}°</span></div>
            ${R?`<p class="text-d-body-md text-on-surface">Titik terakhir: ${t(ht(R))} <span class="text-on-surface-variant">(klik titik atau hari di kalender untuk rincian sesinya)</span></p>`:""}
            ${I}
            <div class="mt-2 pt-4 border-t border-[#E5E7EB]">
              <h3 class="text-d-title-md text-on-surface">Nyeri per hari (0–10)</h3>
              <p class="text-d-caption text-on-surface-variant">Tanggal sejajar dengan grafik sudut di atas, jadi kenaikan nyeri setelah target naik bisa terlihat.</p>
              ${_t(i,l)}
            </div>
            ${tt}
          </section>
          <section class="bg-white rounded-xl p-6 flex flex-col gap-3" aria-labelledby="judul-catatan">
            <div><h2 id="judul-catatan" class="text-d-headline-sm text-on-surface">Catatan fisioterapis</h2>
              <p class="text-d-body-md text-on-surface-variant">Ditulis fisioterapis untuk dokumentasi, tidak terlihat oleh pasien.</p></div>
            <label class="sr-only" for="isi-catatan">Catatan baru</label>
            <textarea id="isi-catatan" data-catatan-klinis maxlength="500" rows="3" placeholder="Misal: nyeri karena jatuh di kamar mandi, cek lagi minggu depan"
              class="w-full px-4 py-3 rounded-lg bg-white border border-outline text-d-body-lg placeholder:text-on-surface-variant focus:outline-none focus:border-2 focus:border-primary-container">${t(f)}</textarea>
            <button type="button" data-act="simpan-catatan" ${f.trim()?"":"disabled"} class="self-end h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">${y("note_add","text-[20px]")}Simpan catatan</button>
            ${lt.length?`<ul class="flex flex-col border-t border-[#E5E7EB]">${$t}</ul>`:'<p class="text-d-body-md text-on-surface-variant">Belum ada catatan.</p>'}
          </section>
          </div>
          <div class="lg:col-span-5 flex flex-col gap-6">
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-4">Kepatuhan ${c.length} hari</h2>
              <div class="flex flex-col gap-4">${S}</div>
              <div class="mt-4 pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                <span class="text-d-title-md text-on-surface">${b} dari ${c.length} hari latihan${m?`<span class="block text-d-body-md font-semibold text-st-amber">${m} hari ada sesi dihentikan karena nyeri</span>`:""}</span>
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-d-caption text-secondary">
                  <span class="inline-flex items-center gap-1 whitespace-nowrap">${y("check","text-[16px] text-primary-container")}1 sesi</span>
                  <span class="inline-flex items-center gap-1 whitespace-nowrap">${y("done_all","text-[16px] text-primary")}2 sesi</span>
                  <span class="inline-flex items-center gap-1 whitespace-nowrap">${y("close","text-[16px] text-outline")}Terlewat</span>
                  ${m?`<span class="inline-flex items-center gap-1 whitespace-nowrap">${y("pause","text-[16px] text-st-amber")}Dihentikan (nyeri)</span>`:""}</div>
              </div>
            </section>
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-2">Laporan nyeri (skala 0–10)</h2>
              <div class="flex flex-col">${h}</div>
            </section>
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-2">Riwayat tindak lanjut</h2>
              <div class="flex flex-col">${j}</div>
            </section>
            <section class="bg-white rounded-xl p-6">
              <h2 class="text-d-headline-sm text-on-surface mb-2">Riwayat perubahan program</h2>
              <div class="flex flex-col">${g}</div>
            </section>
          </div>
        </div>
      </div></main>`,d.nyeriBaru&&Dt(e)}return a.addEventListener("click",d=>{var r,i,c,b,m,M,S,h,A;const l=(r=d.target.closest("[data-act]"))==null?void 0:r.dataset.act;l==="hubungi"&&(u=!u,$(),u&&((c=(i=a.querySelector("#judul-hubungi"))==null?void 0:i.scrollIntoView)==null||c.call(i,{block:"nearest"})));const x=!l&&((b=d.target.closest("[data-tgl]"))==null?void 0:b.dataset.tgl);if(x){v=v===x?null:x,$(),v&&((M=(m=a.querySelector("#rincian-hari"))==null?void 0:m.scrollIntoView)==null||M.call(m,{block:"nearest"}));return}if(l==="tutup-rincian"){const j=v;v=null,$(),(S=a.querySelector(`button[data-tgl="${j}"]`))==null||S.focus()}if(l==="simpan-catatan"&&f.trim()&&(Lt(e,f),f="",$(),q("Catatan tersimpan.")),l==="tutup"&&(u=!1,$(),(h=a.querySelector('[data-act="hubungi"]'))==null||h.focus()),l==="salin"){const j=X(e).telepon;Promise.resolve((A=navigator.clipboard)==null?void 0:A.writeText(j)).then(()=>q(`Nomor ${j} disalin.`),()=>q(`Nomor: ${j}`))}if(l==="simpan-tl"&&s.hasil){It(e,s);const j=at[s.hasil].label;u=!1,s.hasil=null,s.catatan="",$(),q(`Tindak lanjut tersimpan: ${j}.`)}}),a.addEventListener("change",d=>{var l;d.target.name==="hasil"&&(s.hasil=d.target.value,$(),(l=a.querySelector(`input[name="hasil"][value="${s.hasil}"]`))==null||l.focus())}),a.addEventListener("input",d=>{if(d.target.matches("[data-catatan]")&&(s.catatan=d.target.value),d.target.matches("[data-catatan-klinis]")){const l=!f.trim();f=d.target.value,l!==!f.trim()&&(a.querySelector('[data-act="simpan-catatan"]').disabled=!f.trim())}}),$(),st($)}const G={set:{label:"Set",rentang:F.set,langkah:1,satuan:""},repetisi:{label:"Repetisi",rentang:F.repetisi,langkah:1,satuan:""},target:{label:"Target sudut",rentang:F.target,langkah:F.langkahTarget,satuan:"°"}},V=a=>a==="target"?`Target sudut (${F.target.join("–")}°)`:`${G[a].label} (${F[a].join("–")})`;function Gt(a,{id:e}){const u=X(e);if(!u){location.replace("#/");return}const v=bt(e),f=v.map(r=>({...r})),s={};let k="";const $=(r,i)=>Number.isInteger(i)&&i>=G[r].rentang[0]&&i<=G[r].rentang[1],d=()=>Object.keys(s).length>0;function l(r,i){const c=G[i],b=f[r][i],m=`${r}:${i}`,M=s[m],S=v[r][i]!==b&&M===void 0,h=M!==void 0,A=C[f[r].latihan].nama,j=(L,N)=>`<button type="button" data-step="${L}" data-i="${r}" data-f="${i}" ${N?"disabled":""}
      aria-label="${L==="+"?"Tambah":"Kurangi"} ${c.label.toLowerCase()} ${t(A)}"
      class="w-14 h-full flex items-center justify-center text-primary-container text-2xl font-bold hover:bg-surface-container-low disabled:opacity-30 disabled:cursor-not-allowed">${L==="+"?"+":"−"}</button>`,o=`galat-${r}-${i}`;return`<div class="flex flex-col gap-1.5">
      <span class="lg:hidden text-d-label-md font-semibold text-on-surface-variant" aria-hidden="true">${V(i)}</span>
      <div class="h-16 w-[220px] rounded-[10px] border ${h?"border-2 border-st-red":S?"border-2 border-primary-container":"border-[#8A94A0]"} bg-white flex items-stretch overflow-hidden focus-within:ring-2 focus-within:ring-primary-container focus-within:ring-offset-2">
        ${j("-",h||b<=c.rentang[0])}
        <label class="flex-1 flex items-center justify-center border-x border-[#8A94A0]">
          <span class="sr-only">${c.label} ${t(A)}</span>
          <input data-i="${r}" data-f="${i}" inputmode="numeric" value="${t(M??b)}" aria-invalid="${h}"${h?` aria-describedby="${o}"`:""}
            class="w-16 text-center text-[22px] font-semibold text-on-surface bg-transparent focus:outline-none"><span class="text-[22px] font-semibold">${c.satuan}</span></label>
        ${j("+",h||b>=c.rentang[1])}
      </div>
      ${h?`<span id="${o}" class="text-d-label-md font-semibold text-st-red" role="alert">Harus ${c.rentang[0]}–${c.rentang[1]}${c.satuan}</span>`:""}
      ${S?`<span class="text-d-label-md"><b class="text-primary-container">Diubah</b> <span class="text-on-surface-variant">· sebelumnya ${v[r][i]}${c.satuan}</span></span>`:""}
    </div>`}function x(){var b,m;const r=(m=(b=document.activeElement)==null?void 0:b.matches)!=null&&m.call(b,"input[data-i]")?`${document.activeElement.dataset.i}:${document.activeElement.dataset.f}`:null,i=f.map((M,S)=>{const h=C[M.latihan],A=h.keteranganTarget?`<p class="mt-1.5 text-d-label-md text-on-surface-variant w-[220px]">${t(h.keteranganTarget)}</p>`:"",j=h.targetBisaDiubah?l(S,"target")+A:`<div class="flex flex-col gap-1.5"><span class="lg:hidden text-d-label-md font-semibold text-on-surface-variant">Target sudut</span><span class="text-d-body-lg text-on-surface-variant">${t(h.targetTetapLabel)}</span></div>`;return`<tr class="flex flex-wrap gap-x-2 pb-4 lg:pb-0 lg:table-row ${S<f.length-1?"border-b border-outline-variant":""}">
        <td class="w-full lg:w-auto px-6 pt-6 pb-2 lg:py-6 lg:pl-8 lg:pr-4 align-top"><div class="text-d-title-md text-on-surface">${t(h.nama)}</div><div class="text-d-body-md text-on-surface-variant">${t(h.deskripsi)}</div></td>
        <td class="px-6 py-2 lg:py-6 lg:px-4 align-top">${l(S,"set")}</td>
        <td class="px-6 py-2 lg:py-6 lg:px-4 align-top">${l(S,"repetisi")}</td>
        <td class="px-6 py-2 lg:py-6 lg:pl-4 lg:pr-8 align-top">${j}</td></tr>`}).join(""),c=ct(v,f).length;if(a.innerHTML=`${Y()}
      <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div class="flex flex-col gap-1">
            <a href="#/pasien/${t(e)}" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${y("chevron_left","text-[18px] mr-1")}${t(u.nama)}</a>
            <h1 class="text-d-headline-lg text-on-surface mt-1">Atur program latihan</h1>
            <p class="text-d-body-lg text-on-surface-variant">${t(u.nama)} · Pasca ${t(u.operasi)} ${t(u.sisi)} · minggu ${u.minggu}</p>
          </div>
          <dl class="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-outline-variant bg-white px-6 py-3 text-d-body-md">
            <dt class="text-d-label-md font-semibold uppercase tracking-wide text-on-surface-variant">Data terakhir</dt>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Sudut maks</dt><dd class="font-semibold">${u.sudutMaks}°</dd></div>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Nyeri terakhir</dt><dd class="font-semibold">${u.nyeriTerakhir}/10</dd></div>
            <div class="flex gap-1.5"><dt class="text-on-surface-variant">Kepatuhan</dt><dd class="font-semibold">${u.kepatuhanMinggu}/7 hari</dd></div>
          </dl>
        </div>
        <div class="bg-white border border-outline-variant rounded-xl overflow-x-auto">
          <table class="block lg:table w-full text-left border-collapse lg:min-w-[900px]">
            <thead class="hidden lg:table-header-group bg-surface-container-low/60"><tr class="border-b border-outline-variant text-d-label-lg font-semibold text-on-surface-variant">
              <th class="py-4 pl-8 pr-4">Latihan</th><th class="py-4 px-4">${V("set")}</th>
              <th class="py-4 px-4">${V("repetisi")}</th><th class="py-4 pl-4 pr-8">${V("target")}</th></tr></thead>
            <tbody class="block lg:table-row-group">${i}</tbody></table></div>
        <label class="bg-white border border-outline-variant rounded-xl px-6 py-5 flex flex-col gap-2">
          <span class="text-d-title-md text-on-surface">Pesan untuk ${t(u.nama)} <span class="text-d-body-md text-on-surface-variant font-normal">(opsional)</span></span>
          <span class="text-d-body-md text-on-surface-variant">Muncul di Beranda aplikasi pasien bersama perubahan program. Pakai kalimat sederhana.</span>
          <textarea data-pesan maxlength="200" rows="2" placeholder="Misal: Pakai kursi yang lebih tinggi dulu. Berhenti kalau nyeri di atas 5."
            class="w-full px-4 py-3 rounded-lg bg-white border border-outline text-d-body-lg placeholder:text-on-surface-variant focus:outline-none focus:border-2 focus:border-primary-container">${t(k)}</textarea>
        </label>
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <p class="flex items-start gap-2 text-d-body-lg text-on-surface-variant max-w-xl">${y("info","text-[22px] mt-0.5")}Berlaku mulai sesi berikutnya. ${t(u.nama)} akan mendapat notifikasi di aplikasinya.</p>
          <div class="flex items-center gap-3">
            <button type="button" data-act="batal" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low">Batal</button>
            <button type="button" data-act="simpan" ${d()?"disabled":""} class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">${y("check","text-[20px]")}Simpan program${c?` (${c} perubahan)`:""}</button>
          </div>
        </div>
      </div></main>`,r){const[M,S]=r.split(":"),h=a.querySelector(`input[data-i="${M}"][data-f="${S}"]`);if(h){h.focus();const A=h.value.length;h.setSelectionRange(A,A)}}}a.addEventListener("click",r=>{const i=r.target.closest("[data-step],[data-act]");if(!(!i||i.disabled)){if(i.dataset.step){const c=Number(i.dataset.i),b=i.dataset.f,m=G[b],M=f[c][b]+(i.dataset.step==="+"?m.langkah:-m.langkah);f[c][b]=Math.min(m.rentang[1],Math.max(m.rentang[0],M)),x()}i.dataset.act==="batal"&&(!(ct(v,f).length||d()||k.trim())||confirm("Buang perubahan yang belum disimpan?"))&&(location.hash=`/pasien/${e}`),i.dataset.act==="simpan"&&!d()&&(Kt(e,f,k),location.hash=`/pasien/${e}/tersimpan`)}}),a.addEventListener("input",r=>{if(r.target.matches("[data-pesan]")){k=r.target.value;return}const i=r.target.closest("input[data-i]");if(!i)return;const c=Number(i.dataset.i),b=i.dataset.f,m=`${c}:${b}`,M=Number(i.value.trim());i.value.trim()!==""&&$(b,M)?(f[c][b]=M,delete s[m]):s[m]=i.value,x()}),x()}function Ut(a,{id:e}){const u=X(e);if(!u){location.replace("#/");return}const v=bt(e),f=Ct(e)||v,s=vt().programBaru[e],k=s?`${et(s.tanggal)}, ${wt(new Date(s.waktu))}`:et(W()),$=(l,x)=>{const r=f.find(m=>m.latihan===l.latihan),i=l[x],c=x==="target"?"°":"",b=r&&r[x]!==i?`<span class="ml-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-st-green-bg text-primary text-d-label-md font-medium">● Diperbarui · dari ${r[x]}${c}</span>`:"";return`<span class="text-[22px] font-semibold text-on-surface">${i}${c}</span>${b}`},d=v.map((l,x)=>{const r=C[l.latihan];return`<tr class="${x<v.length-1?"border-b border-outline-variant":""}">
      <td class="py-6 pl-8 pr-4"><div class="text-d-title-md text-on-surface">${t(r.nama)}</div><div class="text-d-body-md text-on-surface-variant">${t(r.deskripsi)}</div>${r.keteranganTarget?`<div class="text-d-label-md text-on-surface-variant mt-1">${t(r.keteranganTarget)}</div>`:""}</td>
      <td class="py-6 px-4">${$(l,"set")}</td><td class="py-6 px-4">${$(l,"repetisi")}</td>
      <td class="py-6 pl-4 pr-8">${r.targetBisaDiubah?$(l,"target"):`<span class="text-d-body-lg text-on-surface-variant">${t(r.targetTetapLabel)}</span>`}</td></tr>`}).join("");a.innerHTML=`${Y()}
    <main class="w-full max-w-[1440px] mx-auto pt-16"><div class="px-8 py-8 flex flex-col gap-6">
      <div class="flex flex-col gap-1">
        <a href="#/pasien/${t(e)}" class="inline-flex items-center min-h-[44px] -my-3 text-primary-container text-d-label-md font-medium hover:underline w-fit">${y("chevron_left","text-[18px] mr-1")}${t(u.nama)}</a>
        <h1 class="text-d-headline-lg text-on-surface mt-1">Program latihan</h1>
        <p class="text-d-body-lg text-on-surface-variant">${t(u.nama)} · Pasca ${t(u.operasi)} ${t(u.sisi)} · minggu ${u.minggu}</p>
      </div>
      <section class="rounded-xl border border-st-green-line bg-st-green-bg px-6 py-5 flex items-center gap-4" role="status">
        <div class="w-10 h-10 rounded-full bg-st-green flex items-center justify-center shrink-0">${y("check","text-white text-[22px]")}</div>
        <p class="text-d-body-lg text-st-green"><b>Program tersimpan dan dikirim ke aplikasi ${t(u.nama)}.</b> · Berlaku mulai sesi berikutnya · ${t(k)}</p>
      </section>
      <div class="bg-white border border-outline-variant rounded-xl overflow-x-auto">
        <table class="w-full text-left border-collapse min-w-[800px]">
          <thead class="bg-surface-container-low/60"><tr class="border-b border-outline-variant text-d-label-lg font-semibold text-on-surface-variant">
            <th class="py-4 pl-8 pr-4">Latihan</th><th class="py-4 px-4">Set</th><th class="py-4 px-4">Repetisi</th><th class="py-4 pl-4 pr-8">Target sudut</th></tr></thead>
          <tbody>${d}</tbody></table></div>
      ${s!=null&&s.pesan?`<section class="bg-white border border-outline-variant rounded-xl px-6 py-5">
        <h2 class="text-d-title-md text-on-surface">Pesan untuk pasien</h2>
        <p class="text-d-body-lg text-on-surface mt-1">"${t(s.pesan)}"</p></section>`:""}
      <div class="flex justify-end gap-3">
        <a href="#/pasien/${t(e)}" class="h-[52px] px-6 rounded-[10px] bg-white border border-[#8A94A0] text-d-label-lg font-medium hover:bg-surface-container-low inline-flex items-center">Lihat detail pasien</a>
        <a href="#/" class="h-[52px] px-6 rounded-[10px] bg-primary-container hover:bg-primary text-white text-d-label-lg font-semibold inline-flex items-center">Kembali ke daftar pasien</a>
      </div>
    </div></main>`}Wt([{path:"/",render:Ot},{path:"/pasien/:id",render:qt},{path:"/pasien/:id/program",render:Gt},{path:"/pasien/:id/tersimpan",render:Ut}],document.getElementById("app"),{awal:"/"});const gt=new Set;st(()=>{for(const a of xt()){const e=a.nyeriTinggi;!(e!=null&&e.id)||gt.has(e.id)||(gt.add(e.id),Date.now()-Number(e.id.slice(1))<12e4&&q(`${a.nama} melaporkan nyeri ${e.skala}/10${e.waktu?` pukul ${e.waktu}`:""}.`))}});
