# WINNER — Tournament Manager

Plataforma web para crear y gestionar competiciones deportivas, clubes, jugadores, calendarios, resultados y clasificaciones.

## Funciones incluidas
- Registro de clubes, países y estadios.
- Registro de jugadores por club, posición y media.
- Creación de competiciones de liga a una vuelta o ida y vuelta.
- Generación automática del calendario.
- Simulación de partidos o registro manual de resultados.
- Clasificación automática con PJ, G, E, P, GF, GC, DG y puntos.
- Tabla de clasificación lista para copiar y compartir en Discord.
- Estadísticas de goleadores y resumen de competición.
- Diseño adaptable a móviles y escritorio.

## Publicación en GitHub Pages
La aplicación es estática y no necesita Node.js, servidor, API keys, registro, base de datos, Render ni Neon.

1. Abre **Settings → Pages** en este repositorio.
2. En **Build and deployment**, selecciona **Deploy from a branch**.
3. Selecciona la rama **main** y la carpeta **/(root)**.
4. Guarda. GitHub publicará la aplicación en la URL de GitHub Pages del repositorio.

## Datos y privacidad
WINNER guarda clubes, jugadores, competiciones y resultados en `localStorage` del navegador. Los datos permanecen en el dispositivo y navegador donde se crearon. No se sincronizan automáticamente entre dispositivos. Exporta o registra tus datos por separado si necesitas conservar una copia fuera del dispositivo.

## Limitaciones de esta versión
Esta versión no tiene cuentas compartidas, acceso multiusuario, sincronización en la nube ni permisos por competición, porque funciona sin backend ni base de datos. La simulación de partidos es local y recreativa.
