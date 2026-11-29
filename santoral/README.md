# Santoral Diario · Capturata / carltics
PWA estática con HTML/CSS/JavaScript, sin base de datos. Para el fallback RSS necesita hosting PHP y HTTPS.

## Fuentes
1. Primaria: `https://liturcal.org/api/v1/es/{año}.json`, año obtenido del sistema. Se consulta al abrir y al cambiar a otro año en el selector.
2. Fallback: endpoint `api/fallback.php` intenta consultar el RSS de Santopedia y lo convierte a JSON (proxy para evitar CORS). El RSS suele representar el día actual; no es una base histórica de todo el año.
3. Cache local por año para modo sin conexión.

LiturCal ofrece calendario romano general y calendario propio de diócesis estadounidenses, no es un calendario oficial español ni un santoral exhaustivo. Se intenta extraer santos del campo `remembered`/campos equivalentes y, si no, nombres que contengan referencia a santos. Si no existen, activa el fallback.

## Instalar
Sube los archivos manteniendo carpetas a hosting HTTPS con PHP. Abre `index.html`. Para instalar:
- Android/Chrome: menú → Instalar aplicación / Añadir a pantalla de inicio. Chrome mostrará el botón si el evento de instalación está disponible.
- iPhone/iPad: abre en Safari → Compartir → Añadir a pantalla de inicio. Se muestra un botón con instrucciones.

## Recordatorios
La app solicita permiso al pulsar «Guardar y activar aviso», no al cargar, porque los navegadores requieren una acción del usuario. La hora por defecto es 09:00 y puede editarse. Se guarda el nombre y la hora en el dispositivo. El aviso diario usa un temporizador mientras la app/browser puede ejecutarse; NO es push de servidor y no se garantiza si el navegador se cierra, el dispositivo suspende la web o se mata la app. Para notificaciones garantizadas con la app cerrada se necesita un servicio push + backend cron.

## Compartir
Formato del texto:
Hoy es "dd/mm/yyyy"
Feliz santo a: "nombres"
Descárgate la app desde el siguiente enlace {URL} by carltics

## Cambios
El calendario anual se solicita usando el año local. Al elegir una fecha de otro año se carga ese año, si está disponible. Si los datos no se adaptan al formato documentado de la API, el mensaje de estado indicará fallo y se intentará RSS/cache.
