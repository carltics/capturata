# Santoral Diario (PWA)

PWA sin base de datos, HTML/CSS/JavaScript puro. Fuente principal: feed ICS público de Santopedia.

## Importante: calendario independiente del año
El código extrae eventos ICS y usa mes/día de DTSTART, ignorando el año original. Esto permite mostrar los eventos del feed en el año actual y años futuros. Si hay RRULE anual, procesa también BYMONTH y BYMONTHDAY. Los eventos móviles (fechas que cambian de año, por ejemplo Pascua) no se recalculan; si el feed los publica con fecha fija, se mantienen en el mismo día/mes. Esta limitación debe tenerse presente.

## Instalación
Sube todos los archivos a una carpeta de tu hosting PHP con HTTPS. Ejemplo: `https://dominio.es/santoral/`. El proxy `api/calendar.php` descarga el ICS, evitando CORS. El servidor necesita PHP y curl (preferido) o `allow_url_fopen` habilitado.
La PWA requiere HTTPS, excepto localhost.

## Fuente y atribución
Santopedia ICS: https://www.santopedia.com/widget.ics
Atribución visible en la interfaz. Santopedia solicita enlazar su web, mostrar el contenido tal como lo entrega y avisarles del uso. Recomendamos comunicarles que se utiliza el feed en esta PWA antes de publicarla.

## Notificaciones
El selector de hora está implementado, pero usa temporizador de JavaScript y notificación del navegador: solo es fiable mientras el navegador/app está ejecutándose y no suspendido. Para push fiable con app cerrada hay que añadir un proveedor push y backend programado.

## Sin base de datos
El calendario normalizado se almacena en `localStorage` del dispositivo para usarlo si el feed no está disponible. Se refresca al abrir la aplicación.

## Compatibilidad
iPhone: Safari > Compartir > Añadir a pantalla de inicio. Web Push requiere iOS/iPadOS 16.4+ y que la PWA esté instalada en pantalla de inicio; el envío push real aún no está implementado.
