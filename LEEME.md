# Marea Brava · Surf Club (Nuquí, Colombia)

Sitio estático de una sola página: abre `index.html` en el navegador. Todo está dentro del repositorio (no depende de CDN ni de internet para cargar), salvo el reporte del mar en vivo.

## Qué incluye
- **Hero** con **video de fondo** (18 s en bucle: surfista visto desde arriba y la costa tropical; 4.8 MB, sin sonido; hay versión `.webm` y `.mp4`), con parallax, titular que sube letra por letra, olas animadas en canvas que reaccionan al mouse y al scroll, y botón de **sonido del mar** (generado en el navegador).
- **Sesiones** (filtros animados, tarjetas con inclinación 3D, precios de ejemplo y ventana de detalle).
- **El mar hoy:** altura de ola, periodo, dirección (con brújula), temperatura del agua, gráfica de 24 h y **mejor ventana** del día para surfear, por playa (Guachalito, Nuquí, Cabo Corrientes). Usa la API gratuita de [Open-Meteo Marine](https://open-meteo.com/en/docs/marine-weather-api) (sin llave). Si no hay internet o la API falla, muestra **datos de ejemplo** y lo indica con una etiqueta naranja ("Datos de ejemplo"); con datos reales dice "En vivo".
- **Un día en el club:** línea de tiempo que se dibuja al hacer scroll.
- **Galería horizontal** anclada (en pantallas anchas; en celular se desliza con el dedo).
- **Reservas:** elige sesión, fecha, personas y nombre; calcula el total y abre **WhatsApp** con el mensaje listo. También puede solo guardar el plan en el navegador.
- Menú móvil, barra de progreso de lectura, encabezado que se oculta al bajar.

## Librerías (copiadas en `vendor/`, versiones de npm)
- [GSAP](https://gsap.com) + ScrollTrigger: animaciones y efectos de scroll.
- [Lenis](https://lenis.darkroom.engineering): scroll suave.
- Iconos [Lucide](https://lucide.dev) (incrustados como sprite SVG en `index.html`).
- Fuentes en `fonts/` (vía Fontsource): Anton, Barlow, Barlow Condensed y Caveat Brush.

## Qué cambiar
En `app.js`, arriba: `CFG` (nombre, **WhatsApp**), `sessions` (textos y **precios de ejemplo**) y `SPOTS` (playas y coordenadas). Colores en `:root` de `style.css`.

## Imágenes y video
Las 4 fotos de `assets/` fueron generadas con IA. El club es imaginario.
El video del hero (`assets/hero-video.*`) son dos tomas de stock de [Freepik](https://www.freepik.com) (licencia gratuita, **requiere dar crédito**; el crédito está en el pie de página), unidas y comprimidas. Para usar tu propio video, reemplaza `hero-video.mp4` y `hero-video.webm` (recomendado 1280x720, sin audio, menos de 8 MB) y `hero-poster.jpg`. El video se pausa fuera de pantalla, y no se carga si el usuario pide reducir movimiento o activa el ahorro de datos (queda la foto).

## Importante
- El pronóstico de oleaje es del modelo de Open-Meteo (resolución aproximada, ~5 km); **no sustituye** la lectura del mar de un guía local.
- Los precios, el número de WhatsApp y el horario del día son de ejemplo.

## Accesibilidad
Foco visible, menú con `aria-expanded`, ventanas con `<dialog>` (Escape las cierra) y se respeta "reducir movimiento" (sin scroll suave, sin animaciones y sin galería anclada).
