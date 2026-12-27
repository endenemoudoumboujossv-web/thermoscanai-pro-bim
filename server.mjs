#!/usr/bin/env node
/* ThermoScanAI PRO BIM — backend HTTP sans dépendances externes.
   Sert le frontend et expose les routes de pré-audit, appareils, mesures, calibrations et import. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { DEMO_INPUT, AGENTS, runAll } from './engine.js';
import { TOOLS, TOOL_FAMILIES, TOOL_COUNTS, filterTools, recommendationContext } from './tools.js';
import { DEVICE_TYPES, agentAllowsType, validateDeviceInput, validateMeasurementInput, calibrationStatus, computeMetrics } from './devices.js';
import { adapterCapabilities } from './adapters.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA = process.env.AXON_DATA_DIR || path.join(DIR, 'data');
const RUNS = path.join(DATA, 'runs.ndjson');
const DEVICES_FILE = path.join(DATA, 'devices.ndjson');
const MEASUREMENTS_FILE = path.join(DATA, 'measurements.ndjson');
const CALIBRATIONS_FILE = path.join(DATA, 'calibrations.ndjson');
const VERSION = '1.0.0-beta.4';
const PORT = Number(process.env.PORT || 8787);
const started = Date.now();
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.png':'image/png', '.webmanifest':'application/manifest+json' };

function ensureData(){ fs.mkdirSync(DATA,{recursive:true}); }
function send(res, code, obj, extra={}){ const body=Buffer.from(JSON.stringify(obj)); res.writeHead(code,{ 'Content-Type':'application/json; charset=utf-8', 'Content-Length':body.length, 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', ...extra }); res.end(body); }
function readBody(req){ return new Promise((resolve,reject)=>{ let raw=''; req.on('data',c=>{ raw+=c; if(raw.length>1_000_000){ reject(new Error('PRÉPAYLOAD_TROP_VOLUMINEUX')); req.destroy(); } }); req.on('end',()=>{ if(!raw) return resolve({}); try{ resolve(JSON.parse(raw)); }catch{ reject(new Error('JSON_INVALIDE')); } }); req.on('error',reject); }); }
function readNdjson(file){ if(!fs.existsSync(file)) return []; return fs.readFileSync(file,'utf8').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l);}catch{return null;}}).filter(Boolean); }
function appendNdjson(file,obj){ ensureData(); fs.appendFileSync(file,JSON.stringify(obj)+'\n','utf8'); }
function writeNdjson(file,arr){ ensureData(); fs.writeFileSync(file,arr.map(x=>JSON.stringify(x)).join('\n')+(arr.length?'\n':''),'utf8'); }
function loadDevices(){ return readNdjson(DEVICES_FILE); }
function loadMeasurements(){ return readNdjson(MEASUREMENTS_FILE); }
function loadCalibrations(){ return readNdjson(CALIBRATIONS_FILE); }
function publicDevice(d){ return { ...d, calibration: calibrationStatus(d) }; }

function validate(i){
  if(!i || typeof i!=='object') throw new Error('Objet de données attendu.');
  if(!Array.isArray(i.env) || i.env.length<1) throw new Error("Le tableau env doit contenir au moins un poste d'enveloppe.");
  const nums=['surface','year','eff','price','occupants','ach','recovery','lightingPower','lightingHours','pvArea','bridgeLength','psi','psiTarget','bridgeCost'];
  for(const k of nums) if(!Number.isFinite(Number(i[k]))) throw new Error('Champ numérique invalide ou absent : '+k);
  if(!(Number(i.surface)>0)) throw new Error('La surface chauffée doit être supérieure à zéro.');
  if(!(Number(i.eff)>0 && Number(i.eff)<=1.2)) throw new Error('Le rendement ou COP doit être compris entre 0 et 120 %.');
  if(!['H1','H2','H3'].includes(i.zone)) throw new Error('Zone climatique invalide : H1, H2 ou H3 attendue.');
  for(const e of i.env){ if(!e || typeof e.id!=='string' || !Number.isFinite(Number(e.area)) || !Number.isFinite(Number(e.u)) || !Number.isFinite(Number(e.uTarget)) || !Number.isFinite(Number(e.cost))) throw new Error('Poste d’enveloppe invalide : '+JSON.stringify(e)); }
  return { ...i, surface:Number(i.surface), year:Number(i.year), eff:Number(i.eff), price:Number(i.price), occupants:Number(i.occupants), ach:Number(i.ach), recovery:Number(i.recovery), lightingPower:Number(i.lightingPower), lightingHours:Number(i.lightingHours), pvArea:Number(i.pvArea), bridgeLength:Number(i.bridgeLength), psi:Number(i.psi), psiTarget:Number(i.psiTarget), bridgeCost:Number(i.bridgeCost), env:i.env.map(e=>({...e,area:Number(e.area),u:Number(e.u),uTarget:Number(e.uTarget),cost:Number(e.cost)})) };
}
function publicRun(run,id){
  const c=run.ctx; const measurementsUsed=run.measurementsUsed||0;
  return { ok:true, id, service:'thermoscanai-pro-bim', version:VERSION, mode:'backend', at:run.at, measurementsUsed, synthese:{ uaTotalWparK:c.uaTotal, needKwhAn:c.need, purchasedKwhAn:c.purchased, heatingCostEurAn:c.heatingCost, ecsKwhAn:c.ecs, lightingKwhAn:c.light, pvKwhAn:c.pv, co2KgAn:c.co2, totalCostEur:c.totalCost, totalGainKwhAn:c.totalGain, quality:c.quality, parts:c.parts, actions:c.actions, ranked:c.ranked, mesuresUtilisees:measurementsUsed }, outilsRecommandes:recommendationContext(c.i,12), agents:run.results };
}
function reportText(r){
  const s=r.synthese; const a=r.agents; const used=new Map();
  a.forEach(x=>(x.usedMeasurements||[]).forEach(m=>used.set(m.id||m.deviceId||m.type,m)));
  const devices=loadDevices(); const measured=[...used.values()];
  return ['ThermoScanAI PRO BIM — rapport de pré-audit thermique (version bêta)','Date : '+r.at,'Ce document est une estimation indicative. Ce n’est pas un DPE ni un audit énergétique réglementaire.','',a.find(x=>x.id==='redacteur').detail,'', 'Indicateurs : besoin '+Math.round(s.needKwhAn)+' kWh/an ; coût indicatif '+Math.round(s.heatingCostEurAn)+' €/an ; qualité des données '+s.quality+'/100.','Potentiel du scénario : '+Math.round(s.totalGainKwhAn)+' kWh/an ; coût des hypothèses '+Math.round(s.totalCostEur)+' €.','', 'Détail des 25 agents :',...a.map((x,i)=>(i+1)+'. '+x.name+' — '+x.metric+' — '+x.detail),'','Appareils, mesures et calibrations utilisés : '+measured.length+' mesure(s) reliée(s) à '+devices.length+' appareil(s) du parc. '+(measured.length?measured.map(m=>m.type+'='+m.value+' '+m.unit+' ('+(m.proof||'déclaré')+')').join(' ; '):'Aucune mesure mesurée : données déclaratives ou manquantes.'),'','Outils prioritaires pour ce pré-audit : '+r.outilsRecommandes.slice(0,6).map(x=>x.name).join(' ; ')+'.','','Méthode : moteur déterministe local, 25 agents, registre technique de '+TOOLS.length+' outils. Les appareils sont à mobiliser sur site et ne sont pas fournis.'].join('\n');
}

function csvLine(line, delimiter){ const out=[]; let cur='', q=false; for(let i=0;i<line.length;i++){ const c=line[i]; if(c==='"'){ if(q&&line[i+1]==='"'){cur+='"';i++;} else q=!q; } else if(c===delimiter && !q){ out.push(cur.trim()); cur=''; } else cur+=c; } out.push(cur.trim()); return out; }
function parseImportRows(entity, body){
  if(Array.isArray(body.rows)) return body.rows;
  if(typeof body.content!=='string' || !body.content.trim()) throw new Error('Contenu d’import absent.');
  const format=(body.format||'auto').toLowerCase(); const text=body.content.trim();
  if(format==='ndjson' || (format==='auto' && /\n/.test(text) && !text.startsWith('[') && text.split(/\r?\n/).filter(Boolean).every(l=>{try{JSON.parse(l);return true;}catch{return false;}}))) return text.split(/\r?\n/).filter(Boolean).map(l=>JSON.parse(l));
  if(format==='json' || (format==='auto' && (text.startsWith('[')||text.startsWith('{')))){ const j=JSON.parse(text); return Array.isArray(j) ? j : Array.isArray(j.rows) ? j.rows : [j]; }
  const lines=text.split(/\r?\n/).filter(Boolean); const delimiter=lines[0].includes(';')?';':lines[0].includes('\t')?'\t':','; const headers=csvLine(lines[0],delimiter).map(h=>h.toLowerCase());
  if(!headers.length) throw new Error('En-tête CSV absent.');
  const canon={deviceid:'deviceId',agentid:'agentId',calibrationdate:'calibrationDate',calibrationdue:'calibrationDue',imagename:'imageName'}; return lines.slice(1).map(l=>{ const cols=csvLine(l,delimiter); const obj={}; headers.forEach((h,i)=>{ obj[canon[h]||h]=cols[i]??''; }); return obj; });
}

async function handleDeviceRoutes(req,res,p,url,method){
  const m=p.match(/^\/api\/devices\/([^/]+)$/);
  if(p==='/api/devices' && method==='GET'){ const devices=loadDevices().map(publicDevice); return send(res,200,{ok:true,count:devices.length,devices,types:DEVICE_TYPES}); }
  if(p==='/api/devices' && method==='POST'){
    const body=await readBody(req); const clean=validateDeviceInput(body); const device={ id:randomUUID(), ...clean, createdAt:new Date().toISOString() }; appendNdjson(DEVICES_FILE,device); return send(res,201,{ok:true,device:publicDevice(device)});
  }
  if(m){
    const id=m[1]; const devices=loadDevices(); const idx=devices.findIndex(d=>d.id===id);
    if(idx<0) return send(res,404,{ok:false,error:'Appareil introuvable.'});
    if(method==='GET') return send(res,200,{ok:true,device:publicDevice(devices[idx])});
    if(method==='PATCH' || method==='PUT'){
      const body=await readBody(req); const patch=validateDeviceInput(body,{partial:true}); const merged=validateDeviceInput({...devices[idx],...patch}); const updated={...devices[idx],...merged}; devices[idx]=updated; writeNdjson(DEVICES_FILE,devices); return send(res,200,{ok:true,device:publicDevice(updated)});
    }
    if(method==='DELETE'){ devices.splice(idx,1); writeNdjson(DEVICES_FILE,devices); return send(res,200,{ok:true,deleted:true,id}); }
  }
  return false;
}

const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost'); const p=url.pathname; const method=req.method||'GET';
    if(method==='OPTIONS'){ res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET,POST,PATCH,PUT,DELETE,OPTIONS'}); return res.end(); }
    if(p==='/api/health' && method==='GET') return send(res,200,{ok:true,service:'thermoscanai-pro-bim',version:VERSION,status:'operational',agents:AGENTS.length,uptimeSec:Math.round((Date.now()-started)/1000),storage:fs.existsSync(RUNS)?'ndjson':'initialise',tools:TOOLS.length,toolFamilies:TOOL_FAMILIES.length,toolsIntegrated:TOOL_COUNTS.integrated,externalAI:TOOL_COUNTS.externalAI,devices:loadDevices().length,measurements:loadMeasurements().length,calibrations:loadCalibrations().length,adapters:adapterCapabilities().modes});
    if(p==='/api/agents' && method==='GET') return send(res,200,{ok:true,count:AGENTS.length,agents:AGENTS.map(a=>({id:a.id,name:a.name,group:a.group,role:a.role})),groups:[...new Set(AGENTS.map(a=>a.group))]});
    if(p==='/api/tools' && method==='GET'){
      const q=url.searchParams.get('q')||'', family=url.searchParams.get('family')||'', phase=url.searchParams.get('phase')||'', type=url.searchParams.get('type')||'', limit=Math.min(300,Math.max(1,Number(url.searchParams.get('limit')||200)));
      const tools=filterTools({q,family,phase,type,limit}); return send(res,200,{ok:true,count:tools.length,total:TOOLS.length,families:TOOL_FAMILIES,counts:TOOL_COUNTS,tools});
    }
    if(p==='/api/adapters' && method==='GET') return send(res,200,{ok:true,...adapterCapabilities()});
    const handled=await handleDeviceRoutes(req,res,p,url,method); if(handled!==false) return;

    if(p==='/api/measurements' && method==='GET'){
      const deviceId=url.searchParams.get('deviceId')||''; const agentId=url.searchParams.get('agentId')||''; let items=loadMeasurements();
      if(deviceId) items=items.filter(x=>x.deviceId===deviceId); if(agentId) items=items.filter(x=>x.agentId===agentId);
      return send(res,200,{ok:true,count:items.length,measurements:items,types:DEVICE_TYPES});
    }
    if(p==='/api/measurements' && method==='POST'){
      const body=await readBody(req); const devices=loadDevices(); const device=devices.find(d=>d.id===body.deviceId); if(!device) throw new Error('Appareil introuvable ou identifiant deviceId manquant.');
      const clean=validateMeasurementInput(body,device); if(clean.agentId && !agentAllowsType(clean.agentId,clean.type)) throw new Error('Cet appareil ne correspond pas à l’agent cible.');
      const measurement={ id:randomUUID(), deviceId:device.id, deviceName:device.brand+' '+device.model, ...clean, createdAt:new Date().toISOString() }; appendNdjson(MEASUREMENTS_FILE,measurement); return send(res,201,{ok:true,measurement});
    }
    if(p.match(/^\/api\/measurements\/[^/]+$/) && method==='DELETE'){ const id=p.split('/').pop(); const items=loadMeasurements(); const next=items.filter(x=>x.id!==id); if(next.length===items.length) return send(res,404,{ok:false,error:'Mesure introuvable.'}); writeNdjson(MEASUREMENTS_FILE,next); return send(res,200,{ok:true,deleted:true,id}); }
    if(p==='/api/calibrations' && method==='GET'){
      const deviceId=url.searchParams.get('deviceId')||''; let items=loadCalibrations(); if(deviceId) items=items.filter(x=>x.deviceId===deviceId); return send(res,200,{ok:true,count:items.length,calibrations:items});
    }
    if(p==='/api/calibrations' && method==='POST'){
      const body=await readBody(req); const devices=loadDevices(); const idx=devices.findIndex(d=>d.id===body.deviceId); if(idx<0) throw new Error('Appareil introuvable pour la calibration.');
      const performed=new Date(body.performedAt||''); const due=new Date(body.dueAt||''); if(Number.isNaN(performed.getTime())) throw new Error('Date de calibration invalide.'); if(Number.isNaN(due.getTime())) throw new Error('Échéance de calibration invalide.'); if(due<=performed) throw new Error('L’échéance doit être postérieure à la calibration.');
      const record={ id:randomUUID(), deviceId:devices[idx].id, performedAt:performed.toISOString(), dueAt:due.toISOString(), certificateRef:String(body.certificateRef||'').trim().slice(0,120), operator:String(body.operator||'').trim().slice(0,80), createdAt:new Date().toISOString() };
      appendNdjson(CALIBRATIONS_FILE,record); devices[idx]={...devices[idx],calibrationDate:performed.toISOString().slice(0,10),calibrationDue:due.toISOString().slice(0,10)}; writeNdjson(DEVICES_FILE,devices); return send(res,201,{ok:true,calibration:record,device:publicDevice(devices[idx])});
    }
    if(p==='/api/import' && method==='POST'){
      const body=await readBody(req); const entity=body.entity; if(!['devices','measurements'].includes(entity)) throw new Error('Entité d’import invalide (devices ou measurements attendu).');
      let rows; try{ rows=parseImportRows(entity,body); }catch(e){ throw new Error('Import illisible : '+e.message); }
      if(!Array.isArray(rows)) rows=[rows]; const errors=[]; const accepted=[]; let devices=loadDevices();
      rows.forEach((row,i)=>{ try{ if(entity==='devices'){ const clean=validateDeviceInput(row); const d={id:randomUUID(),...clean,createdAt:new Date().toISOString()}; devices.push(d); accepted.push(d); } else { const dev=devices.find(x=>x.id===row.deviceId); if(!dev) throw new Error('Appareil introuvable.'); const clean=validateMeasurementInput(row,dev); if(clean.agentId && !agentAllowsType(clean.agentId,clean.type)) throw new Error('Appareil incompatible avec l’agent cible.'); const m={id:randomUUID(),deviceId:dev.id,deviceName:dev.brand+' '+dev.model,...clean,createdAt:new Date().toISOString()}; accepted.push(m); } }catch(e){ errors.push({line:i+1,error:e.message}); } });
      if(accepted.length && entity==='devices') writeNdjson(DEVICES_FILE,devices); if(accepted.length && entity==='measurements') accepted.forEach(m=>appendNdjson(MEASUREMENTS_FILE,m));
      if(!accepted.length) return send(res,400,{ok:false,error:'Aucune ligne valide à importer.',received:rows.length,accepted:0,rejected:errors.length,details:errors});
      return send(res,200,{ok:true,entity,received:rows.length,accepted:accepted.length,rejected:errors.length,errors,items:accepted.map(x=>entity==='devices'?publicDevice(x):x)});
    }
    if(p==='/api/metre' && method==='POST'){
      const body=await readBody(req); const metrics=computeMetrics(body.points||[],{height:Number(body.height||2.5),uncertainty:Number(body.uncertainty||0.01)}); return send(res,200,{ok:true,metrics});
    }
    if(p==='/api/run' && method==='POST'){
      const body=await readBody(req); let input; let usedDemo=false;
      if(!body || Object.keys(body).length===0 || body.demo===true){ input=DEMO_INPUT; usedDemo=true; } else input=validate(body.input||body);
      const merged=[...loadMeasurements(),...(Array.isArray(input.measurements)?input.measurements:[])]; const byM=new Map(); merged.forEach(m=>byM.set(m.id||m.deviceId+'|'+m.type+'|'+m.value+'|'+m.date,m)); input={...input,measurements:[...byM.values()]};
      const run=runAll(input); const id=randomUUID(); const out=publicRun(run,id); out.demo=usedDemo;
      ensureData(); const rec={id,at:out.at,version:VERSION,summary:{needKwhAn:out.synthese.needKwhAn,heatingCostEurAn:out.synthese.heatingCostEurAn,totalGainKwhAn:out.synthese.totalGainKwhAn,totalCostEur:out.synthese.totalCostEur,quality:out.synthese.quality,agents:out.agents.length,measurementsUsed:out.measurementsUsed}}; fs.appendFileSync(RUNS,JSON.stringify(rec)+'\n','utf8'); out.stored=true; return send(res,200,out);
    }
    if(p==='/api/runs' && method==='GET'){ ensureData(); const limit=Math.min(50,Math.max(1,Number(url.searchParams.get('limit')||10))); const lines=fs.existsSync(RUNS)?fs.readFileSync(RUNS,'utf8').trim().split('\n').filter(Boolean).slice(-limit).reverse():[]; return send(res,200,{ok:true,count:lines.length,runs:lines.map(x=>JSON.parse(x))}); }
    if(p==='/api/report' && method==='POST'){ const body=await readBody(req); const input0=body && body.input?validate(body.input):DEMO_INPUT; const input={...input0,measurements:loadMeasurements()}; const run=runAll(input); const out=publicRun(run,'ephemere'); const txt=reportText(out); if(url.searchParams.get('format')==='text'){ res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Content-Length':Buffer.byteLength(txt)}); return res.end(txt); } return send(res,200,{ok:true,rapport:txt}); }
    if(p.startsWith('/api/')) return send(res,404,{ok:false,error:'Route API inconnue.'});
    let file=p==='/'?'/index.html':p; if(!/^\/(index\.html|engine\.js|devices\.js|tools\.js|icon-192\.png|icon-512\.png|logo-officiel\.png|manifest\.webmanifest)$/.test(file)) return send(res,404,{ok:false,error:'Ressource introuvable.'});
    const full=path.join(DIR,file); if(!fs.existsSync(full)) return send(res,404,{ok:false,error:'Ressource introuvable.'}); const data=fs.readFileSync(full); res.writeHead(200,{'Content-Type':MIME[path.extname(full)]||'application/octet-stream','Content-Length':data.length,'Cache-Control':file==='/index.html'?'no-cache':'public, max-age=300'}); return res.end(data);
  }catch(e){ const msg=e.message==='JSON_INVALIDE'?'Corps JSON invalide.':e.message==='PRÉPAYLOAD_TROP_VOLUMINEUX'?'Corps trop volumineux (1 Mo maximum).':e.message; return send(res,400,{ok:false,error:msg}); }
});
server.listen(PORT,'127.0.0.1',()=>console.log('READY http://127.0.0.1:'+PORT+' agents='+AGENTS.length));
export { server };
