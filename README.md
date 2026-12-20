# La magia de encender la Navidad 🎄

Aplicación interactiva para la novena de la Torre 5. Diseñada para 40–100 personas, con una sala y un máximo técnico de 160 asistentes.

## Interfaces

- /participar: registro de personas o familias, equipo y seis retos.
- /pantalla: QR dinámico, árbol animado, tablero colectivo, pistas y mensaje secreto.
- /moderador: panel privado, estadísticas, sorteo, ayudas, pistas, avance y reinicio.
- /: inicio con enlaces a las tres interfaces.

Las familias permanecen juntas y un adulto responsable representa a los niños (puede representar a varios niños de su familia). No se solicitan nombres, apartamento, teléfono ni correo. El sorteo es aleatorio equilibrado por personas y cantidad de niños; no garantiza tamaños idénticos si hay familias grandes ni que todos los equipos tengan niños cuando no hay suficientes familias con niños. Existe un único registro por navegador/dispositivo y los registros tardíos reciben un equipo existente.

## 1. Probar localmente

Necesitas Node.js 20 o superior. Abre la terminal en la carpeta del proyecto:

    npm ci
    npm test
    npm run build
    npm run dev

Abre http://localhost:3000/moderador con PIN de demostración **demo2026**. Abre /pantalla y /participar en otras ventanas. Para simular varias familias usa distintos perfiles, ventanas privadas independientes o dispositivos: las pestañas en el mismo navegador comparten identidad.

La demo local usa memoria volátil y consultas periódicas (sin WebSocket). Si reinicias el proceso se pierde la información. Si quieres probar desde celulares en tu red local, abre la proyección por la IP LAN del computador (NO localhost) para que el QR apunte a esa dirección y permite acceso al puerto 3000. No expongas la demo a Internet.

## 2. Configurar Supabase

1. Crea un proyecto dedicado en https://supabase.com/dashboard.
2. Abre SQL Editor, crea una consulta y ejecuta el contenido completo de supabase/schema.sql.
3. Obtén la URL del proyecto y su clave pública (anon legacy o publishable).
4. Obtén la clave privada de servidor service_role (legacy JWT). Se usa únicamente en la API. No la publiques ni la subas al repositorio.
5. Confirma que la tabla navidad_updates esté incluida en la publicación supabase_realtime. El script SQL ya intenta hacerlo. La tabla privada navidad_state NO debe publicarse a Realtime.

La señal pública contiene exclusivamente el número de versión. Los datos de familias, respuestas y tokens permanecen en la API protegida. Los cambios usan comparación de versiones para no perder registros por concurrencia.

## 3. Desplegar en Vercel

### Desde GitHub (recomendado)

1. Descomprime el ZIP. Crea un repositorio privado en GitHub y sube el contenido de la carpeta navidad-comunidad (incluye archivos ocultos, no node_modules ni secretos).
2. Ve a https://vercel.com/new e importa el repositorio. Selecciona como Root Directory la carpeta donde está package.json.
3. Vercel utiliza vercel.json: sin framework, Build Command npm run build, Output Directory dist, función Node api/room.js.
4. En Environment Variables configura las cuatro variables para Production:

| Variable | Valor |
|---|---|
| SUPABASE_URL | https://TU-PROYECTO.supabase.co |
| SUPABASE_ANON_KEY | Clave pública anon o publishable |
| SUPABASE_SERVICE_ROLE_KEY | Clave privada service_role |
| ADMIN_PIN | Contraseña privada fuerte, al menos 16 caracteres aleatorios |

No uses demo2026 en producción. No compartas las claves con los participantes.
5. Pulsa Deploy. Si añadiste variables después del primer despliegue, haz Redeploy.
6. Comprueba desde una ventana privada que el dominio público permite acceso a /participar sin cuenta de Vercel.

### Desde CLI (alternativa)

    npx vercel

Vincula el proyecto, añade las cuatro variables en el panel Vercel y luego:

    npx vercel --prod

El estado se conserva en Supabase y no depende de la memoria de un servidor de Vercel.

## 4. Enlaces el día de la novena

Con el dominio de producción que Vercel entregue:

- https://TU-DOMINIO.vercel.app/moderador — solo tú, con tu PIN fuerte.
- https://TU-DOMINIO.vercel.app/pantalla — abre en una segunda ventana y proyecta (botón Pantalla completa).
- https://TU-DOMINIO.vercel.app/participar — acceso de cada persona o familia desde el QR.

El QR se genera localmente desde la URL de la proyección, sin servicios externos. No uses un enlace de vista previa protegido.

## 5. Ensayo obligatorio antes del evento

1. Registra al menos tres dispositivos reales o perfiles separados, con adultos y niños.
2. Comprueba en /pantalla que el QR es escaneable y los contadores se actualizan.
3. Forma equipos. Verifica que una familia no se separa y que aparece el equipo automáticamente.
4. Recorre los seis retos. Desactiva Wi-Fi de un celular y reconéctalo para comprobar la recuperación.
5. Completa la estrella. Comprueba que aparece el mensaje completo.
6. Reinicia la sala con la palabra REINICIAR antes de que lleguen los invitados.
7. Prueba en el lugar del evento el proyector, el acceso desde datos móviles y la red de respaldo. Comprueba los límites de los planes de Vercel y Supabase, incluido Realtime, para tu asistencia real.

La sincronización WebSocket está implementada, con consultas de respaldo si falla. La instalación remota requiere tus credenciales y un ensayo real; no se debe asumir que ya está validada en producción.

## 6. Guion del moderador (31–36 minutos)

| Momento | Cómo dirigirlo | Tiempo |
|---|---|---:|
| Registro | Proyecta QR, espera y forma equipos. | 4 min |
| Melodías perdidas | Reproduce o canta los tres fragmentos, uno por paso. | 3 min |
| Memoria del duende | Muestra los nueve objetos 15–20 s; luego ocúltalos para abrir preguntas. | 3 min |
| Regalo misterioso | Cada familia recibe un acertijo. Los niños pueden leerlo. | 4 min |
| Pesebre perdido | Cada equipo recibe piezas para completar en el tablero colectivo. | 5 min |
| Camino a Belén | El guardián mueve el camello. | 4 min |
| Código secreto | Un niño de cada equipo anuncia su símbolo y número. Después lo envía. | 5 min |
| Final | Todos leen la frase y se enciende la estrella. | 3 min |

**Melodías:** la app no contiene grabaciones. El moderador debe cantar, tararear o utilizar una fuente de audio autorizada según corresponda. Orden: Campana sobre campana; Noche de paz; Los peces en el río. No adelantes los nombres al público.

**Soluciones de memoria:** reno, galleta, vela, árbol, media. Se asignan por dispositivo y pueden repetirse.

**Acertijos:** árbol, estrella, regalo, campana, vela, muñeco de nieve, Papá Noel, media, galleta, reno. Se asignan por dispositivo y pueden repetirse.

**Laberinto:** desde la esquina superior izquierda, derecha tres veces, abajo dos, derecha una, abajo dos. Se admiten otras rutas válidas.

**Mensaje final:** La verdadera magia de la Navidad no está en cuánto brilla cada luz, sino en cómo brillamos juntos.

### Reglas de avance

El moderador decide cuándo continuar. Cada equipo necesita al menos un aporte válido por paso; para el pesebre debe completar sus piezas y para el código enviar su pista. Otros dispositivos también pueden aportar. No hay clasificación por velocidad ni puntos competitivos. Los errores permiten reintentar. Ayudar permite reconocer participación verbal y Avance asistido permite continuar si existe una dificultad real. No anuncies el objetivo de convivencia; que surja de la experiencia.

## 7. Arquitectura

- src/: vistas, estilos, ilustración original del pesebre y cliente.
- server/content.mjs: preguntas y soluciones del servidor.
- server/engine.mjs: reglas, equipos y progreso.
- server/db.mjs: almacenamiento Supabase y demo en memoria.
- server/handler.mjs: API compartida.
- api/room.js: función Vercel.
- supabase/schema.sql: tablas, permisos y señal Realtime.
- tests/engine.test.mjs: pruebas de lógica y API.
- scripts/build.mjs: compilación con esbuild.
- vercel.json: configuración Vercel.

### Alcance y decisiones

- Una única sala por proyecto Supabase. Para varias actividades simultáneas, utiliza proyectos separados o amplía el esquema.
- Panel protegido por contraseña de servidor; usa una clave larga y aleatoria. No incluye CAPTCHA ni limitador dedicado de intentos.
- El polling de respaldo se ejecuta aproximadamente cada 2,3 segundos sin WebSocket y cada 7,5 con WebSocket (además de los eventos en vivo).
- No incluye audio automático, mensajes libres, ranking ni cámaras. Hay temporización manual para evitar dejar atrás a participantes.
- El límite es 160 personas, 20 por registro y 1–10 equipos. El ensayo previsto es de 40–100 asistentes.
- El registro se recuerda en el navegador. Dos navegadores diferentes pueden representar a la misma familia; pide un solo QR por familia.
- Tras reiniciar la sala, se descartan los datos anteriores y todos deben registrarse nuevamente.

## Documentación de referencia

- Vercel Functions: https://vercel.com/docs/functions/runtimes/node-js
- Supabase Realtime Postgres Changes: https://supabase.com/docs/guides/realtime/postgres-changes

## Verificación realizada

- Compilación de producción con esbuild: correcta.
- Pruebas de motor: 40 y 100 personas, familias juntas, 6 retos, 8 adornos y final: correctas.
- Prueba HTTP local: 35 registros concurrentes, permisos del moderador y estado común: correcta.
- Prueba de navegador local en las tres interfaces, con dos registros independientes: registro, sorteo, melodías, memoria, acertijos, pesebre, laberinto, código y estrella: correcta, sin errores JavaScript detectados.
- Revisión de la vista móvil y proyección horizontal: correcta a 390 × 844 y 1440 × 900.
- Pendiente: despliegue remoto real, ejecución del SQL en el proyecto del organizador y prueba de WebSocket en la red del conjunto.
