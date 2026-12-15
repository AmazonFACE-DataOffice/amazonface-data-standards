"use strict";
const $=s=>document.querySelector(s);
const el=(t,a={},h="")=>{const e=document.createElement(t);for(const k in a)e.setAttribute(k,a[k]);e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const LV=["00","a1","b1","c1"];
const B_EX='<span class="ml-2 inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 align-middle text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20 ring-inset dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/30">';
const B_PR='<span class="ml-2 inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 align-middle text-xs font-medium text-amber-800 ring-1 ring-amber-600/20 ring-inset dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/30">';
const FOCUS=" focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";

