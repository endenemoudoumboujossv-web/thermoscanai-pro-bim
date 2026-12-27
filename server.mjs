#!/usr/bin/env node
/* ThermoScanAI PRO BIM — backend HTTP sans dépendances externes.
   Sert le frontend et expose /api/health, /api/agents, /api/run, /api/report, /api/runs. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { DEMO_INPUT, AGENTS, runAll } from './engine.js';
import { TOOLS, TOOL_FAMILIES, TOOL_COUNTS, filterTools, recommendationContext } from './tools.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(DIR, 'data');
const RUNS = path.join(DATA, 'runs.ndjson');
const VERSION = '1.0.0-beta.2';
const PORT = Number(process.env.PORT || 8787);
const started = Date.now();
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.png':'image/png', '.webmanifest':'application/manifest+json' };

function ensureData(){ fs.mkdirSync(DATA,{recursive:true}); }
function send(res, code, obj, extra={}){ const body=Buffer.from(JSON.stringify(obj)); res.writeHead(code,{ 'Content-Type':'application/json; charset=utf-8', 'Content-Length':body.length, 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', ...extra }); res.end(body); }
function readBody(req){ return new Promise((resolve,reject)=>{ let raw=''; req.on('data',c=>{ raw+=c; if(raw.length>1_000_000){ reject(new Error('PRÉPAYLOAD_TROP_VOLUMINEUX')); req.destroy(); } }); req.on('end',()=>{ if(!raw) return resolve({}); try{ resolve(JSON.parse(raw)); }catch{ reject(new Error('JSON_INVALIDE')); } }); req.on('error',reject); }); }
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
  const c=run.ctx;
  return { ok:true, id, service:'thermoscanai-pro-bim', version:VERSION, mode:'backend', at:run.at, synthese:{ uaTotalWparK:c.uaTotal, needKwhAn:c.need, purchasedKwhAn:c.purchased, heatingCostEurAn:c.heatingCost, ecsKwhAn:c.ecs, lightingKwhAn:c.light, pvKwhAn:c.pv, co2KgAn:c.co2, totalCostEur:c.totalCost, totalGainKwhAn:c.totalGain, quality:c.quality, parts:c.parts, actions:c.actions, ranked:c.ranked }, outilsRecommandes:recommendationContext(c.i,12), agents:run.results };
}
function reportText(r){ const s=r.synthese; const a=r.agents; return ['ThermoScanAI PRO BIM — rapport de pré-audit thermique (version bêta)','Date : '+r.at,'Ce document est une estimation indicative. Ce n’est pas un DPE ni un audit énergétique réglementaire.','',a.find(x=>x.id==='redacteur').detail,'', 'Indicateurs : besoin '+Math.round(s.needKwhAn)+' kWh/an ; coût indicatif '+Math.round(s.heatingCostEurAn)+' €/an ; qualité des données '+s.quality+'/100.','Potentiel du scénario : '+Math.round(s.totalGainKwhAn)+' kWh/an ; coût des hypothèses '+Math.round(s.totalCostEur)+' €.','', 'Détail des 25 agents :',...a.map((x,i)=>(i+1)+'. '+x.name+' — '+x.metric+' — '+x.detail),'','Outils prioritaires pour ce pré-audit : '+r.outilsRecommandes.slice(0,6).map(x=>x.name).join(' ; ')+'.','','Méthode : moteur déterministe local, 25 agents, registre technique de '+TOOLS.length+' outils. Les appareils sont à mobiliser sur site et ne sont pas fournis.'].join('\n'); }

const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    const p=url.pathname;
    if(req.method==='OPTIONS'){ res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}); return res.end(); }
    if(p==='/api/health' && req.method==='GET') return send(res,200,{ok:true,service:'thermoscanai-pro-bim',version:VERSION,status:'operational',agents:AGENTS.length,uptimeSec:Math.round((Date.now()-started)/1000),storage:fs.existsSync(RUNS)?'ndjson':'initialise',tools:TOOLS.length,toolFamilies:TOOL_FAMILIES.length,toolsIntegrated:TOOL_COUNTS.integrated,externalAI:TOOL_COUNTS.externalAI});
    if(p==='/api/agents' && req.method==='GET') return send(res,200,{ok:true,count:AGENTS.length,agents:AGENTS.map(a=>({id:a.id,name:a.name,group:a.group,role:a.role})),groups:[...new Set(AGENTS.map(a=>a.group))]});
    if(p==='/api/tools' && req.method==='GET'){
      const q=url.searchParams.get('q')||'', family=url.searchParams.get('family')||'', phase=url.searchParams.get('phase')||'', type=url.searchParams.get('type')||'', limit=Math.min(300,Math.max(1,Number(url.searchParams.get('limit')||200)));
      const tools=filterTools({q,family,phase,type,limit}); return send(res,200,{ok:true,count:tools.length,total:TOOLS.length,families:TOOL_FAMILIES,counts:TOOL_COUNTS,tools});
    }
    if(p==='/api/run' && req.method==='POST'){
      const body=await readBody(req); let input; let usedDemo=false;
      if(!body || Object.keys(body).length===0 || body.demo===true){ input=DEMO_INPUT; usedDemo=true; } else input=validate(body.input||body);
      const run=runAll(input); const id=randomUUID(); const out=publicRun(run,id); out.demo=usedDemo;
      ensureData(); const rec={id,at:out.at,version:VERSION,summary:{needKwhAn:out.synthese.needKwhAn,heatingCostEurAn:out.synthese.heatingCostEurAn,totalGainKwhAn:out.synthese.totalGainKwhAn,totalCostEur:out.synthese.totalCostEur,quality:out.synthese.quality,agents:out.agents.length}}; fs.appendFileSync(RUNS,JSON.stringify(rec)+'\n','utf8'); out.stored=true; return send(res,200,out);
    }
    if(p==='/api/runs' && req.method==='GET'){ ensureData(); const limit=Math.min(50,Math.max(1,Number(url.searchParams.get('limit')||10))); const lines=fs.existsSync(RUNS)?fs.readFileSync(RUNS,'utf8').trim().split('\n').filter(Boolean).slice(-limit).reverse():[]; return send(res,200,{ok:true,count:lines.length,runs:lines.map(x=>JSON.parse(x))}); }
    if(p==='/api/report' && req.method==='POST'){ const body=await readBody(req); const input=body && body.input?validate(body.input):DEMO_INPUT; const run=runAll(input); const out=publicRun(run,'ephemere'); if(url.searchParams.get('format')==='text'){ const txt=reportText(out); res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Content-Length':Buffer.byteLength(txt)}); return res.end(txt); } return send(res,200,{ok:true,rapport:reportText(out)}); }
    if(p.startsWith('/api/')) return send(res,404,{ok:false,error:'Route API inconnue.'});
    let file=p==='/'?'/index.html':p; if(!/^\/(index\.html|engine\.js|tools\.js|icon-192\.png|icon-512\.png|logo-officiel\.png|manifest\.webmanifest)$/.test(file)) return send(res,404,{ok:false,error:'Ressource introuvable.'});
    const full=path.join(DIR,file); if(!fs.existsSync(full)) return send(res,404,{ok:false,error:'Ressource introuvable.'}); const data=fs.readFileSync(full); res.writeHead(200,{'Content-Type':MIME[path.extname(full)]||'application/octet-stream','Content-Length':data.length,'Cache-Control':file==='/index.html'?'no-cache':'public, max-age=300'}); return res.end(data);
  }catch(e){ const msg=e.message==='JSON_INVALIDE'?'Corps JSON invalide.':e.message==='PRÉPAYLOAD_TROP_VOLUMINEUX'?'Corps trop volumineux (1 Mo maximum).':e.message; return send(res,400,{ok:false,error:msg}); }
});
server.listen(PORT,'127.0.0.1',()=>console.log('READY http://127.0.0.1:'+PORT+' agents='+AGENTS.length));
export { server };
