'use strict';
/* v08: calendario estático local. No realiza llamadas a LiturCal ni Santopedia. */
(function(global){
  let calendarPromise;
  async function get(date){
    if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(date)) throw new Error('Fecha inválida');
    if(!calendarPromise) calendarPromise=fetch('./calendar.json').then(r=>{if(!r.ok)throw Error('No se pudo cargar calendar.json');return r.json()});
    const cal=await calendarPromise;
    const [,year,month,day]=date.match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);
    const key=month+'-'+day;
    const entry=cal.days[key]||{};
    return {date,saints:entry.names||[],holiday:entry.holiday||[],liturgy:null,sources:['Calendario local'],errors:[]};
  }
  global.SantoralAPI={get};
})(window);
