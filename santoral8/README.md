# Santoral Diario · Capturata · v08

PWA estática, sin PHP, base de datos ni llamadas externas para consultar el calendario.

## v08
- Oculta «Celebración litúrgica» y «Consultar otra fecha».
- La pantalla muestra únicamente las onomásticas de la fecha seleccionada y, cuando existe, un aviso de festivo.
- Calendario incorporado en `calendar.json`, con clave `MM-DD` (el año de las fechas fuente se ignora).
- Combina las onomásticas de la tabla proporcionada y las referencias del ICS; conserva las referencias ICS originales para trazabilidad.
- El calendario queda precargado por el service worker para uso offline.
- Los festivos incluidos son fechas fijas de ámbito nacional de referencia. No contiene festivos autonómicos, provinciales o locales variables; tampoco pretende sustituir el calendario laboral oficial anual.

## Instalación
Sube la carpeta completa `santoral5/` a un hosting HTTPS. Abre `index.html`. No se necesita desplegar `worker/proxy.js`.

## Avisos
Las notificaciones son locales del navegador y no son push garantizado; pueden no ejecutarse si el navegador o dispositivo está cerrado/suspendido.
