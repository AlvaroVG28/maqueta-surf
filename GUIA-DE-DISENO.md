# Guía de diseño: la receta de Marea Brava

Esta página es la referencia de calidad para las próximas. Para crear una página nueva "como Marea Brava", abre este repositorio, lee esta guía y mira `index.html`, `style.css` y `app.js`.

## 1. Estructura del proyecto (estático, sin instalar nada)
```
index.html   marcado + sprite de iconos SVG inline
style.css    estilos con variables en :root (colores, espacios, easing)
app.js       datos arriba (CFG, listas) + toda la interacción
vendor/      GSAP, ScrollTrigger, Lenis copiados desde npm (no CDN)
fonts/       fuentes .woff2 propias (Fontsource) con @font-face
assets/      fotos .webp, video .webm + .mp4 y poster .jpg
LEEME.md     qué es, qué cambiar, créditos y advertencias
```
**Por qué se copian las librerías y fuentes:** funciona sin internet, no depende de CDN y se puede probar en el entorno de trabajo (los CDN suelen estar bloqueados allí). Se obtienen con `npm i gsap lenis lucide-static @fontsource/<fuente>`.

## 2. Qué hace que se vea "premium"
- **Un concepto claro y una paleta corta:** fondo casi negro verdoso + un solo color de acento (lima) + un color cálido de apoyo (naranja). Pocas fuentes: una de titulares (Anton), una de texto (Barlow), una condensada para detalles y una manuscrita solo para notas pequeñas.
- **Hero con video de fondo** (bucle de ~18 s, sin sonido, con poster), degradado oscuro a la izquierda para que el texto se lea, y parallax suave.
- **Titular que sube letra por letra** al cargar (se divide en `.w`/`.ch` y se anima con GSAP).
- **Olas/forma animada en canvas** al pie del hero que reacciona al mouse y al scroll.
- **Scroll suave (Lenis) sincronizado con GSAP ScrollTrigger.**
- **Secciones con ritmo:** hero → cinta de texto corrida → tarjetas → bloque de datos → línea de tiempo → galería horizontal anclada → cierre grande con llamada a la acción.
- **Microinteracciones:** tarjetas con inclinación 3D, botón magnético, filtros que animan la entrada y salida, barra de progreso de lectura, encabezado que se oculta al bajar.
- **Una sección con datos que sorprenda** (aquí "El mar hoy", con API real y respaldo de ejemplo): da vida y utilidad real al sitio.
- **Cierre de conversión:** reserva o pedido que termina en **WhatsApp** con el mensaje ya escrito.

## 3. Reglas de calidad que se aplicaron (repetirlas siempre)
1. **Probar en navegador real** (Playwright) en computador (1280x800) y celular (390x800): sin errores de consola, sin desborde horizontal, con capturas revisadas.
2. **Respetar `prefers-reduced-motion`:** sin scroll suave, sin animaciones, sin galería anclada y sin video (queda el poster).
3. **Pausar lo pesado fuera de pantalla** (video, canvas) y no cargar video con ahorro de datos.
4. **Accesibilidad:** foco visible, `aria-expanded` en el menú, `<dialog>` nativo para ventanas, etiquetas en botones con iconos.
5. **Datos honestos:** lo inventado se marca "de ejemplo" (precios, WhatsApp, horarios); los datos de respaldo se etiquetan ("Datos de ejemplo"); sin cifras ni testimonios falsos presentados como reales.
6. **Créditos y licencias:** el video de stock gratuito (Freepik) pide crédito en el pie; las fotos de IA se declaran como tal.
7. **Móvil de verdad:** menú a pantalla completa, galería que se desliza con el dedo, tarjetas en una columna.

## 4. Trampas que ya aparecieron (evitarlas)
- **`backdrop-filter` o `transform` en un contenedor** lo vuelve el "padre" de sus hijos `position:fixed` y rompe el menú móvil. Solución: poner el desenfoque en un `::before` y no animar `transform` del encabezado.
- **GSAP `from()` en un elemento que ya tiene `transform` por CSS** pisa el estilo. Animar solo los hijos.
- **Dividir texto en letras** debe entender `<br>`, `<em>` y `<span>`, y pegar el punto final a la última palabra para que no caiga solo a otra línea.
- **IA generando texto en imágenes:** inventa letras. Pedir objetos lisos "sin texto" y poner los rótulos como texto de la página.
- **Quitar fondos:** si el servicio gratuito se agota, el recorte propio con Python (OpenCV/GrabCut) sirve, pero hay que revisar los bordes y las sombras.
- **Descargar con `curl` en segundo plano después de un `cd`** puede guardar el archivo en otra carpeta; usar rutas absolutas.

## 5. Flujo de trabajo que funcionó
1. Pensar el **concepto** (una frase) y la paleta antes de escribir código.
2. Construir con datos de ejemplo en `CFG` y las listas, arriba de `app.js`.
3. Probar y mirar las capturas **antes** de publicar; corregir lo que se vea mal.
4. Escribir `LEEME.md` (qué cambiar, créditos, advertencias).
5. Publicar para verla y subir a GitHub en un repositorio por maqueta.
