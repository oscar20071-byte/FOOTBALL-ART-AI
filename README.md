# FOOTBALL ART AI

Estudio creativo para generar diseños futbolísticos con IA y crear cartas personalizadas.

## Funciones
- Generación de imágenes a partir de descripciones con OpenAI Images API.
- Formatos vertical, cuadrado y horizontal.
- Editor de cartas en el navegador: imagen, nombre, media, posición, club, tema y estadísticas.
- Exportación de cartas e imágenes en PNG.
- Galería de las imágenes generadas durante la sesión.
- Sin cuentas, contraseñas, PostgreSQL ni base de datos.
- Diseño adaptable a móvil y escritorio.

## Requisitos
- Node.js 20 o superior.
- Una clave de API de OpenAI con acceso y facturación configurados.
- Un hosting que ejecute Node.js (GitHub Pages por sí solo no ejecuta el backend).

## Ejecutar localmente
1. Instala dependencias: `npm install`.
2. Copia `.env.example` a `.env`.
3. Añade tu clave en `OPENAI_API_KEY`.
4. Ejecuta `npm start`.
5. Abre `http://localhost:3000`.

## Despliegue
Despliega este repositorio en un servicio compatible con Node.js. Configura estas variables en la sección Environment Variables / Secrets del hosting:

- `OPENAI_API_KEY`: clave secreta de OpenAI.
- `OPENAI_IMAGE_MODEL`: opcional; por defecto `gpt-image-2.6-flare`.
- `NODE_ENV=production`.
- `PORT`: normalmente lo asigna el hosting.

No pongas la clave de API en archivos HTML, JavaScript del navegador, repositorios públicos ni capturas. El navegador llama a `/api/generate`; el servidor conserva la clave y se comunica con OpenAI.

## Costes y límites
Las generaciones de imágenes mediante la API pueden tener coste según el modelo y la configuración de la cuenta. La app limita las solicitudes por dirección IP para evitar envíos repetidos. Revisa el uso y los límites de tu cuenta de API.

## Privacidad
Las imágenes generadas y el historial de esta primera versión se mantienen en la sesión del navegador. Descarga las creaciones que quieras conservar.
