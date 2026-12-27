/* ThermoScanAI PRO BIM — appareils, mesures, calibration et métré.
   Module pur, utilisable dans le navigateur et par le backend Node. */

export const DEVICE_TYPES = [
  { id:"camera-thermique", label:"Caméra thermique infrarouge", family:"Mesure thermique", quantity:"température", unit:"°C", min:-40, max:2000, agentIds:["murs","toiture","menuiseries","plancher","ponts","risques"] },
  { id:"thermometre-ir", label:"Thermomètre infrarouge", family:"Mesure thermique", quantity:"température", unit:"°C", min:-50, max:1500, agentIds:["murs","toiture","menuiseries","plancher"] },
  { id:"fluxmetre", label:"Fluxmètre thermique", family:"Mesure thermique", quantity:"flux thermique", unit:"W/m²", min:-500, max:1000, agentIds:["murs","toiture","menuiseries","plancher","ponts"] },
  { id:"hygrometre", label:"Thermo-hygromètre", family:"Ventilation & air intérieur", quantity:"humidité relative", unit:"%HR", min:0, max:100, agentIds:["murs","ventilation","etancheite","risques"] },
  { id:"endoscope", label:"Endoscope d’inspection", family:"Mesure thermique", quantity:"preuve visuelle", unit:"image", min:null, max:null, agentIds:["murs","toiture","menuiseries","plancher","ponts","risques"] },
  { id:"anemometre", label:"Anémomètre", family:"Ventilation & air intérieur", quantity:"vitesse d’air", unit:"m/s", min:0, max:50, agentIds:["ventilation","etancheite"] },
  { id:"manometre", label:"Manomètre différentiel", family:"Ventilation & air intérieur", quantity:"pression", unit:"Pa", min:0, max:10000, agentIds:["ventilation","etancheite"] },
  { id:"porte-soufflante", label:"Porte soufflante (blower door)", family:"Ventilation & air intérieur", quantity:"débit de fuite", unit:"m³/h", min:0, max:20000, agentIds:["etancheite","ventilation"] },
  { id:"fumigene", label:"Générateur de fumigène", family:"Ventilation & air intérieur", quantity:"preuve visuelle", unit:"image", min:null, max:null, agentIds:["etancheite","ventilation","risques"] },
  { id:"telemetre-laser", label:"Télémètre laser", family:"Structure & BTP", quantity:"distance", unit:"m", min:0.01, max:500, agentIds:["geometre","murs","toiture","menuiseries","plancher"] },
  { id:"niveau-laser", label:"Niveau laser", family:"Structure & BTP", quantity:"dénivelé", unit:"mm/m", min:-500, max:500, agentIds:["geometre","plancher"] },
  { id:"station-totale", label:"Station totale", family:"Structure & BTP", quantity:"coordonnée / angle", unit:"m", min:-100000, max:100000, agentIds:["geometre"] },
  { id:"scanner-3d", label:"Scanner 3D laser", family:"Structure & BTP", quantity:"coordonnée / volume", unit:"m", min:-100000, max:100000, agentIds:["geometre","murs","toiture","plancher"] },
  { id:"drone", label:"Drone photogrammétrique", family:"Structure & BTP", quantity:"surface / toiture", unit:"m²", min:0, max:1000000, agentIds:["geometre","toiture","enr"] },
  { id:"luxmetre", label:"Luxmètre", family:"Électricité & pilotage", quantity:"éclairement", unit:"lx", min:0, max:200000, agentIds:["eclairage"] },
  { id:"pince-amperemetrique", label:"Pince ampèremétrique", family:"Électricité & pilotage", quantity:"intensité", unit:"A", min:0, max:2000, agentIds:["chauffage","ecs","enr"] },
  { id:"megohmmètre", label:"Mégohmmètre", family:"Électricité & pilotage", quantity:"résistance d’isolement", unit:"MΩ", min:0, max:100000, agentIds:["enr","risques"] },
  { id:"analyseur-combustion", label:"Analyseur de combustion", family:"Chauffage/ECS/froid", quantity:"CO₂ ou rendement", unit:"%", min:0, max:100, agentIds:["chauffage","ecs","carbone"] },
  { id:"debitmetre", label:"Débitmètre", family:"Chauffage/ECS/froid", quantity:"débit", unit:"m³/h", min:0, max:10000, agentIds:["chauffage","ecs","ventilation"] },
  { id:"pyranometre", label:"Pyranomètre", family:"Énergies renouvelables", quantity:"irradiance", unit:"W/m²", min:0, max:2000, agentIds:["enr"] },
  { id:"inclinometre", label:"Inclinomètre", family:"Énergies renouvelables", quantity:"inclinaison", unit:"°", min:-90, max:90, agentIds:["enr","toiture"] },
  { id:"analyseur-pv", label:"Analyseur de courbe I-V PV", family:"Énergies renouvelables", quantity:"performance PV", unit:"%", min:0, max:130, agentIds:["enr"] },
  { id:"fissurometre", label:"Fissuromètre", family:"Structure & BTP", quantity:"ouverture de fissure", unit:"mm", min:0, max:500, agentIds:["murs","risques","ponts"] },
  { id:"ferroscanner", label:"Ferroscanner / détecteur d’armatures", family:"Structure & BTP", quantity:"enrobage", unit:"mm", min:0, max:500, agentIds:["risques","murs"] },
  { id:"ultrasons", label:"Appareil à ultrasons béton", family:"Structure & BTP", quantity:"vitesse ultrason", unit:"m/s", min:0, max:10000, agentIds:["risques","murs"] }
];

export const AGENT_MEASUREMENT_MAP = {
  geometre:["telemetre-laser","niveau-laser","station-totale","scanner-3d","drone"],
  murs:["camera-thermique","thermometre-ir","fluxmetre","hygrometre","endoscope","telemetre-laser","fissurometre","ferroscanner","ultrasons"],
  toiture:["camera-thermique","thermometre-ir","fluxmetre","endoscope","telemetre-laser","drone","inclinometre"],
  menuiseries:["camera-thermique","thermometre-ir","fluxmetre","endoscope","telemetre-laser"],
  plancher:["camera-thermique","thermometre-ir","fluxmetre","endoscope","telemetre-laser","niveau-laser","scanner-3d"],
  ponts:["camera-thermique","thermometre-ir","fluxmetre","endoscope","fissurometre"],
  etancheite:["porte-soufflante","fumigene","anemometre","manometre","hygrometre"],
  ventilation:["anemometre","manometre","porte-soufflante","fumigene","hygrometre","debitmetre"],
  chauffage:["debitmetre","pince-amperemetrique","analyseur-combustion"],
  ecs:["debitmetre","pince-amperemetrique","analyseur-combustion"],
  eclairage:["luxmetre"],
  enr:["pyranometre","inclinometre","analyseur-pv","drone","pince-amperemetrique","megohmmètre"],
  risques:["camera-thermique","endoscope","hygrometre","fissurometre","ferroscanner","ultrasons","megohmmètre"],
  carbone:["analyseur-combustion"]
};

export const PROOF_LABELS = { "mesuré":"Mesuré", "déclaré":"Déclaré", "image":"Preuve visuelle", "manquant":"Manquant" };
const DATE_RE = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2})?Z?)?$/;

export function deviceType(id){ return DEVICE_TYPES.find(x=>x.id===id) || null; }
export function agentAllowsType(agentId,typeId){ const a=AGENT_MEASUREMENT_MAP[agentId]; return a ? a.includes(typeId) : false; }
function parseDate(v){ if(!v) return null; if(!DATE_RE.test(String(v))) return null; const d=new Date(v); return Number.isNaN(d.getTime())?null:d; }
function cleanString(v, max=160){ return String(v ?? "").trim().slice(0,max); }

export function validateDeviceInput(input, { partial=false } = {}) {
  if(!input || typeof input !== "object") throw new Error("Objet appareil attendu.");
  const out = {};
  if(!partial || input.type !== undefined){
    const type = deviceType(input.type);
    if(!type) throw new Error("Type d’appareil inconnu.");
    out.type = type.id; out.quantity = cleanString(input.quantity || type.quantity,80); out.unit = cleanString(input.unit || type.unit,20);
  }
  if(!partial || input.brand !== undefined){ const brand=cleanString(input.brand,80); if(!brand) throw new Error("La marque est requise."); out.brand=brand; }
  if(!partial || input.model !== undefined){ const model=cleanString(input.model,120); if(!model) throw new Error("Le modèle est requis."); out.model=model; }
  if(input.serial !== undefined) out.serial = cleanString(input.serial,120);
  if(input.precision !== undefined){ const p=Number(input.precision); if(!Number.isFinite(p) || p<0) throw new Error("Précision invalide : nombre positif attendu."); out.precision=p; }
  if(input.calibrationDate !== undefined){
    if(!input.calibrationDate) out.calibrationDate=null;
    else { const d=parseDate(input.calibrationDate); if(!d) throw new Error("Date de calibration invalide (AAAA-MM-JJ attendu)."); out.calibrationDate=d.toISOString().slice(0,10); }
  }
  if(input.calibrationDue !== undefined){
    if(!input.calibrationDue) out.calibrationDue=null;
    else { const d=parseDate(input.calibrationDue); if(!d) throw new Error("Échéance de calibration invalide (AAAA-MM-JJ attendu)."); out.calibrationDue=d.toISOString().slice(0,10); }
  }
  if(input.state !== undefined){ const st=cleanString(input.state,24) || "active"; if(!["active","retired"].includes(st)) throw new Error("État d’appareil invalide (active ou retired attendu)."); out.state=st; }
  if(input.calibrationDate && input.calibrationDue && out.calibrationDue < out.calibrationDate) throw new Error("L’échéance de calibration doit être postérieure à la date de calibration.");
  return out;
}

export function calibrationStatus(device, now=new Date()){
  if(!device || !device.calibrationDue) return {state:"non_renseignee",label:"Calibration non renseignée",days:null};
  const due=new Date(device.calibrationDue+"T00:00:00Z");
  const today=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()));
  const days=Math.round((due-today)/86400000);
  if(days<0) return {state:"expiree",label:"Calibration expirée",days};
  if(days<=30) return {state:"bientot",label:"Calibration à renouveler",days};
  return {state:"valide",label:"Calibration valide",days};
}

export function validateMeasurementInput(input, device=null){
  if(!input || typeof input !== "object") throw new Error("Objet mesure attendu.");
  const typeId=input.type || device?.type;
  const type=deviceType(typeId);
  if(!type) throw new Error("Type d’appareil inconnu pour la mesure.");
  const proof=cleanString(input.proof||"mesuré",24);
  if(!Object.prototype.hasOwnProperty.call(PROOF_LABELS,proof)) throw new Error("Preuve invalide : mesuré, déclaré, image ou manquant attendu.");
  const isVisual = type.unit==="image" || proof==="image";
  let value=null;
  if(!isVisual){
    if(input.value===null || input.value===undefined || input.value==="") throw new Error("Valeur numérique requise pour cette mesure.");
    value=Number(input.value);
    if(!Number.isFinite(value)) throw new Error("Valeur numérique invalide.");
    if(type.min!==null && value<type.min) throw new Error("Valeur inférieure à la plage de l’appareil.");
    if(type.max!==null && value>type.max) throw new Error("Valeur supérieure à la plage de l’appareil.");
  }
  const date=parseDate(input.date||new Date().toISOString());
  if(!date) throw new Error("Date de mesure invalide.");
  const agentId=cleanString(input.agentId||"",40);
  if(agentId && !Array.isArray(AGENT_MEASUREMENT_MAP[agentId])) throw new Error("Agent cible inconnu.");
  const zones=input.zones===undefined?0:Number(input.zones);
  if(!Number.isFinite(zones) || zones<0 || zones>100) throw new Error("Nombre de zones d’intérêt invalide (0 à 100).");
  return { type:type.id, value, unit:cleanString(input.unit||type.unit,20), precision:input.precision===undefined?null:Number(input.precision), proof, date:date.toISOString(), imageName:cleanString(input.imageName||"",160), zones, agentId, note:cleanString(input.note||"",300) };
}

export function attachMeasurementEvidence(results, measurements=[]){
  const ms=Array.isArray(measurements)?measurements:[];
  const byAgent={};
  results.forEach(r=>{ byAgent[r.id]=[]; });
  for(const m of ms){
    const type=m.type; const targetAgents=Object.keys(AGENT_MEASUREMENT_MAP).filter(a=>AGENT_MEASUREMENT_MAP[a].includes(type));
    for(const a of targetAgents){
      if(!byAgent[a]) byAgent[a]=[];
      byAgent[a].push({ id:m.id||null, deviceId:m.deviceId||null, deviceName:m.deviceName||"Appareil non nommé", type, value:m.value, unit:m.unit, date:m.date||null, proof:m.proof||"déclaré", precision:m.precision??null });
    }
  }
  for(const r of results){
    const used=byAgent[r.id]||[];
    r.usedMeasurements=used;
    r.evidence = used.some(m=>m.proof==="mesuré") ? "mesuré" : used.some(m=>m.proof==="image") ? "image" : used.length ? "déclaré" : "manquant";
    const mapped=AGENT_MEASUREMENT_MAP[r.id];
    if(mapped && mapped.length && r.status==="ok" && r.evidence!=="mesuré"){
      r.status="warn";
      r.detail += " À vérifier : aucune mesure étiquetée « mesuré » pour cet agent ; les hypothèses restent déclaratives ou manquantes.";
    }
  }
  return results;
}

export function distance2D(a,b){ return Math.hypot(Number(b.x)-Number(a.x), Number(b.y)-Number(a.y)); }
export function distance3D(a,b){ return Math.hypot(Number(b.x)-Number(a.x), Number(b.y)-Number(a.y), Number(b.z)-Number(a.z)); }
export function computeMetrics(points, { height=2.5, uncertainty=0.01 }={}){
  const pts=(points||[]).map((p,i)=>({name:cleanString(p.name||("P"+(i+1)),40), x:Number(p.x), y:Number(p.y), z:Number(p.z||0)})).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z));
  if(pts.length===0) return { count:0, perimeter2D:0, perimeter3D:0, surface:0, volume:0, minX:null, maxX:null, minY:null, maxY:null, elevationGain:0, uncertainty:{distance2D:0,surface:0,volume:0} };
  let perimeter2D=0, perimeter3D=0;
  if(pts.length>1){
    for(let i=0;i<pts.length;i++){ const a=pts[i], b=pts[(i+1)%pts.length]; perimeter2D+=distance2D(a,b); perimeter3D+=distance3D(a,b); }
  }
  let area=0;
  if(pts.length>=3){
    for(let i=0;i<pts.length;i++){ const a=pts[i], b=pts[(i+1)%pts.length]; area += a.x*b.y - b.x*a.y; }
    area=Math.abs(area)/2;
  }
  const xs=pts.map(p=>p.x), ys=pts.map(p=>p.y), zs=pts.map(p=>p.z);
  const volume=area*Number(height||0);
  const u=Math.max(0,Number(uncertainty)||0);
  return { count:pts.length, perimeter2D, perimeter3D, surface:area, volume, minX:Math.min(...xs), maxX:Math.max(...xs), minY:Math.min(...ys), maxY:Math.max(...ys), elevationGain:Math.max(...zs)-Math.min(...zs), uncertainty:{ distance2D:u, surface:u*Math.max(perimeter2D,1), volume:u*Math.max(perimeter2D*Math.max(height,1),1) } };
}

export function parsePointsInput(text){
  const errors=[]; const points=[]; const raw=String(text||"").trim();
  if(!raw) return {points,errors:["Aucun point fourni."]};
  let rows;
  if(raw.startsWith("[") || raw.startsWith("{")){
    try{ const j=JSON.parse(raw); rows=Array.isArray(j)?j:(j.points||[]); }catch{ return {points,errors:["JSON de points invalide."]}; }
  } else {
    const lines=raw.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
    rows=lines.map((line,idx)=>{
      const cols=line.split(/[;,\t]/).map(x=>x.trim());
      if(idx===0 && cols.some(c=>/^(name|nom|point|x)$/i.test(c))) return null;
      if(cols.length>=4) return {name:cols[0],x:cols[1],y:cols[2],z:cols[3]};
      if(cols.length===3) return {name:"P"+(points.length+1),x:cols[0],y:cols[1],z:cols[2]};
      errors.push("Ligne "+(idx+1)+" : 3 ou 4 colonnes attendues."); return null;
    }).filter(Boolean);
  }
  rows.forEach((row,idx)=>{ const p={name:row.name||row.nom||("P"+(idx+1)),x:Number(row.x),y:Number(row.y),z:Number(row.z??0)}; if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(p.z)) errors.push("Point "+(idx+1)+" : coordonnées non numériques."); else points.push(p); });
  return {points,errors};
}
