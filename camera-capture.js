// ThermoScanAI PRO BIM — capture photo par la caméra de l'appareil comme preuve visuelle.
// Photo en lumière visible uniquement : aucune mesure de température, aucun rendu thermique simulé.
const $ = id => document.getElementById(id);
function initCameraCapture(){
  const inp = $('acqImageName'); if(!inp || inp.dataset.camReady) return; inp.dataset.camReady='1';

  const box = document.createElement('div');
  box.style.cssText = 'display:flex;gap:6px;margin-top:6px;flex-wrap:wrap';
  const b1 = document.createElement('button'); b1.type='button'; b1.className='btn small'; b1.textContent='📷 Prendre une photo';
  const b2 = document.createElement('button'); b2.type='button'; b2.className='btn small'; b2.textContent='🖼️ Photo existante';
  const f = document.createElement('input'); f.type='file'; f.accept='image/*'; f.style.display='none';
  box.appendChild(b1); box.appendChild(b2); box.appendChild(f); inp.parentElement.appendChild(box);

  const prev = document.createElement('img'); prev.alt='Aperçu de la photo'; prev.style.cssText='display:none;max-width:100%;max-height:180px;border-radius:10px;margin-top:8px;border:1px solid #2a3b4f';
  const info = document.createElement('div'); info.style.cssText='font-size:11px;line-height:1.45;color:#a7b6c7;margin-top:4px';
  inp.parentElement.appendChild(prev); inp.parentElement.appendChild(info);

  // Fenêtre de capture
  const modal = document.createElement('div');
  modal.id='camcap-modal';
  modal.style.cssText='display:none;position:fixed;inset:0;z-index:12000;background:rgba(3,8,14,.88);align-items:center;justify-content:center;padding:14px';
  modal.innerHTML = '<div style="background:#18283a;border:1px solid #2a3b4f;border-radius:16px;max-width:520px;width:100%;padding:14px;color:#edf2f7">'+
    '<div style="font-weight:800;margin-bottom:8px">Photo du bâti — caméra de l’appareil</div>'+
    '<div style="position:relative;background:#0f1a26;border-radius:12px;overflow:hidden"><video id="camcap-video" autoplay playsinline muted style="width:100%;display:block"></video><canvas id="camcap-canvas" style="display:none"></canvas></div>'+
    '<div style="font-size:11px;color:#a7b6c7;margin:8px 0 10px;line-height:1.45">Photo ordinaire en lumière visible : elle sert de preuve visuelle et ne mesure aucune température. Aucune image n’est envoyée sur un serveur.</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="camcap-shot" class="btn primary small">📸 Capturer</button><button type="button" id="camcap-close" class="btn small">Fermer</button></div>'+
    '<div id="camcap-msg" style="font-size:12px;color:#fbbf24;margin-top:8px"></div></div>';
  document.body.appendChild(modal);

  let stream = null;
  function stop(){ if(stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; } const v=$('camcap-video'); if(v) v.srcObject=null; modal.style.display='none'; }

  function stamp(d){ const p=n=>String(n).padStart(2,'0'); return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds()); }

  function setPhoto(name, dataUrl, how, when){
    inp.value = name;
    inp.dispatchEvent(new Event('input',{bubbles:true}));
    prev.src = dataUrl; prev.style.display='block';
    info.textContent = 'Preuve visuelle : '+how+' le '+when+'. Photo ordinaire (lumière visible) : elle ne mesure aucune température. L’image reste dans cet onglet, sans envoi sur un serveur.';
  }

  b1.addEventListener('click', async ()=>{
    const msg=$('camcap-msg'); msg.textContent='';
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ alert('Caméra non disponible dans ce navigateur.'); return; }
    modal.style.display='flex';
    try{
      stream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:'environment', width:{ideal:1920} }, audio:false });
      $('camcap-video').srcObject = stream;
    }catch(e){ msg.textContent='Caméra refusée ou indisponible : '+e.message; }
  });

  $('camcap-shot').addEventListener('click', ()=>{
    const v=$('camcap-video'), c=$('camcap-canvas'), msg=$('camcap-msg');
    if(!stream || !v.videoWidth){ msg.textContent='La caméra n’est pas encore prête.'; return; }
    c.width=v.videoWidth; c.height=v.videoHeight; c.getContext('2d').drawImage(v,0,0);
    let url=''; try{ url=c.toDataURL('image/jpeg',0.82); }catch(e){}
    const now=new Date(); setPhoto('photo-camera-'+stamp(now)+'.jpg', url, 'photo prise par la caméra', now.toLocaleString('fr-FR')); stop();
  });

  $('camcap-close').addEventListener('click', stop);
  modal.addEventListener('click', e=>{ if(e.target===modal) stop(); });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape' && modal.style.display==='flex') stop(); });

  b2.addEventListener('click', ()=>f.click());
  f.addEventListener('change', ()=>{
    const file=f.files && f.files[0]; if(!file) return;
    const r=new FileReader();
    r.onload=()=>{ setPhoto(file.name, String(r.result), 'photo importée depuis l’appareil', new Date(file.lastModified||Date.now()).toLocaleString('fr-FR')); };
    r.readAsDataURL(file);
  });

  const form=$('measureForm');
  if(form) form.addEventListener('reset',()=>{ setTimeout(()=>{ prev.style.display='none'; prev.removeAttribute('src'); info.textContent=''; f.value=''; },0); });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', initCameraCapture); else initCameraCapture();
