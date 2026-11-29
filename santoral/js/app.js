// Santopedia calendar feed: calendar dates are normalized to month/day,
// so the feed's year is not used as the year shown in the app.
const $=id=>document.getElementById(id);
let selected=new Date();let timer=null;let installPrompt=null;
const cfg=JSON.parse(localStorage.getItem('sd-settings')||'{}');
$('enabled').checked=!!cfg.enabled;$('time').value=cfg.time||'09:00';
if(localStorage.getItem('sd-theme')==='dark')document.body.classList.add('dark');
let calendarData={};let dataReady=false;
const cache=localStorage.getItem('sd-calendar-cache');
if(cache){try{calendarData=JSON.parse(cache);dataReady=true;$('status').textContent='Calendario en caché disponible';}catch{}}
function key(d){return String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function iso(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function drawDate(d){$('weekday').textContent=new Intl.DateTimeFormat('es-ES',{weekday:'long'}).format(d).toUpperCase();$('day').textContent=d.getDate();$('monthyear').textContent=new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric'}).format(d);$('picker').value=iso(d);}
function esc(s){return String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));}
function show(d){drawDate(d);let list=calendarData[key(d)]||[];$('names').innerHTML=list.length?list.map(n=>`<div class="name">${esc(n)}</div>`).join(''):'<p class="muted">No hay celebraciones registradas para esta fecha en el calendario cargado.</p>'}
function go(n){selected=new Date(selected);selected.setDate(selected.getDate()+n);show(selected);}
$('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);$('today').onclick=()=>{selected=new Date();show(selected);};
$('calendarToggle').onclick=()=>{$('calendar').hidden=!$('calendar').hidden;};
$('picker').onchange=e=>{if(e.target.value){selected=new Date(e.target.value+'T12:00:00');show(selected);}};
$('theme').onclick=()=>{document.body.classList.toggle('dark');localStorage.setItem('sd-theme',document.body.classList.contains('dark')?'dark':'light');};

// Fetch ICS via PHP proxy to avoid browser CORS. Parse events, mapping month/day.
// Recurrence rules are handled as yearly events. All-day DTSTART and date-time DTSTART supported.
async function loadCalendar(){
 try{
  const res=await fetch('api/calendar.php',{cache:'no-store'});
  if(!res.ok)throw new Error('HTTP '+res.status);
  const text=await res.text();
  const parsed=parseICS(text);
  if(!Object.keys(parsed).length)throw new Error('No se pudieron interpretar eventos');
  calendarData=parsed;dataReady=true;localStorage.setItem('sd-calendar-cache',JSON.stringify(parsed));
  $('status').textContent='Calendario actualizado desde Santopedia';
  show(selected);
 }catch(e){
  $('status').textContent=dataReady?'Usando calendario guardado (fuente temporalmente no disponible)':'No se pudo descargar el calendario. Revisa conexión/hosting.';
  if(dataReady)show(selected);
  console.warn('Santopedia feed error',e);
 }
}
function parseICS(src){
 // Unfold RFC5545 wrapped lines.
 const lines=src.replace(/\r?\n[ \t]/g,'').split(/\r?\n/);const events=[];let ev=null;
 for(const line of lines){
  if(line==='BEGIN:VEVENT'){ev={};continue;}
  if(line==='END:VEVENT'){if(ev)events.push(ev);ev=null;continue;}
  if(!ev)continue;
  const ix=line.indexOf(':');if(ix<0)continue;
  const left=line.slice(0,ix),val=line.slice(ix+1);const prop=left.split(';')[0].toUpperCase();
  if(['DTSTART','DTEND','SUMMARY','RRULE','DESCRIPTION'].includes(prop))ev[prop]=val;
 }
 const result={};
 for(const e of events){
  if(!e.DTSTART||!e.SUMMARY)continue;
  const d=icsDate(e.DTSTART);if(!d)continue;
  const summary=decodeICS(e.SUMMARY).trim();
  if(!summary)continue;
  const recurrence=e.RRULE||'';
  // Calendar is treated as an annual reference. DTSTART's original year is ignored.
  // Map this event to its month/day and, if yearly recurrence specifies months/days,
  // honor those date selectors. For multi-day event, add days until DTEND exclusive.
  addDate(result,d.month,d.day,summary);
  if(/FREQ=YEARLY/i.test(recurrence)){
   const bymonth=(recurrence.match(/BYMONTH=([^;]+)/i)||[])[1];
   const bymonthday=(recurrence.match(/BYMONTHDAY=([^;]+)/i)||[])[1];
   if(bymonth){for(const m of bymonth.split(',').map(Number)){if(m>=1&&m<=12)addDate(result,m,d.day,summary);}}
   if(bymonthday){for(const dd of bymonthday.split(',').map(Number)){if(dd>0&&dd<=31)addDate(result,d.month,dd,summary);}}
  }
  // Expand same event's range (DTEND for all-day ICS usually exclusive).
  if(e.DTEND){const end=icsDate(e.DTEND);if(end){let cur=new Date(2000,d.month-1,d.day);let fin=new Date(2000,end.month-1,end.day);if(fin<cur)fin.setFullYear(2001);for(let n=1;n<Math.min(4,Math.ceil((fin-cur)/86400000));n++){cur.setDate(cur.getDate()+1);addDate(result,cur.getMonth()+1,cur.getDate(),summary);}}}
 }
 for(const k in result){result[k]=[...new Set(result[k])];}
 return result;
}
function icsDate(s){let m=s.match(/^(\d{4})(\d{2})(\d{2})/);if(!m)return null;return {year:+m[1],month:+m[2],day:+m[3]};}
function addDate(obj,m,d,name){if(m<1||m>12||d<1||d>31)return;const dt=new Date(2000,m-1,d);if(dt.getMonth()!==m-1)return;const k=String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');(obj[k]||(obj[k]=[])).push(name);}
function decodeICS(s){return s.replace(/\\n/gi,' ').replace(/\\,/g,',').replace(/\\;/g,';').replace(/\\\\/g,'\\').replace(/<[^>]*>/g,'');}
loadCalendar();show(selected);

// Reminders are browser-local timers; not guaranteed while browser/app is suspended.
async function permission(){if(!('Notification'in window)){alert('Este navegador no admite notificaciones.');return false;}if(Notification.permission==='granted')return true;if(Notification.permission==='denied'){alert('Permiso bloqueado en los ajustes del navegador.');return false;}return await Notification.requestPermission()==='granted';}
function plan(time){clearTimeout(timer);const [h,m]=time.split(':').map(Number);let next=new Date();next.setHours(h,m,0,0);if(next<=new Date())next.setDate(next.getDate()+1);timer=setTimeout(async()=>{let names=calendarData[key(new Date())]||[];const title='Santoral de hoy';const body=names.join(', ')||'Consulta el santoral de hoy.';try{if('serviceWorker'in navigator){let reg=await navigator.serviceWorker.ready;await reg.showNotification(title,{body,icon:'assets/icon.svg'});}else new Notification(title,{body});}catch{}plan(time);},next-new Date());}
$('save').onclick=async()=>{const enabled=$('enabled').checked,time=$('time').value||'09:00';localStorage.setItem('sd-settings',JSON.stringify({enabled,time}));if(enabled){if(await permission()){plan(time);alert(`Recordatorio guardado para ${time}. Debes mantener el navegador activo para que sea fiable.`);}else{$('enabled').checked=false;localStorage.setItem('sd-settings',JSON.stringify({enabled:false,time}));}}else{clearTimeout(timer);alert('Recordatorio desactivado.');}};
$('enabled').onchange=()=>{if(!$('enabled').checked)clearTimeout(timer);};
if(cfg.enabled&&'Notification'in window&&Notification.permission==='granted')plan(cfg.time||'09:00');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false;});
$('install').onclick=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('install').hidden=true;}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(console.warn);
