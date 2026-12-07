# G.O.A.T. — Football Simulator

Aplicación inicial con Node.js, Express y PostgreSQL.

## Incluye
- Acceso mediante usuario y contraseña, sin correo electrónico.
- Contraseñas con bcrypt (coste 12); SHA-256 se reserva para huellas de simulación.
- Roles administrador/usuario.
- No hay competiciones precargadas: el administrador las crea.
- Clave de acceso única por competición.
- Creación de clubes, simulación de partidos e historial.
- Huella SHA-256 de 64 caracteres para cada simulación y endpoint de verificación.
- Interfaz oscura adaptable.

## Inicio local
1. Copia .env.example a .env.
2. Cambia ADMIN_PASSWORD y SESSION_SECRET.
3. Ejecuta `docker compose up -d db`.
4. Ejecuta `npm install`.
5. Ejecuta `npm run db:init`.
6. Ejecuta `npm start` y abre http://localhost:3000.

El administrador inicial se crea solo si la tabla de usuarios está vacía y ADMIN_PASSWORD está definida.

## Despliegue
GitHub almacena el código; GitHub Pages no ejecuta Node.js ni PostgreSQL. Despliega el servicio Node en un hosting de backend y conecta PostgreSQL administrado. Configura DATABASE_URL, SESSION_SECRET, NODE_ENV=production y DATABASE_SSL=true si el proveedor requiere SSL.

## Nota sobre SHA-256
La huella detecta cambios en el resultado mientras el hash almacenado permanezca confiable. Un administrador con acceso directo a la base de datos podría cambiar tanto el resultado como el hash; para una prueba más fuerte se recomienda firma digital con clave privada externa o anclaje independiente.
