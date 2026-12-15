/* ================= estado e renderização ================= */
let lang="pt",T=UI.pt,TYPES,COL,D,TREE,META;
let curType="S",openIdx=-1,treeSel=0,metaSel=0,shown=[];
const TN=k=>k==="X"?T.tbdT:TYPES[k].n;

function drawTypes(){
  const c=$("#typeChips");c.innerHTML="";
  for(const k in TYPES){
    const on=k===curType;
    const b=el("button",{type:"button","aria-pressed":on,class:"cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition "+(on?"bg-emerald-700 text-white shadow-sm":"bg-white text-slate-700 ring-1 ring-slate-300 ring-inset hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800")+FOCUS},esc(TYPES[k].n));
    b.onclick=()=>{curType=k;drawTypes()};c.append(b)}
  const Y=TYPES[curType],g=$("#levelCards");g.innerHTML="";
  LV.forEach((l,i)=>{const t=Y.l[l],isRef=Y.ref===l;
    const cls=t?(isRef?"border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600 dark:bg-emerald-400/5":"border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"):"border-dashed border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-950";
    g.append(el("div",{class:"rich relative rounded-xl border p-5 "+cls},
      `<div class="flex items-center justify-between"><span class="inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 font-mono text-sm font-bold ${t?"bg-emerald-700 text-white":"bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500"}">${l}</span>`+
      (isRef?`<span class="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-white">${T.refb}</span>`:`<span class="text-[11px] font-medium text-slate-400">${T.step(i+1)}</span>`)+
      `</div><div class="mt-3 text-sm font-semibold ${t?"text-slate-900 dark:text-white":"text-slate-400"}">${T.role[l]}</div>`+
      `<p class="mt-1.5 text-sm leading-6 ${t?"":"text-slate-400 italic dark:text-slate-500"}">${t||T.na}</p>`))});
  $("#typeMeta").innerHTML=`<dt class="font-medium text-slate-500 dark:text-slate-400">${T.fmt}</dt><dd class="rich leading-6">${Y.fmt}</dd><dt class="font-medium text-slate-500 dark:text-slate-400">${T.md}</dt><dd class="leading-6">${Y.md}</dd>`;
  $("#typeNote").innerHTML=Y.note?`<div class="callout-warn rich">${Y.note}</div>`:"";
}

function setOptions(sel,opts,keep){const v=keep===undefined?sel.value:keep;sel.innerHTML="";opts.forEach(o=>sel.append(new Option(o[1],o[0])));if(opts.some(o=>o[0]===v))sel.value=v}
function fillFilters(){
  setOptions($("#fc"),[["",T.all],...Object.keys(COL).map(k=>[k,COL[k]])]);
  setOptions($("#ft"),[["",T.allm],...Object.keys(TYPES).map(k=>[k,TYPES[k].n])]);
  setOptions($("#fs"),T.fs);
  $("#q").placeholder=T.qph;
}
function example(d){
  if(!d.lv.length||d.id==="—")return "";
  const last=d.lv[d.lv.length-1], ctx={S:"p01",N:"p01-annual",I:"p01",G:"p01",R:"site"}[d.t]||"site";
  const c2=d.col==="met"&&d.code!=="M9"?"t01":ctx;
  const ext=d.t==="N"?(last==="c1"?"chm.tif":"laz"):"csv";
  const out=[`mao.${d.id}.${c2}.00.20270105.raw.${T.ph.orig}.<ext>`];
  if(last!=="00")out.push(`mao.${d.id}.${d.t==="S"||d.t==="G"||d.t==="N"?c2:"site"}.${last}.${d.t==="S"||d.t==="G"?"202701":"2027"}.${ext}`);
  return out.map(x=>`<div class="overflow-x-auto rounded-md bg-slate-900 px-3 py-1.5 font-mono text-xs whitespace-nowrap text-slate-200">${esc(x)}</div>`).join("");
}
function pills(d){
  if(!d.lv.length)return `<span class="text-xs text-slate-400">${T.tbd}</span>`;
  return LV.map(l=>`<span class="inline-flex h-6 w-8 items-center justify-center rounded font-mono text-[11px] font-bold ${d.lv.includes(l)?"bg-emerald-700 text-white":"bg-slate-100 text-slate-300 dark:bg-slate-800 dark:text-slate-600"}">${l}</span>`).join("");
}
function drawList(){
  const q=$("#q").value.trim().toLowerCase(),c=$("#fc").value,t=$("#ft").value,s=$("#fs").value;
  const L=$("#list");L.innerHTML="";let n=0;shown=[];
  D.forEach((d,i)=>{
    if(c&&d.col!==c)return; if(t&&d.t!==t)return;
    if(s==="ex"&&!d.ex)return; if(s==="pr"&&d.ex)return;
    if(q&&!(d.name+" "+d.id+" "+d.inst+" "+d.vars+" "+d.code).toLowerCase().includes(q))return;
    n++;shown.push(d);
    const on=openIdx===i;
    const wrap=el("div",{class:on?"bg-slate-50 dark:bg-slate-950/40":""});
    const r=el("button",{type:"button","aria-expanded":on,class:"grid w-full cursor-pointer grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-4 px-5 py-3 text-left text-sm transition hover:bg-slate-50 md:grid-cols-[3.5rem_minmax(0,1.6fr)_minmax(0,1.2fr)_10rem_auto_1rem] dark:hover:bg-slate-800/50"+FOCUS},
      `<span class="font-mono text-xs text-slate-400">${esc(d.code)}</span>`+
      `<span class="font-medium text-slate-900 dark:text-slate-100">${esc(d.name)}${d.ex?B_EX+T.pk+"</span>":""}</span>`+
      `<span class="hidden truncate font-mono text-xs text-slate-600 md:block dark:text-slate-400">${esc(d.id)}</span>`+
      `<span class="hidden text-xs text-slate-500 md:block dark:text-slate-400">${esc(TN(d.t))}</span>`+
      `<span class="flex gap-1">${pills(d)}</span>`+
      `<span class="hidden text-slate-400 transition md:block ${on?"rotate-90":""}" aria-hidden="true">›</span>`);
    r.onclick=()=>{openIdx=on?-1:i;drawList()};
    wrap.append(r);
    if(on){
      const ex=example(d);
      const row=(k,v)=>`<dt class="font-medium text-slate-500 dark:text-slate-400">${k}</dt><dd class="rich leading-6">${v}</dd>`;
      wrap.append(el("div",{class:"border-t border-slate-200 px-5 py-5 md:pl-[5.5rem] dark:border-slate-800"},
       `<dl class="grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-[170px_1fr]">`+
        row(T.f.id,`<code>${esc(d.id)}</code>${d.ex?B_EX+T.existing+"</span>":B_PR+T.proposed+"</span>"}`)+
        row(T.f.col,esc(COL[d.col]))+
        row(T.f.type,esc(TN(d.t))+(d.t!=="X"?` · <a class="font-medium text-emerald-700 underline decoration-emerald-600/30 underline-offset-2 hover:decoration-emerald-600 dark:text-emerald-300" href="#niveis" data-t="${d.t}">${T.seelv}</a>`:""))+
        row(T.f.vars,esc(d.vars))+row(T.f.inst,esc(d.inst))+row(T.f.where,esc(d.where))+row(T.f.freq,esc(d.freq))+
        (d.note?row(T.f.note,esc(d.note)):"")+
        (ex?row(T.f.ex,`<div class="space-y-1.5">${ex}</div>`):"")+
        (exportable(d)?row(T.f.exp,`<div class="flex flex-wrap gap-2"><button type="button" class="btn btn-sm" data-x="meta"><svg viewBox="0 0 20 20" fill="currentColor" class="h-3.5 w-3.5" aria-hidden="true"><path d="M10 3a.75.75 0 0 1 .75.75v6.69l2.22-2.22a.75.75 0 1 1 1.06 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0l-3.5-3.5a.75.75 0 1 1 1.06-1.06l2.22 2.22V3.75A.75.75 0 0 1 10 3ZM4.5 14.25a.75.75 0 0 1 .75.75v.5c0 .14.11.25.25.25h9a.25.25 0 0 0 .25-.25V15a.75.75 0 0 1 1.5 0v.5A1.75 1.75 0 0 1 14.5 17.25h-9A1.75 1.75 0 0 1 3.75 15.5V15a.75.75 0 0 1 .75-.75Z"/></svg><span>${T.b_meta}</span></button><button type="button" class="btn btn-sm" data-x="zip"><svg viewBox="0 0 20 20" fill="currentColor" class="h-3.5 w-3.5" aria-hidden="true"><path d="M10 3a.75.75 0 0 1 .75.75v6.69l2.22-2.22a.75.75 0 1 1 1.06 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0l-3.5-3.5a.75.75 0 1 1 1.06-1.06l2.22 2.22V3.75A.75.75 0 0 1 10 3ZM4.5 14.25a.75.75 0 0 1 .75.75v.5c0 .14.11.25.25.25h9a.25.25 0 0 0 .25-.25V15a.75.75 0 0 1 1.5 0v.5A1.75 1.75 0 0 1 14.5 17.25h-9A1.75 1.75 0 0 1 3.75 15.5V15a.75.75 0 0 1 .75-.75Z"/></svg><span>${T.b_skel}</span></button></div>`):"")+`</dl>`));
      const bm=wrap.querySelector('[data-x="meta"]'),bz=wrap.querySelector('[data-x="zip"]');
      if(bm){const Y=TYPES[d.t],lv=d.lv.includes(Y.ref)?Y.ref:recordLevels(d).slice(-1)[0];bm.onclick=()=>dlDatacite(d.id,lv);bz.onclick=()=>dlPackage(d.id)}
      const a=wrap.querySelector("a[data-t]");if(a)a.onclick=()=>{curType=a.dataset.t;drawTypes()};
    }
    L.append(wrap);
  });
  if(!n)L.append(el("div",{class:"px-5 py-10 text-center text-sm text-slate-500"},T.none));
  $("#count").textContent=T.count(n,D.length);
}

const SEGC=["text-rose-300","text-sky-300","text-emerald-300","text-fuchsia-300","text-amber-300","text-violet-300","text-orange-300","text-slate-300"];
const SEGD=["bg-rose-400","bg-sky-400","bg-emerald-400","bg-fuchsia-400","bg-amber-400","bg-violet-400","bg-orange-400","bg-slate-400"];
function fillBuilder(first){
  const seen=new Set(),o=[];
  D.forEach(d=>{if(d.id==="—"||!d.lv.length||seen.has(d.id))return;seen.add(d.id);o.push([d.id,`${d.id} — ${d.name}`])});
  setOptions($("#fDs"),o,first?"sap-flow":undefined);
  setOptions($("#fPlot"),T.plots,first?"p06":undefined);
  setOptions($("#fUnit"),T.units);
  fillLevels();build();
}
function fillLevels(){
  const d=D.find(x=>x.id===$("#fDs").value),s=$("#fLvl"),old=s.value;
  setOptions(s,d.lv.map(l=>[l,l+" — "+T.role[l].toLowerCase()]),d.lv.includes(old)?old:(d.lv.includes("b1")?"b1":d.lv[d.lv.length-1]));
}
function build(){
  const d=D.find(x=>x.id===$("#fDs").value),lvl=$("#fLvl").value,G=T.seg;
  const ctx=[$("#fPlot").value,$("#fUnit").value].filter(Boolean).join("-");
  const per=$("#fPer").value.trim();const ok=/^(\d{4}|\d{6}|\d{8}|\d{8}-\d{8})$/.test(per);
  let segs,hint;
  if(lvl==="00"){
    const date=/^\d{8}$/.test(per)?per:T.ph.date;
    segs=[["mao",G.site],[d.id,G.ds],[ctx,G.ctx],["00",G.lvl],[date,G.date],["raw",G.raw],[T.ph.orig,G.orig],["<ext>",G.oext]];
    hint=T.hint00;
  }else{
    const ext=d.t==="N"?(lvl==="c1"?"tif":"laz"):"csv";
    segs=[["mao",G.site],[d.id,G.ds],[ctx,G.ctx],[lvl,G.lvl],[ok?per:T.ph.per,G.per]];
    if(d.t==="N"&&lvl==="c1")segs.push(["chm",G.prod]);
    segs.push([ext,G.ext]);
    hint=(ok?"":T.hintBad)+T.hintD;
  }
  $("#fOut").innerHTML=segs.map((s,i)=>`<span class="${SEGC[i%8]}">${esc(s[0])}</span>`).join('<span class="text-slate-600">.</span>');
  $("#fLegend").innerHTML=segs.map((s,i)=>`<span class="inline-flex items-center gap-2 rounded-md bg-white px-2.5 py-1 text-xs ring-1 ring-slate-200 ring-inset dark:bg-slate-900 dark:ring-slate-700"><span class="h-2 w-2 rounded-full ${SEGD[i%8]}"></span><span class="font-mono font-semibold text-slate-900 dark:text-slate-100">${esc(s[0])}</span><span class="text-slate-500 dark:text-slate-400">${esc(s[1])}</span></span>`).join("");
  const y=per.slice(0,4),m=per.slice(4,6);
  let part="";
  if(d.t==="S"||d.t==="G")part=(/^\d{6,}/.test(per)?`${y}/${m}/`:T.ph.ym);
  else if(d.t==="N")part=`${/^\d{6}/.test(per)?per.slice(0,6):T.ph.yyyymm}-${$("#fUnit").value||T.ph.camp}/${$("#fPlot").value}/`;
  else if(lvl==="00")part=T.ph.part;
  $("#fPath").textContent=`data/${d.id}/${lvl}/${part}`;
  $("#fHint").innerHTML=hint;
}

function drawTree(){
  const t=$("#tree");t.innerHTML="";
  TREE.forEach((x,i)=>{
    const on=i===treeSel;
    const b=el("button",{type:"button","aria-pressed":on,class:"flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-1.5 text-left whitespace-pre transition "+(on?"bg-emerald-700 text-white":"text-slate-700 hover:bg-white hover:shadow-sm dark:text-slate-300 dark:hover:bg-slate-900")+FOCUS},
      `<span>${esc(x[0])}</span><span class="h-1.5 w-1.5 shrink-0 rounded-full ${x[2]==="ex"?"bg-emerald-500":"bg-amber-500"} ${on?"ring-2 ring-white/60":""}"></span>`);
    b.onclick=()=>{treeSel=i;drawTree()};t.append(b)});
  const x=TREE[treeSel];
  $("#treeDetail").innerHTML=`<div class="flex flex-wrap items-center gap-y-2"><h3 class="font-mono text-base font-semibold text-slate-900 dark:text-white">${esc(x[0].replace(/^[│├└─ ]+/,""))}</h3>${x[2]==="ex"?B_EX+T.exists+"</span>":B_PR+T.proposed+"</span>"}</div><p class="rich mt-3 text-sm leading-6">${x[1]}</p>`+
   `<div class="mt-6 flex gap-5 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800"><span class="inline-flex items-center gap-2"><span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>${T.exists}</span><span class="inline-flex items-center gap-2"><span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>${T.proposed}</span></div>`;
}

function drawColl(){
  const c=$("#collCards");c.innerHTML="";
  for(const k in COL){
    const n=D.filter(d=>d.col===k).length;
    const b=el("button",{type:"button",class:"group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-left transition hover:border-emerald-600 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500"+FOCUS},
      `<span><span class="block text-sm font-semibold text-slate-900 dark:text-white">${esc(COL[k])}</span><span class="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">${T.rows(n)}</span></span><span class="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" aria-hidden="true">→</span>`);
    b.onclick=()=>{$("#fc").value=k;$("#ft").value="";$("#fs").value="";$("#q").value="";openIdx=-1;drawList();location.hash="#datasets"};
    c.append(b);
  }
}

function drawMeta(){
  const c=$("#metaCards");c.innerHTML="";
  META.forEach((m,i)=>{
    const on=i===metaSel;
    const b=el("button",{type:"button","aria-pressed":on,class:"flex cursor-pointer flex-col items-start rounded-xl border p-4 text-left transition "+(on?"border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600 dark:bg-emerald-400/5":"border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700")+FOCUS},
      `<span class="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">${T.layer} ${i+1}</span><span class="mt-1 block text-sm font-semibold text-slate-900 dark:text-white">${esc(m[0])}</span><span class="mt-1 block font-mono text-xs text-emerald-700 dark:text-emerald-300">${esc(m[1])}</span><span class="mt-2 block text-sm text-slate-600 dark:text-slate-400">${esc(m[2])}</span>`);
    b.onclick=()=>{metaSel=i;drawMeta()};c.append(b)});
  $("#metaDetail").innerHTML=`<h3 class="mb-2 text-base font-semibold text-slate-900 dark:text-white">${esc(META[metaSel][0])}</h3><div>${META[metaSel][3]}</div>`;
}

function fillExporter(first){
  const seen=new Set(),o=[];
  D.forEach(d=>{if(!exportable(d)||seen.has(d.id))return;seen.add(d.id);o.push([d.id,`${d.id} — ${d.name}`])});
  setOptions($("#eDs"),o,first?"litterfall":undefined);
  fillExportLevels();
}
function fillExportLevels(){
  const d=D.find(x=>x.id===$("#eDs").value),r=recordLevels(d),s=$("#eLvl"),old=s.value,ref=TYPES[d.t].ref;
  setOptions(s,r.map(l=>[l,l+" — "+T.role[l].toLowerCase()]),r.includes(old)?old:(r.includes(ref)?ref:r[r.length-1]));
  $("#eHint").textContent=T.e_hint(packageFiles(d.id).length,r.join(", "));
}
function drawStats(){
  const ids=new Set(D.filter(d=>d.id!=="—").map(d=>d.id));
  const V=[D.length,ids.size,D.filter(d=>d.ex).length,D.filter(d=>!d.ex&&d.lv.length).length];
  $("#stats").innerHTML=V.map((v,i)=>`<div class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950"><dd class="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">${v}</dd><dt class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">${T.stats[i]}</dt></div>`).join("");
}
const NAVID=["niveis","nomes","pacote","colecoes","metadados","datasets","decisoes"];
let navCur="niveis";
function drawNav(){
  $("#nav").innerHTML=NAVID.map((id,i)=>{const on=id===navCur;
    return `<a href="#${id}" class="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition ${on?"bg-white font-semibold text-emerald-800 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:text-emerald-300 dark:ring-slate-800":"text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white"}"><span class="font-mono text-xs ${on?"text-emerald-600":"text-slate-400"}">0${i+1}</span>${T.nav[i]}</a>`}).join("");
}
function spy(){
  let cur=NAVID[0];
  for(const id of NAVID){if(document.getElementById(id).getBoundingClientRect().top<=140)cur=id}
  if(cur!==navCur){navCur=cur;drawNav()}
}

function setLang(l,first){
  lang=l==="en"?"en":"pt";T=UI[lang];
  ({TYPES,COL,D,TREE,META}=lang==="en"?dataEN():dataPT());
  document.documentElement.lang=lang==="en"?"en":"pt-BR";document.title=T.title;
  document.querySelectorAll("[data-i]").forEach(e=>{const k=e.dataset.i,m=/^e(\d)$/.exec(k);e.innerHTML=m?`${T.sec} ${m[1]}`:T[k]});
  document.querySelectorAll("#langSwitch button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===lang));
  drawStats();drawTypes();fillFilters();drawList();fillBuilder(first);fillExporter(first);drawTree();drawColl();drawMeta();drawNav();
  try{localStorage.setItem("af-lang",lang)}catch(e){}
}
["q","fc","ft","fs"].forEach(i=>$("#"+i).addEventListener("input",()=>{openIdx=-1;drawList()}));
$("#fDs").addEventListener("input",()=>{fillLevels();build()});
["fPlot","fUnit","fLvl","fPer"].forEach(i=>$("#"+i).addEventListener("input",build));
document.querySelectorAll("#langSwitch button").forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
$("#eDs").addEventListener("input",fillExportLevels);
$("#bDc").onclick=()=>dlDatacite($("#eDs").value,$("#eLvl").value);
$("#bDd").onclick=()=>dlDictionary($("#eDs").value);
$("#bPv").onclick=()=>dlProvenance($("#eDs").value);
$("#bMf").onclick=()=>dlManifest($("#eDs").value,$("#eLvl").value);
$("#bZip").onclick=()=>dlPackage($("#eDs").value);
$("#bCsv").onclick=()=>dlListCsv(shown);
$("#bJson").onclick=()=>dlListJson(shown);
$("#fCopy").onclick=()=>{const b=$("#fCopy"),t=$("#fOut").textContent;
  const done=()=>{b.textContent=T.copied;setTimeout(()=>{b.textContent=T.copy},1500)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,()=>{});
  else{const a=document.createElement("textarea");a.value=t;document.body.append(a);a.select();try{document.execCommand("copy");done()}catch(e){}a.remove()}};
addEventListener("scroll",spy,{passive:true});
let init=new URLSearchParams(location.search).get("lang");
if(!init){try{init=localStorage.getItem("af-lang")}catch(e){}}
if(!init)init=(navigator.language||"pt").toLowerCase().startsWith("pt")?"pt":"en";
setLang(init,true);
