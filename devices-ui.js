import { DEVICE_TYPES, AGENT_MEASUREMENT_MAP, deviceType, calibrationStatus, validateDeviceInput, validateMeasurementInput, computeMetrics } from './devices.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf = (x,d=1) => Number(x).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
const LS_DEV='pro-bim-devices', LS_MEAS='pro-bim-measurements', LS_PTS='pro-bim-points';
let backendReady = false;
let devices = [];
let measurements = [];
let points = [];
let uid = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : 'local-'+Date.now()+'-'+Math.random().toString(16).slice(2));

function loadLocal(key){ try{ return JSON.parse(localStorage.getItem(key)||'[]'); }catch{ return []; } }
function saveLocal(key,val){ try{ localStorage.setItem(key,JSON.stringify(val)); }catch{} }
async function api(path,options={}){ const r=await fetch(path,options); const j=await r.json().catch(()=>({})); if(!r.ok||j.ok===false) throw new Error(j.error||('HTTP '+r.status)); return j; }
function changed(){ window.dispatchEvent(new CustomEvent('axon:devices-changed')); }

function initTabs(){
  const a=$('tabCockpit'), b=$('tabDevices'), pa=$('panelCockpit'), pb=$('panelDevices');
  if(!a||!b||!pa||!pb) return;
  const show=(which)=>{ const dev=which==='devices'; a.classList.toggle('active',!dev); b.classList.toggle('active',dev); pa.classList.toggle('hidden',dev); pb.classList.toggle('hidden',!dev); };
  a.onclick=()=>show('cockpit'); b.onclick=()=>show('devices');
}

function fillTypes(){
  const sel=$('devType'); if(!sel) return;
  sel.innerHTML=DEVICE_TYPES.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.label)+' — '+esc(t.unit)+'</option>').join('');
}

async function loadData(){
  try{ const h=await api('/api/health'); backendReady = h.agents===25; }catch{ backendReady=false; }
  if(backendReady){
    try{ devices=(await api('/api/devices')).devices||[]; }catch{ devices=loadLocal(LS_DEV); }
    try{ measurements=(await api('/api/measurements')).measurements||[]; }catch{ measurements=loadLocal(LS_MEAS); }
  }else{ devices=loadLocal(LS_DEV); measurements=loadLocal(LS_MEAS); }
  points=loadLocal(LS_PTS);
  renderDevices(); renderMeasurements(); renderPoints(); fillDeviceSelect(); changed();
}

function calClass(cal){ return cal.state==='expiree'?'warn':cal.state==='bientot'?'warn':cal.state==='valide'?'ok':'info'; }
function renderDevices(){
  const body=$('deviceTableBody'); if(!body) return;
  $('deviceCount').textContent=devices.length+' appareil'+(devices.length>1?'s':'');
  if(!devices.length){ body.innerHTML='<tr><td colspan="5">Aucun appareil. Ajoutez un appareil pour commencer.</td></tr>'; return; }
  body.innerHTML=devices.map(d=>{ const t=deviceType(d.type); const cal=d.calibration||calibrationStatus(d); return '<tr><td><strong>'+esc(d.brand+' '+d.model)+'</strong><br><small>'+esc(d.serial||'Sans n° de série')+'</small></td><td>'+esc(t?.label||d.type)+'<br><small>'+esc(d.quantity||'')+' · '+esc(d.unit||'')+'</small></td><td>'+esc(d.precision??'—')+' '+esc(d.unit||'')+'</td><td><span class="tag '+calClass(cal)+'">'+esc(cal.label)+'</span><br><small>'+esc(d.calibrationDue||'Échéance non renseignée')+'</small></td><td><button class="btn small" data-del-device="'+esc(d.id)+'">Supprimer</button></td></tr>'; }).join('');
}
function fillDeviceSelect(){
  const sel=$('acqDevice'); if(!sel) return;
  if(!devices.length){ sel.innerHTML='<option value="">Aucun appareil — créez-en un d’abord</option>'; return; }
  sel.innerHTML=devices.map(d=>'<option value="'+esc(d.id)+'">'+esc(d.brand+' '+d.model+' ('+(deviceType(d.type)?.label||d.type)+')')+'</option>').join('');
  syncUnit();
}
function syncUnit(){ const dev=devices.find(d=>d.id===$('acqDevice')?.value); if(dev) $('acqUnit').value=dev.unit||''; }
function renderMeasurements(){
  const body=$('measureTableBody'); if(!body) return;
  if(!measurements.length){ body.innerHTML='<tr><td colspan="6">Aucune mesure. Ajoutez une mesure ou importez un CSV/JSON.</td></tr>'; return; }
  body.innerHTML=measurements.slice().reverse().map(m=>'<tr><td>'+esc((m.date||m.createdAt||'').slice(0,10))+'</td><td>'+esc(m.deviceName||m.deviceId||'—')+'</td><td>'+esc(m.type||'')+'</td><td>'+esc(m.value===null||m.value===undefined?'preuve visuelle':nf(m.value,2)+' '+esc(m.unit||''))+'</td><td><span class="tag '+(m.proof==='mesuré'?'ok':m.proof==='image'?'info':'warn')+'">'+esc(m.proof||'déclaré')+'</span></td><td><button class="btn small" data-del-measure="'+esc(m.id)+'">Supprimer</button></td></tr>').join('');
}

async function addDevice(){
  const msg=$('deviceMsg');
  try{
    const payload={type:$('devType').value,brand:$('devBrand').value,model:$('devModel').value,serial:$('devSerial').value,precision:$('devPrecision').value===''?undefined:Number($('devPrecision').value),calibrationDate:$('devCalDate').value||undefined,calibrationDue:$('devCalDue').value||undefined,state:$('devState').value};
    validateDeviceInput(payload);
    let dev;
    if(backendReady){ dev=(await api('/api/devices',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})).device; }
    else { const clean=validateDeviceInput(payload); dev={id:uid(),...clean,createdAt:new Date().toISOString()}; saveLocal(LS_DEV,[...devices,dev]); }
    devices.push(dev); renderDevices(); fillDeviceSelect(); changed(); $('deviceForm').reset(); $('devState').value='active'; msg.textContent='Appareil ajouté.';
  }catch(e){ msg.textContent='Erreur : '+e.message; }
}
async function deleteDevice(id){
  try{
    if(backendReady) await api('/api/devices/'+encodeURIComponent(id),{method:'DELETE'});
    devices=devices.filter(d=>d.id!==id); saveLocal(LS_DEV,devices);
    measurements=measurements.filter(m=>m.deviceId!==id); saveLocal(LS_MEAS,measurements);
    renderDevices(); renderMeasurements(); fillDeviceSelect(); changed(); $('deviceMsg').textContent='Appareil supprimé.';
  }catch(e){ $('deviceMsg').textContent='Erreur : '+e.message; }
}
async function addMeasurement(){
  const msg=$('measureMsg');
  try{
    const dev=devices.find(d=>d.id===$('acqDevice').value); if(!dev) throw new Error('Créez d’abord un appareil.');
    const raw=$('acqValue').value; const typeInfo=deviceType(dev.type);
    const payload={deviceId:dev.id,type:dev.type,value:raw===''||typeInfo.unit==='image'?null:Number(raw),unit:$('acqUnit').value||dev.unit,proof:$('acqProof').value,date:$('acqDate').value||new Date().toISOString(),agentId:$('acqAgent').value||'',imageName:$('acqImageName').value,zones:Number($('acqZones').value||0),note:$('acqNote').value,precision:dev.precision??null};
    if(payload.proof==='image' && dev.type!=='camera-thermique' && dev.type!=='endoscope' && dev.type!=='fumigene') throw new Error('La preuve visuelle est réservée aux appareils d’image.');
    validateMeasurementInput(payload,dev);
    let m;
    if(backendReady) m=(await api('/api/measurements',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})).measurement;
    else { const clean=validateMeasurementInput(payload,dev); m={id:uid(),deviceId:dev.id,deviceName:dev.brand+' '+dev.model,...clean,createdAt:new Date().toISOString()}; saveLocal(LS_MEAS,[...measurements,m]); }
    measurements.push(m); renderMeasurements(); changed(); $('measureForm').reset(); syncUnit(); $('acqDate').value=new Date().toISOString().slice(0,10); msg.textContent='Mesure ajoutée'+(m.proof==='mesuré'?' — preuve mesurée.':' — preuve '+m.proof+'.');
  }catch(e){ msg.textContent='Erreur : '+e.message; }
}
async function deleteMeasurement(id){
  try{ if(backendReady) await api('/api/measurements/'+encodeURIComponent(id),{method:'DELETE'}); measurements=measurements.filter(m=>m.id!==id); saveLocal(LS_MEAS,measurements); renderMeasurements(); changed(); }catch(e){ $('measureMsg').textContent='Erreur : '+e.message; }
}

async function importData(){
  const msg=$('importMsg'); const entity=$('importEntity').value; const content=$('importText').value.trim();
  if(!content){ msg.textContent='Collez un contenu CSV, JSON ou NDJSON.'; return; }
  try{
    if(backendReady){ const j=await api('/api/import',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({entity,format:'auto',content})}); msg.textContent='Import : '+j.accepted+' accepté(s), '+j.rejected+' rejeté(s).'+(j.errors?.length?' '+j.errors.slice(0,3).map(e=>'ligne '+e.line+': '+e.error).join(' | '):''); await loadData(); changed(); return; }
    if(!content.startsWith('[') && !content.startsWith('{')) throw new Error('Sans backend, importez un tableau JSON.');
    const rows=JSON.parse(content); const arr=Array.isArray(rows)?rows:[rows]; let ok=0;
    if(entity==='devices'){ const d=[...devices]; arr.forEach(r=>{ const clean=validateDeviceInput(r); d.push({id:uid(),...clean,createdAt:new Date().toISOString()}); ok++; }); devices=d; saveLocal(LS_DEV,devices); }
    else { const m=[...measurements]; arr.forEach(r=>{ const dev=devices.find(x=>x.id===r.deviceId); if(!dev) throw new Error('Appareil introuvable pour l’import.'); const clean=validateMeasurementInput(r,dev); m.push({id:uid(),deviceId:dev.id,deviceName:dev.brand+' '+dev.model,...clean,createdAt:new Date().toISOString()}); ok++; }); measurements=m; saveLocal(LS_MEAS,measurements); }
    msg.textContent='Import local : '+ok+' ligne(s) acceptée(s).'; await loadData(); changed();
  }catch(e){ msg.textContent='Erreur d’import : '+e.message; }
}

function renderPoints(){
  const body=$('pointsBody'); if(!body) return;
  body.innerHTML=points.length?points.map((p,i)=>'<tr><td>'+esc(p.name)+'</td><td>'+p.x+'</td><td>'+p.y+'</td><td>'+p.z+'</td><td><button class="btn small" data-del-point="'+i+'">Retirer</button></td></tr>').join(''):'<tr><td colspan="5">Aucun point. Ajoutez au moins 3 points pour une surface.</td></tr>';
  const svg=$('pointsSvg'); if(!svg) return;
  if(!points.length){ svg.innerHTML='<text x="240" y="150" text-anchor="middle" fill="#a7b6c7">Ajoutez des points topographiques</text>'; return; }
  const xs=points.map(p=>Number(p.x)), ys=points.map(p=>Number(p.y)); let minX=Math.min(...xs), maxX=Math.max(...xs), minY=Math.min(...ys), maxY=Math.max(...ys); if(maxX===minX){maxX+=1; minX-=1;} if(maxY===minY){maxY+=1; minY-=1;}
  const W=480,H=300,P=34; const sx=x=>P+(Number(x)-minX)/(maxX-minX)*(W-2*P); const sy=y=>H-P-(Number(y)-minY)/(maxY-minY)*(H-2*P);
  const poly=points.length>=3?'<polygon points="'+points.map(p=>sx(p.x)+','+sy(p.y)).join(' ')+'" fill="rgba(249,115,22,.14)" stroke="#fb923c" stroke-width="2"/>':'';
  const path='<polyline points="'+points.map(p=>sx(p.x)+','+sy(p.y)).join(' ')+'" fill="none" stroke="#7dd3fc" stroke-width="1.5" stroke-dasharray="5 4"/>';
  const dots=points.map((p,i)=>'<circle cx="'+sx(p.x)+'" cy="'+sy(p.y)+'" r="4" fill="#34d399"/><text x="'+(sx(p.x)+7)+'" y="'+(sy(p.y)-7)+'" fill="#edf2f7" font-size="11">'+esc(p.name)+' ('+p.x+'; '+p.y+'; '+p.z+')</text>').join('');
  svg.innerHTML=poly+path+dots;
}
function computeAndShow(){
  const metrics=computeMetrics(points,{height:Number($('metreHeight').value||2.5),uncertainty:Number($('metreUncertainty').value||0.01)});
  const sys=$('coordSystem').value;
  $('metricsBox').innerHTML='<strong>'+metrics.count+' point(s)</strong> · périmètre 2D <strong>'+nf(metrics.perimeter2D,2)+' m</strong> · périmètre 3D <strong>'+nf(metrics.perimeter3D,2)+' m</strong> · surface <strong>'+nf(metrics.surface,2)+' m²</strong> · volume <strong>'+nf(metrics.volume,2)+' m³</strong> · dénivelé <strong>'+nf(metrics.elevationGain,2)+' m</strong>.<br><small>Système : '+esc(sys)+' · incertitude saisie ±'+nf($('metreUncertainty').value,3)+' m ; surface ±'+nf(metrics.uncertainty.surface,2)+' m² ; volume ±'+nf(metrics.uncertainty.volume,2)+' m³. Calcul indicatif.</small>';
}
function addPoint(){
  const x=Number($('pointX').value), y=Number($('pointY').value), z=Number($('pointZ').value||0);
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)){ $('metreMsg').textContent='Coordonnées invalides.'; return; }
  points.push({name:$('pointName').value.trim()||('P'+(points.length+1)),x,y,z}); saveLocal(LS_PTS,points); renderPoints(); computeAndShow(); $('pointName').value=''; $('pointX').value=''; $('pointY').value=''; $('pointZ').value='';
}

function bind(){
  fillTypes(); $('devType').addEventListener('change',()=>{ const t=deviceType($('devType').value); if(t) $('deviceMsg').textContent='Grandeur : '+t.quantity+' ('+t.unit+')'; });
  $('deviceForm').addEventListener('submit',e=>{e.preventDefault();addDevice();}); $('measureForm').addEventListener('submit',e=>{e.preventDefault();addMeasurement();});
  $('acqDevice').addEventListener('change',syncUnit); $('importBtn').addEventListener('click',importData);
  $('addPointBtn').addEventListener('click',addPoint); $('calcMetricsBtn').addEventListener('click',computeAndShow);
  $('deviceTableBody').addEventListener('click',e=>{ const id=e.target?.dataset?.delDevice; if(id&&confirm('Supprimer cet appareil ?')) deleteDevice(id); });
  $('measureTableBody').addEventListener('click',e=>{ const id=e.target?.dataset?.delMeasure; if(id) deleteMeasurement(id); });
  $('pointsBody').addEventListener('click',e=>{ const i=e.target?.dataset?.delPoint; if(i!==undefined){ points.splice(Number(i),1); saveLocal(LS_PTS,points); renderPoints(); computeAndShow(); } });
}
function init(){
  if(!$('panelDevices')) return; initTabs(); bind(); $('acqDate').value=new Date().toISOString().slice(0,10); loadData();
}
init();
