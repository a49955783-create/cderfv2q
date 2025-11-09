
let leaders = [], officers = [], managers = [], ncos = [], units = [];
let startTime = '', endTime = '';

function showToast(msg, type='info', duration=2500){
  const wrap = document.getElementById('toastWrap');
  const el = document.createElement('div'); el.className = 'toast ' + type; el.innerText = msg;
  wrap.appendChild(el); requestAnimationFrame(()=> el.classList.add('show'));
  setTimeout(()=> { el.classList.remove('show'); setTimeout(()=> el.remove(), 200); }, duration);
}
function safe(id){ return document.getElementById(id); }

document.addEventListener('DOMContentLoaded', ()=>{
  safe('addLeaderBtn').addEventListener('click', ()=>{ const v=safe('leaderInput').value.trim(); if(!v) return; leaders.push(v); safe('leaderInput').value=''; renderAll(); showToast('أضيفت قيادة','success'); });
  safe('addOfficerBtn').addEventListener('click', ()=>{ const v=safe('officerInput').value.trim(); if(!v) return; officers.push(v); safe('officerInput').value=''; renderAll(); showToast('أضيف ضابط','success'); });
  safe('addManagerBtn').addEventListener('click', ()=>{ const n=safe('managerName').value.trim(); const c=safe('managerCode').value.trim(); if(!n && !c) return; managers.push({name:n,code:c}); safe('managerName').value=''; safe('managerCode').value=''; renderAll(); showToast('أضيف مسؤول الفترة','success'); });
  safe('addNcoBtn').addEventListener('click', ()=>{ const n=safe('ncoName').value.trim(); const c=safe('ncoCode').value.trim(); if(!n && !c) return; ncos.push({name:n,code:c}); safe('ncoName').value=''; safe('ncoCode').value=''; renderAll(); showToast('أضيف ضابط صف','success'); });

  safe('addUnitRow').addEventListener('click', ()=> addUnitRow());
  safe('clearUnits').addEventListener('click', ()=> { if(confirm('مسح كل الوحدات؟')){ units=[]; renderUnits(); updateResult(); showToast('تم المسح','success'); } });
  safe('setStartBtn').addEventListener('click', setStartTime);
  safe('setEndBtn').addEventListener('click', setEndTime);
  safe('copyBtn').addEventListener('click', ()=> copyResult());

  safe('uploadBtn').addEventListener('click', ()=> safe('fileInput').click());
  safe('fileInput').addEventListener('change', e=> { if(e.target.files && e.target.files[0]) handleFile(e.target.files[0]); e.target.value=''; });

  document.addEventListener('paste', async (e)=>{ if(e.clipboardData){ const items = e.clipboardData.items; for(const it of items){ if(it.type.indexOf('image')!==-1){ const blob = it.getAsFile(); if(blob) await handleFile(blob); } } } });

  ['opsName','opsCode','opsDeputy','opsDeputyCode'].forEach(id=>{ const el=safe(id); if(el) el.addEventListener('input', updateResult); });

  safe('modalClose').addEventListener('click', closeModal);
  safe('modalCancel').addEventListener('click', closeModal);
  safe('modalSave').addEventListener('click', saveModal);
  safe('addModalPartner').addEventListener('click', addModalPartner);

  addUnitRow(); renderAll();
});

function renderPillsCodes(id, arr){
  const wrap = safe(id); wrap.innerHTML='';
  arr.forEach((v,i)=>{
    const d = document.createElement('div'); d.className='pill'; d.textContent = typeof v === 'string' ? v : (v.name? `${v.name} | ${v.code}` : v.code || '');
    const b = document.createElement('button'); b.textContent='حذف'; b.onclick = ()=> { arr.splice(i,1); renderAll(); showToast('تم الحذف','success'); };
    d.appendChild(b); wrap.appendChild(d);
  });
}

function addUnitRow(u){ const unit = u || { code:'', status:'في الخدمة', loc:'لا شي', type:'لا شي', partners:[], speedOpt:'' }; units.push(unit); renderUnits(); updateResult(); }
function renderUnits(){ const wrap = safe('unitsList'); wrap.innerHTML=''; units.forEach((u,i)=>{ const row=document.createElement('div'); row.className='unit-row'; row.dataset.index=i; const codeIn=document.createElement('input'); codeIn.className='navy'; codeIn.placeholder='الكود'; codeIn.value = u.code||''; codeIn.addEventListener('input', e=>{ units[i].code=e.target.value; updateResult(); }); const selS=document.createElement('select'); selS.className='navy'; ['في الخدمة','مشغول','مشغول - اختبار','مشغول - تدريب','مشغول حالة موجه 10'].forEach(opt=>{ const o=document.createElement('option'); o.value=o.textContent=opt; if(u.status===opt) o.selected=true; selS.appendChild(o); }); selS.addEventListener('change', e=>{ units[i].status=e.target.value; updateResult(); }); const selL=document.createElement('select'); selL.className='navy'; ['لا شي','الشمال','الوسط','الشرق','الجنوب','ساندي','بوليتو'].forEach(opt=>{ const o=document.createElement('option'); o.value=o.textContent=opt; if(u.loc===opt) o.selected=true; selL.appendChild(o); }); selL.addEventListener('change', e=>{ units[i].loc=e.target.value; updateResult(); }); const selT=document.createElement('select'); selT.className='navy'; ['لا شي','سبيد يونت','دباب','الهلي'].forEach(opt=>{ const o=document.createElement('option'); o.value=o.textContent=opt; if(u.type===opt) o.selected=true; selT.appendChild(o); }); selT.addEventListener('change', e=>{ units[i].type=e.target.value; renderUnits(); updateResult(); }); const pdiv=document.createElement('div'); pdiv.className='col'; pdiv.textContent = u.partners && u.partners.length ? u.partners.join(' + ') : '-'; const act=document.createElement('div'); act.className='actions'; const edit=document.createElement('button'); edit.className='muted'; edit.textContent='تعديل'; edit.addEventListener('click', ()=> openModal(i)); const addP=document.createElement('button'); addP.className='primary'; addP.textContent='أضف شريك'; addP.addEventListener('click', ()=>{ const p = prompt('أدخل كود الشريك'); if(p){ units[i].partners.push(p); renderUnits(); updateResult(); showToast('أضيف شريك','success'); } }); const del=document.createElement('button'); del.className='muted'; del.textContent='حذف'; del.addEventListener('click', ()=>{ if(confirm('هل تريد حذف هذه الوحدة؟')){ units.splice(i,1); renderUnits(); updateResult(); showToast('تم الحذف','success'); } }); act.appendChild(edit); act.appendChild(addP); act.appendChild(del); const cols=document.createElement('div'); cols.style.display='flex'; cols.style.gap='8px'; cols.style.flex='1'; cols.appendChild(codeIn); cols.appendChild(selS); cols.appendChild(selL); cols.appendChild(selT); row.appendChild(cols); row.appendChild(pdiv); row.appendChild(act); wrap.appendChild(row); }); }

function openModal(i){ modalIndex = i; const u=units[i]; safe('modalCode').value=u.code||''; safe('modalStatus').value=u.status||'في الخدمة'; safe('modalLocation').value=u.loc||'لا شي'; safe('modalType').value=u.type||'لا شي'; safe('modalSpeed').value=u.speedOpt||''; const wrap=safe('modalPartnersList'); wrap.innerHTML=''; (u.partners||[]).forEach((p,idx)=>{ const d=document.createElement('div'); d.textContent=p; const b=document.createElement('button'); b.textContent='حذف'; b.onclick=()=>{ units[modalIndex].partners.splice(idx,1); openModal(modalIndex); }; d.appendChild(b); wrap.appendChild(d); }); safe('modalPartnersWrap').style.display=(u.partners&&u.partners.length)?'block':'none'; safe('modalSpeedWrap').style.display=(u.type==='سبيد يونت')?'block':'none'; safe('modal').setAttribute('aria-hidden','false'); }
defn_modal = True
