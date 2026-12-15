/* ================= exportação de arquivos / file export ================= */
/* Exported metadata files are always written in English, like the programme's metadata. */
const TBC="TO BE CONFIRMED";
const EXPORT_NOTE="Pre-configured from the AmazonFACE dataset mapping (proposal as of 15 December 2026). Values come from what the Data Reports state; no data files were inspected. Fields marked TO BE CONFIRMED or TO BE COMPLETED must be filled in by the people responsible for the data before any deposit.";

const CRC_TABLE=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC_TABLE[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
/* Minimal ZIP writer (stored, no compression, UTF-8 names). files: [{name,text}] */
function zipBlob(files){
  const enc=new TextEncoder(),parts=[],central=[];let off=0;
  const now=new Date(),dt=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate(),tm=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1);
  for(const f of files){
    const n=enc.encode(f.name),d=enc.encode(f.text),crc=crc32(d);
    const h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);
    h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);h.setUint16(28,0,true);
    parts.push(h.buffer,n,d);
    const c=new DataView(new ArrayBuffer(46));
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,tm,true);c.setUint16(14,dt,true);
    c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,n.length,true);c.setUint32(38,0,true);c.setUint32(42,off,true);
    central.push(c.buffer,n);off+=30+n.length+d.length;
  }
  let csize=0;central.forEach(x=>csize+=x.byteLength);
  const e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,csize,true);e.setUint32(16,off,true);
  return new Blob([...parts,...central,e.buffer],{type:"application/zip"});
}

function saveBlob(blob,name){
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
function saveText(text,name,type){saveBlob(new Blob([text],{type:(type||"text/plain")+";charset=utf-8"}),name)}
function csvLine(a){return a.map(v=>{v=v==null?"":String(v);return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(",")}
function toCsv(rows){return "﻿"+rows.map(csvLine).join("\r\n")+"\r\n"}
const plain=h=>String(h||"").replace(/<[^>]+>/g,"").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");

/* English record of a dataset, whatever the interface language */
function enData(){if(!enData.c)enData.c=dataEN();return enData.c}
function enOf(id){const E=enData();const d=E.D.find(x=>x.id===id);return {d,E}}
/* Levels that become repository records: 00 always, a1 never, b1 and c1 when they exist */
function recordLevels(d){return d.lv.filter(l=>l!=="a1")}
function isWide(d){return d.t==="S"||d.t==="G"}
function formatsOf(d,lvl){
  if(lvl==="00")return [TBC+" (original format, unchanged)"];
  if(d.t==="N")return lvl==="c1"?["image/tiff (GeoTIFF)","text/csv","LAS/LAZ"]:["LAZ"];
  if(d.t==="S")return ["text/csv","application/x-netcdf (5 and 10 Hz streams only)"];
  return ["text/csv"];
}
function patternOf(d,lvl){
  return lvl==="00"?`mao.${d.id}.<context>.00.<YYYYMMDD>.raw.<original-name>.<ext>`:`mao.${d.id}.<context>.${lvl}.<period>[.<product>].<ext>`;
}

function dataciteOf(id,lvl){
  const {d,E}=enOf(id),Y=E.TYPES[d.t],i=d.lv.indexOf(lvl);
  const prev=i>0?d.lv[i-1]:null;
  return {
    _template:EXPORT_NOTE,
    identifiers:[{identifierType:"DOI",identifier:"TO BE ASSIGNED"}],
    creators:[{name:TBC,nameType:"Personal",nameIdentifiers:[{nameIdentifierScheme:"ORCID",nameIdentifier:TBC}],affiliation:[{name:TBC}]}],
    titles:[{title:`AmazonFACE ${d.name} – Level ${lvl}`}],
    publisher:TBC,
    publicationYear:TBC,
    types:{resourceTypeGeneral:"Dataset",resourceType:Y.n},
    subjects:[{subject:"AmazonFACE"},{subject:E.COL[d.col]},{subject:Y.n}],
    contributors:[{contributorType:"DataCollector",name:TBC},{contributorType:"Supervisor",name:TBC},{contributorType:"DataCurator",name:TBC}],
    dates:[{dateType:"Collected",date:TBC,dateInformation:d.freq||TBC}],
    language:"en",
    version:"0.1",
    formats:formatsOf(d,lvl),
    rightsList:[{rights:TBC,rightsUri:TBC}],
    descriptions:[
      {descriptionType:"Abstract",description:"TO BE COMPLETED"},
      {descriptionType:"Methods",description:d.inst&&d.inst!=="—"?d.inst:TBC},
      {descriptionType:"TechnicalInfo",description:`Level ${lvl}: ${plain(Y.l[lvl])}`}
    ],
    geoLocations:[{geoLocationPlace:`AmazonFACE experimental site. ${d.where&&d.where!=="—"?d.where:TBC}`}],
    relatedIdentifiers:prev?[{relationType:"IsDerivedFrom",relatedIdentifierType:"DOI",relatedIdentifier:"TO BE ASSIGNED",_comment:`Level ${prev} of the same dataset (${d.id})`}]:[],
    fundingReferences:[{funderName:TBC}],
    amazonface:{
      dataset_id:d.id,level:lvl,data_type:Y.n,collection:E.COL[d.col],
      variables:d.vars,frequency_and_period:d.freq||TBC,
      plots:TBC,
      treatment_by_plot:{eco2:["p01","p03","p06"],ambient:["p02","p04","p07"]},
      phase:TBC+" (baseline or fumigation)",
      file_name_pattern:patternOf(d,lvl),
      existing_level_00_package:d.ex,
      notes:d.note||""
    }
  };
}

const DD_HEAD=["level","table","name","long_name","unit","data_type","valid_min","valid_max","missing_value","method","instrument","qc_rule","source_name","notes"];
function dictionaryOf(id){
  const {d}=enOf(id),rows=[DD_HEAD],L=d.lv.filter(l=>l!=="00");
  const add=(l,name,long,unit,type,notes)=>rows.push([l,d.id,name,long,unit,type,"","","",""," ","",TBC,notes||""].map(x=>x===" "?"":x));
  for(const l of L){
    if(d.t==="I"||d.t==="N"){
      add(l,"plot","Plot code","","string","p01, p02, p03, p04, p06, p07");
      add(l,"date","Acquisition date (ISO 8601)","","date","");
      if(d.t==="I"){add(l,"source_image","Path of the source image in level 00","","string","");add(l,"image_qc","Image quality flag","","integer","0 good, 1 suspect, 2 bad");}
    }else if(isWide(d)){
      add(l,"timestamp_utc","Timestamp in UTC (ISO 8601)","","datetime","");
      add(l,"plot","Plot code","","string","p01, p02, p03, p04, p06, p07");
      add(l,"<variable>","One column per measured variable: "+d.vars,TBC,"float","Replace with one row per variable");
      if(l!=="a1")add(l,"<variable>_qc","Quality flag of <variable>","","integer","0 no problem, 1 suspect, 2 bad, 3 missing, 4 corrected or filled (c1 only)");
    }else{
      add(l,"date","Date of the observation (ISO 8601)","","date","");
      add(l,"plot","Plot code","","string","p01, p02, p03, p04, p06, p07");
      add(l,d.t==="L"?"sample_id":"individual_id",d.t==="L"?"Sample identifier (s-<YYYYMMDD>-<plot>-<unit>-<seq>)":"Tagged individual or sampling unit","","string","");
      add(l,"variable","Name of the measured variable","","string","Expected: "+d.vars);
      add(l,"value","Measured value","","float","");
      add(l,"unit","Unit of the value","","string","");
      if(l!=="a1")add(l,"qc","Quality flag","","integer","0 no problem, 1 suspect, 2 bad, 3 missing, 4 corrected or filled (c1 only)");
      add(l,"notes","Free-text remarks","","string","");
    }
  }
  return toCsv(rows);
}

function provenanceOf(id){
  const {d}=enOf(id);
  return {
    _template:EXPORT_NOTE,
    dataset_id:d.id,
    runs:d.lv.map(l=>({
      level:l,
      script:l==="00"?"process_level00.py":`process_level${l}.py`,
      script_version:TBC+" (commit hash)",
      run_date:TBC+" (ISO 8601)",
      run_by:TBC,
      input_level:l==="00"?(d.id==="sap-flow"?"origin":"source files as received"):d.lv[d.lv.indexOf(l)-1],
      input_manifest_sha256:TBC,
      input_files:null,input_records:null,output_files:null,output_records:null,
      parameters:{},
      manual_or_proprietary_steps:(d.t==="I"||d.t==="N")&&l!=="00"?[{software:TBC,version:TBC,operator:TBC,parameters:TBC}]:[]
    }))
  };
}

const MANIFEST_HEAD=["path","size_bytes","sha256","level","plot","context","date_start","date_end","source_file"];
const MANIFEST_IMG=["datetime","unit","position","camera","resolution"];
function manifestOf(id,lvl){
  const {d}=enOf(id);
  return toCsv([d.t==="I"&&lvl==="00"?MANIFEST_HEAD.concat(MANIFEST_IMG):MANIFEST_HEAD]);
}

function readmeOf(id){
  const {d,E}=enOf(id),Y=E.TYPES[d.t];
  const lv=d.lv.map(l=>`| \`${l}\` | ${plain(Y.l[l])} | ${recordLevels(d).includes(l)?(Y.ref===l?"Yes (reference record)":"Yes"):"No (working storage)"} |`).join("\n");
  return `# AmazonFACE ${d.name}

> ${EXPORT_NOTE}

**Dataset identifier:** \`${d.id}\`
**Collection:** ${E.COL[d.col]}
**Data type:** ${Y.n}
**Status of the level 00 package:** ${d.ex?"already exists. Do not overwrite or alter its files; this template only adds the missing documentation and derived-level folders.":"not created yet."}

## Abstract

TO BE COMPLETED.

## Scope

- **Variables:** ${d.vars}
- **Method / instrument:** ${d.inst}
- **Where:** ${d.where}

## Temporal coverage

${d.freq||TBC}. Exact start and end dates: ${TBC}.

## Levels available

| Level | Content | Repository record |
|---|---|---|
${lv}

## Organisation of the package

\`\`\`
${d.id}/
├── README.md
├── CHANGELOG.md
├── metadata/
│   ├── ${recordLevels(d).map(l=>`datacite.${l}.json`).join(", ")}
│   ├── data-dictionary.csv
│   └── provenance.json
├── docs/
${d.lv.map((l,i)=>`${i===d.lv.length-1?"└":"├"}── ${l}/   MANIFEST.csv + data files`).join("\n")}
\`\`\`

## Naming rules

${d.lv.map(l=>`- Level ${l}: \`${patternOf(d,l)}\``).join("\n")}

Plots: \`p01\`, \`p02\`, \`p03\`, \`p04\`, \`p06\`, \`p07\` (eCO2: p01, p03, p06; ambient: p02, p04, p07). The treatment is not part of the file name.

## Statistics

Number of files and total size per level: ${TBC} (generate from each \`MANIFEST.csv\`).

## How to read the data

TO BE COMPLETED (short example).

## Known limitations

${d.note||"TO BE COMPLETED."}

## Contacts

Data collection: ${TBC}. Supervision: ${TBC}. Curation: ${TBC}.
`;
}

function qcReportOf(id){
  const {d}=enOf(id);
  return `# QC report — ${d.id}, level b1

> ${EXPORT_NOTE}

- Run date: ${TBC}
- Script and version: ${TBC}
- Input: level a1, manifest sha256 ${TBC}

## Rules applied

| Rule | Variables | Threshold or reference | Flag assigned |
|---|---|---|---|
| ${TBC} | | | |

## Records per quality value

| qc | Meaning | Records |
|---|---|---|
| 0 | No problem detected | |
| 1 | Suspect (kept, use with caution) | |
| 2 | Bad (do not use) | |
| 3 | Missing | |

## Issues returned to the data owner

TO BE COMPLETED.
`;
}

function packageFiles(id){
  const {d}=enOf(id),r=d.id+"/",F=[];
  const J=o=>JSON.stringify(o,null,2)+"\n";
  F.push({name:r+"README.md",text:readmeOf(id)});
  F.push({name:r+"CHANGELOG.md",text:`# Changelog — ${d.id}\n\n## 0.1 — ${TBC}\n\n- Package structure created from the proposed AmazonFACE data standard.\n`});
  recordLevels(d).forEach(l=>F.push({name:`${r}metadata/datacite.${l}.json`,text:J(dataciteOf(id,l))}));
  F.push({name:r+"metadata/data-dictionary.csv",text:dictionaryOf(id)});
  F.push({name:r+"metadata/provenance.json",text:J(provenanceOf(id))});
  F.push({name:r+"docs/.gitkeep",text:""});
  d.lv.forEach(l=>F.push({name:`${r}${l}/MANIFEST.csv`,text:manifestOf(id,l)}));
  if(d.lv.includes("b1"))F.push({name:r+"b1/qc-report.md",text:qcReportOf(id)});
  return F;
}

/* ---- ações / actions ---- */
function exportable(d){return d&&d.id!=="—"&&d.lv.length>0}
function dlDatacite(id,lvl){saveText(JSON.stringify(dataciteOf(id,lvl),null,2)+"\n",`${id}.datacite.${lvl}.json`,"application/json")}
function dlDictionary(id){saveText(dictionaryOf(id),`${id}.data-dictionary.csv`,"text/csv")}
function dlProvenance(id){saveText(JSON.stringify(provenanceOf(id),null,2)+"\n",`${id}.provenance.json`,"application/json")}
function dlManifest(id,lvl){saveText(manifestOf(id,lvl),`${id}.${lvl}.MANIFEST.csv`,"text/csv")}
function dlPackage(id){saveBlob(zipBlob(packageFiles(id)),`${id}-package-template.zip`)}

/* Filtered list, in the interface language */
function filteredRows(list){
  const h=T.exp_cols;
  return [h].concat(list.map(d=>[d.code,d.id,d.name,COL[d.col],TN(d.t),d.lv.join(" "),d.ex?T.yes:T.no,d.vars,d.inst,d.where,d.freq,d.note]));
}
function dlListCsv(list){saveText(toCsv(filteredRows(list)),`amazonface-datasets-${lang}.csv`,"text/csv")}
function dlListJson(list){
  const out={source:T.title,as_of:"2026-12-15",language:lang,count:list.length,
    datasets:list.map(d=>({code:d.code,dataset_id:d.id,name:d.name,collection:COL[d.col],data_type:TN(d.t),levels:d.lv,existing_level_00_package:d.ex,variables:d.vars,method_instrument:d.inst,where:d.where,frequency_period:d.freq,notes:d.note}))};
  saveText(JSON.stringify(out,null,2)+"\n",`amazonface-datasets-${lang}.json`,"application/json");
}
