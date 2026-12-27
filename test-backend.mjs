import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { DEMO_INPUT } from './engine.js';
const dir=path.dirname(fileURLToPath(import.meta.url)); const port=8791; let pass=0,fail=0;
const child=spawn(process.execPath,[path.join(dir,'server.mjs')],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});
let log=''; child.stdout.on('data',d=>log+=d); child.stderr.on('data',d=>process.stderr.write(d));
const wait=async()=>{for(let i=0;i<50;i++){if(log.includes('READY'))return;await new Promise(r=>setTimeout(r,100));}throw new Error('serveur non démarré');};
const check=(name,cond,info='')=>{if(cond){pass++;console.log('PASS',name,info);}else{fail++;console.log('FAIL',name,info);}};
try{
 await wait(); const base='http://127.0.0.1:'+port;
 let r=await fetch(base+'/api/health'); let j=await r.json(); check('health 200',r.status===200); check('health opérationnel',j.ok&&j.status==='operational'&&j.agents===25,JSON.stringify({agents:j.agents,tools:j.tools})); check('registre technique chargé',j.tools===179&&j.toolFamilies===11&&j.toolsIntegrated>=13,'outils '+j.tools+' · familles '+j.toolFamilies+' · IA externes '+j.externalAI);
 r=await fetch(base+'/api/agents'); j=await r.json(); check('agents 25',r.status===200&&j.count===25); check('identifiants uniques',new Set(j.agents.map(a=>a.id)).size===25); check('5 groupes',j.groups.length===5,j.groups.join(', '));
 r=await fetch(base+'/'); let t=await r.text(); check('frontend 200',r.status===200); check('frontend cockpit',t.includes('Cockpit des 25 agents')); check('frontend backend hook',t.includes("fetch('/api/run'")); check('frontend registre et logo',t.includes('id="registre"')&&t.includes('logo-officiel.png')&&t.includes('initToolbox'));
 r=await fetch(base+'/api/tools'); j=await r.json(); check('API tools 179',r.status===200&&j.ok&&j.count===179&&j.tools.length===179); check('API tools familles',j.families.length===11&&j.tools.every(x=>x.name&&x.family&&x.usage&&x.integration));
 r=await fetch(base+'/api/tools?q=thermique&family='+encodeURIComponent('Mesure thermique')); j=await r.json(); check('filtre tools',r.status===200&&j.count>0&&j.count<179&&j.tools.every(x=>x.family==='Mesure thermique'));
 r=await fetch(base+'/tools.js'); t=await r.text(); check('tools.js public',r.status===200&&t.includes('export const TOOLS'));
 r=await fetch(base+'/logo-officiel.png'); check('logo officiel public',r.status===200&&r.headers.get('content-type')==='image/png');
 r=await fetch(base+'/manifest.webmanifest'); j=await r.json(); check('manifest PWA',r.status===200&&j.icons.length===2);
 r=await fetch(base+'/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({demo:true})}); j=await r.json(); check('run demo 200',r.status===200&&j.ok); check('25 résultats',j.agents.length===25); check('contrôleur validé',j.agents[24].id==='controle'&&j.agents[24].metric==='25/25 validés',j.agents[24].metric); check('besoin numérique',Number.isFinite(j.synthese.needKwhAn)&&j.synthese.needKwhAn>0,Math.round(j.synthese.needKwhAn)+' kWh/an'); check('run stocké',j.stored===true&&!!j.id); check('outils recommandés backend',Array.isArray(j.outilsRecommandes)&&j.outilsRecommandes.length===12&&j.outilsRecommandes[0].name.includes('thermique'),j.outilsRecommandes.slice(0,3).map(x=>x.name).join(' > '));
 const copy=JSON.parse(JSON.stringify(DEMO_INPUT)); copy.surface=200; copy.env[0].area=240; copy.env[1].area=200; copy.env[2].area=30; copy.env[3].area=200;
 r=await fetch(base+'/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:copy})}); j=await r.json(); check('run personnalisé',r.status===200&&j.agents.length===25); check('résultat dépend des données',j.synthese.needKwhAn>32942,'besoin '+Math.round(j.synthese.needKwhAn));
 r=await fetch(base+'/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:{surface:0}})}); j=await r.json(); check('validation 400',r.status===400&&!j.ok,j.error);
 r=await fetch(base+'/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'}); j=await r.json(); check('JSON invalide 400',r.status===400&&j.error==='Corps JSON invalide.',j.error);
 r=await fetch(base+'/api/runs?limit=10'); j=await r.json(); check('historique persistant',r.status===200&&j.count>=2,j.count+' exécutions');
 r=await fetch(base+'/api/report?format=text',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({})}); t=await r.text(); check('rapport texte',r.status===200&&t.includes('25 agents')&&t.includes('pas un DPE')&&t.includes('Outils prioritaires'),t.length+' caractères');
 r=await fetch(base+'/api/inconnue'); check('route inconnue 404',r.status===404);
 console.log('RÉSULTAT',pass+' réussis, '+fail+' échoués'); if(fail) process.exitCode=1;
}catch(e){console.error(e);process.exitCode=2;}finally{child.kill('SIGTERM');}
