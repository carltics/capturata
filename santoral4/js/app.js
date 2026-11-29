'use strict';
const $=id=>document.getElementById(id), STORAGE='capturata-santoral-settings';let selected=new Date(),data={},installPrompt=null,reminderTimer=null,loadedDate=null;
const saved=readSettings();$('person').value=saved.person||'';$('time').value=saved.time||'09:00';$('enabled').checked=!!saved.enabled;if(localStorage.getItem('sd-theme')==='dark')document.body.classList.add('dark');
function readSettings(){try{return JSON.parse(localStorage.getItem(STORAGE)||'{}')}catch{return {}}}
function saveSettings(obj){localStorage.setItem(STORAGE,JSON.stringify({...readSettings(),...obj,initialized:true}))}
function dateISO(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function md(d){return `${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function isToday(d){const n=new Date();return dateISO(d)===dateISO(n)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(d){$('dayLabel').textContent=new Intl.DateTimeFormat('es-ES',{weekday:'long'}).format(d).toUpperCase();$('day').textContent=d.getDate();$('monthyear').textContent=new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric'}).format(d);$('todayBadge').hidden=!isToday(d);$('picker').value=dateISO(d);
const entry=data[dateISO(d)]||{};
const lit=entry.liturgy;
$('liturgy').innerHTML=lit?`<div class="name-chip"><strong>${esc(lit.name||'Celebración')}</strong>${lit.rankLabel?`<div class="small-note">${esc(lit.rankLabel)}</div>`:''}${lit.seasonLabel?`<div class="small-note">${esc(lit.seasonLabel)}</div>`:''}${lit.summary?`<p class="small-note">${esc(lit.summary)}</p>`:''}</div>`:'<div class="alert alert-info">No hay información litúrgica disponible.</div>';
const names=entry.saints||[];$('names').innerHTML=names.length?names.map(n=>`<div class="name-chip">${esc(n)}</div>`).join(''):'<div class="alert alert-info">No se han encontrado santos para esta fecha. Se han consultado las fuentes disponibles.</div>';
const src=(entry.sources||[]).join(' · ');$('source').innerHTML=`Fuentes consultadas: ${src||'ninguna'}${entry.errors?.length?`<div class="small-note">${esc(entry.errors.join(' · '))}</div>`:''}`;
}
function shift(n){selected=new Date(selected);selected.setDate(selected.getDate()+n);render(selected);loadCalendar(dateISO(selected))}
$('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);$('today').onclick=()=>{selected=new Date();render(selected);loadCalendar(dateISO(selected))};$('picker').onchange=e=>{if(e.target.value){const [y,m,d]=e.target.value.split('-').map(Number);selected=new Date(y,m-1,d,12);render(selected);loadCalendar(dateISO(selected))}};
$('calendarToggle').onclick=()=>{$('calendar').hidden=!$('calendar').hidden;$('toggleSymbol').textContent=$('calendar').hidden?'＋':'−'};
$('theme').onclick=()=>{document.body.classList.toggle('dark');localStorage.setItem('sd-theme',document.body.classList.contains('dark')?'dark':'light')};
async function loadCalendar(date=dateISO(selected)){
 loadedDate=date;
 const cached=localStorage.getItem('santoral-cache-date-'+date);
 if(cached){try{data[date]=JSON.parse(cached);render(selected)}catch{}}
 $('status').textContent='Consultando varias fuentes…';
 try{
  const r=await fetch(`api/santoral.php?date=${encodeURIComponent(date)}`,{cache:'no-store'});
  if(!r.ok)throw Error('HTTP '+r.status);
  const entry=await r.json();
  if(!entry||(!entry.liturgy&&!entry.saints?.length))throw Error('Respuesta vacía de las fuentes');
  data[date]=entry;localStorage.setItem('santoral-cache-date-'+date,JSON.stringify(entry));
  $('status').textContent=entry.errors?.length?'Datos parciales · '+(entry.sources||[]).join(', '):'Fuentes actualizadas · '+(entry.sources||[]).join(', ');
  render(selected);
 }catch(e){console.warn('Fuentes santoral',e);if(!data[date]){data[date]=JSON.parse(cached||'{}')} $('status').textContent=data[date]?.sources?.length?'Sin conexión · datos guardados':'No se pudo consultar ninguna fuente';render(selected)}
}
function shareText(d){const names=data[dateISO(d)]?.saints||[];const date=`${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}`;return `Hoy es "${date}"\nFeliz santo a: "${names.length?names.join(', '):'—'}"\nDescárgate la app desde el siguiente enlace ${location.href} by carltics`}
$('share').onclick=async()=>{const text=shareText(selected);try{if(navigator.share)await navigator.share({title:'Santoral del día',text});else if(navigator.clipboard){await navigator.clipboard.writeText(text);alert('Texto copiado para compartir.')}else prompt('Copia este texto:',text)}catch(e){if(e.name!=='AbortError')console.warn(e)}};
function stopSchedule(){if(reminderTimer){clearTimeout(reminderTimer);reminderTimer=null}}
function schedule(){stopSchedule();const settings=readSettings();if(!settings.enabled||!settings.time||Notification.permission!=='granted')return;const [h,m]=settings.time.split(':').map(Number);let next=new Date();next.setHours(h,m,0,0);if(next<=new Date())next.setDate(next.getDate()+1);reminderTimer=setTimeout(async()=>{const today=new Date(),names=data[dateISO(today)]?.saints||[],who=readSettings().person;const title=who?`¡Feliz santo, ${who}!`:'Santoral de hoy';const body=names.length?`Hoy celebran: ${names.join(', ')}`:'Consulta el santoral de hoy';try{const reg=await navigator.serviceWorker.ready;await reg.showNotification(title,{body,icon:'assets/icon.svg',badge:'assets/icon.svg',tag:'santoral-diario',data:{url:'./'}})}catch(err){console.error('Notificación',err)}schedule()},Math.max(1000,next.getTime()-Date.now()))}
async function enableNotifications(){if(!('Notification'in window)){alert('Este navegador no soporta notificaciones.');return false}if(!window.isSecureContext){alert('Las notificaciones requieren HTTPS (o localhost).');return false}if(Notification.permission==='denied'){alert('El permiso está bloqueado. Ve a los ajustes del sitio en el navegador y activa Notificaciones.');return false}if(Notification.permission==='default'){const p=await Notification.requestPermission();return p==='granted'}return Notification.permission==='granted'}
$('save').onclick=async()=>{const time=$('time').value||'09:00',person=$('person').value.trim(),want=$('enabled').checked;if(want){const ok=await enableNotifications();if(!ok){$('enabled').checked=false;saveSettings({enabled:false,time,person});stopSchedule();return}}saveSettings({enabled:want,time,person});if(want)schedule();else stopSchedule();$('status').textContent=want?`Aviso diario ${time}`:'Avisos desactivados';alert(want?`Notificaciones activadas. Aviso diario a las ${time}.`:'Preferencias guardadas.');};
// Primera ejecución: defaults sensatos, permiso se pide tras acción explícita del usuario.
if(!saved.initialized){$('time').value='09:00';$('enabled').checked=false;saveSettings({enabled:false,time:'09:00',person:''});$('status').textContent='Personaliza el nombre y la hora; pulsa Guardar y activar aviso.'}
if(saved.enabled&&'Notification'in window&&Notification.permission==='granted')schedule();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});$('install').onclick=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('install').hidden=true}else{alert('En Android: abre el menú del navegador y elige “Instalar aplicación” o “Añadir a pantalla de inicio”. En iPhone: Safari → Compartir → Añadir a pantalla de inicio.');}};
$('iosHelp').onclick=()=>alert('En iPhone/iPad: abre esta web en Safari, pulsa Compartir (cuadrado con flecha) y selecciona “Añadir a pantalla de inicio”. Abre la app desde ese icono y activa las notificaciones desde aquí.');if(/iPhone|iPad|iPod/i.test(navigator.userAgent))$('iosHelp').hidden=false;
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(()=>{if(saved.enabled)schedule()}).catch(e=>console.warn('SW',e));render(selected);loadCalendar(dateISO(selected));
