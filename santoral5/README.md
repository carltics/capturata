# Santoral Diario · Capturata / carltics

PWA sin base de datos y sin PHP: toda la lógica corre en JavaScript en el navegador. Es un sitio estático; solo requiere HTTPS.

## Agregación de fuentes (medley)
- **LiturCal**: consulta por fecha `https://liturcal.org/api/v1/es/days/YYYY-MM-DD.json`. Muestra celebración litúrgica, rango, tiempo litúrgico y resumen; los santos recordados/opcionales se agregan sin reemplazar otros.
- **Santopedia RSS**: `https://www.santopedia.com/widget.rss`. Se consulta siempre, independientemente de que LiturCal responda. `js/santoral.js` extrae nombres del elemento del día.
- `SantoralAPI.get('YYYY-MM-DD')` (en `js/santoral.js`) consulta ambas fuentes en paralelo, fusiona las respuestas e informa qué fuentes han respondido y los errores parciales.
- Caché local por fecha para funcionamiento degradado/offline. Los datos se vuelven a consultar al cargar/cambiar de fecha.

La interfaz distingue «Celebración litúrgica» de «Santoral del día». El RSS de Santopedia es un feed de actualidad; no garantiza santoral histórico para cualquier fecha seleccionada. Si no tiene una entrada de esa fecha, no se atribuyen nombres inventados.

## Instalación
Sube la carpeta completa (`worker/` es opcional) a cualquier hosting estático con HTTPS. Conserva la estructura de carpetas. Abre `index.html`.

- Android/Chrome: menú → Instalar aplicación / Añadir a pantalla de inicio.
- iPhone/iPad: Safari → Compartir → Añadir a pantalla de inicio.

## Avisos
El permiso se solicita al pulsar «Guardar y activar aviso». La notificación diaria usa un temporizador local y no es push garantizado: no funciona necesariamente con navegador/app cerrados o dispositivo suspendido. Push garantizado requiere servicio push y cron/backend.

## Compartir
Compartir texto incluye fecha y santoral consultado.

## Fuentes
- LiturCal: https://liturcal.org/es/developers/
- Santopedia: https://www.santopedia.com/acerca/webmasters

## CORS y proxy opcional
Al no haber PHP, el navegador llama directamente a LiturCal y Santopedia, y solo funciona si esos servidores envían cabeceras CORS. Si ves el error «CORS» en la consola, despliega `worker/proxy.js` en Cloudflare Workers (gratuito) y pon su URL en `js/config.js` (`proxyUrl`). El cliente prueba primero la llamada directa y usa el proxy solo si falla.

## Cambios respecto a v4
- Eliminados `api/santoral.php`, `api/calendar.php` y `api/fallback.php` (los dos últimos no los usaba la app).
- Nuevos: `js/santoral.js`, `js/config.js`, `worker/proxy.js`.
- `sw.js` v5: precachea los nuevos scripts y deja pasar las peticiones a otros orígenes.
