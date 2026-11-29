# Santoral Diario · Capturata / carltics

PWA sin base de datos. Requiere HTTPS y hosting PHP para agregar las fuentes del servidor.

## Agregación de fuentes (medley)
- **LiturCal**: consulta por fecha `https://liturcal.org/api/v1/es/days/YYYY-MM-DD.json`. Muestra celebración litúrgica, rango, tiempo litúrgico y resumen; los santos recordados/opcionales se agregan sin reemplazar otros.
- **Santopedia RSS**: `https://www.santopedia.com/widget.rss`. Se consulta siempre, independientemente de que LiturCal responda. El proxy PHP extrae nombres del elemento del día.
- El endpoint `api/santoral.php?date=YYYY-MM-DD` fusiona ambas respuestas, informa qué fuentes han respondido y errores parciales.
- Caché local por fecha para funcionamiento degradado/offline. Los datos se vuelven a consultar al cargar/cambiar de fecha.

La interfaz distingue «Celebración litúrgica» de «Santoral del día». El RSS de Santopedia es un feed de actualidad; no garantiza santoral histórico para cualquier fecha seleccionada. Si no tiene una entrada de esa fecha, no se atribuyen nombres inventados.

## Instalación
Sube la carpeta completa a hosting HTTPS con PHP. Conserva la estructura de carpetas. Abre `index.html`.

- Android/Chrome: menú → Instalar aplicación / Añadir a pantalla de inicio.
- iPhone/iPad: Safari → Compartir → Añadir a pantalla de inicio.

## Avisos
El permiso se solicita al pulsar «Guardar y activar aviso». La notificación diaria usa un temporizador local y no es push garantizado: no funciona necesariamente con navegador/app cerrados o dispositivo suspendido. Push garantizado requiere servicio push y cron/backend.

## Compartir
Compartir texto incluye fecha y santoral consultado.

## Fuentes
- LiturCal: https://liturcal.org/es/developers/
- Santopedia: https://www.santopedia.com/acerca/webmasters
