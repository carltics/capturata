# Santoral PWA · Capturata

PWA estática con proxy PHP para consultar el ICS de Santopedia. No usa base de datos ni API key.

## Instalación
Sube los archivos manteniendo las carpetas a un hosting que tenga PHP y HTTPS. Abre `index.html` desde el dominio. No funciona como PWA/notificaciones desde `file://` ni desde HTTP sin localhost.

## Calendario
La app lee `api/calendar.php`, que obtiene `https://www.santopedia.com/widget.ics`. Los eventos se agrupan por mes/día, ignorando el año, para permitir consultar cualquier año. Esto significa que las celebraciones fijas se repiten y que las fechas móviles no se recalculan a partir de reglas litúrgicas.

## Recordatorios
En la primera apertura se propone 09:00 como hora inicial (editable). Activa el interruptor y guarda para solicitar permiso de notificaciones. Puedes cambiar la hora más adelante. Los recordatorios se programan con un temporizador local del navegador/PWA; **no son notificaciones push garantizadas** si el sistema cierra o suspende la app. Para notificaciones garantizadas con la app cerrada habría que implementar push con servidor y cron/scheduler.

## Atribución
Se enlaza Santopedia como fuente. Consulta sus condiciones antes de distribuir/publicar el contenido.
