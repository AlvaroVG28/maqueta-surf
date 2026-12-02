/* ===== Datos: cambia aquí (precios y número de WhatsApp son de ejemplo) ===== */
const CFG = { nombre: "Marea Brava", wa: "573001234567", tz: "America/Bogota" };
const sessions = [
 {name:'Primera espuma',level:'Iniciación',img:'inicio',alt:'Surfistas con sus tablas en la playa',time:'2 HORAS',place:'Playa Guachalito',price:90000,description:'Descubre el equilibrio sobre la tabla y aprende a levantarte en la espuma. La sesión comienza en la arena, con tiempo para practicar la postura antes de entrar al agua.'},
 {name:'Sobre la pared',level:'Intermedio',img:'ola',alt:'Surfista recorriendo la pared de una ola',time:'3 HORAS',place:'Costa de Nuquí',price:120000,description:'Una sesión pensada para quienes ya se ponen de pie. Explora la lectura de la rompiente, la entrada en diagonal y los primeros giros sobre la pared de la ola.'},
 {name:'Rumbo a Cabo Corrientes',level:'Aventura',img:'costa',alt:'Costa selvática junto al océano Pacífico',time:'DÍA COMPLETO',place:'Cabo Corrientes',price:250000,description:'Imagina una jornada entre playas de selva y pequeñas ensenadas. El recorrido alterna exploración de costa, pausas en la arena y surf según las condiciones del mar.'}
];
// Playas para el reporte del mar (coordenadas aproximadas)
const SPOTS = [
 {id:'guachalito',n:'Guachalito',lat:5.58,lon:-77.37},
 {id:'nuqui',n:'Nuquí',lat:5.70,lon:-77.27},
 {id:'cabo',n:'Cabo Corrientes',lat:5.50,lon:-77.55}
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => '$' + n.toLocaleString('es-CO');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const icon = (n, c = 'icon') => `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const hasGsap = !!(window.gsap && window.ScrollTrigger);
if (hasGsap) gsap.registerPlugin(ScrollTrigger);

const dialog = $('#detail'), content = $('#dialog-content');
$('#ticker').innerHTML = Array.from({length:6}, () => '<span>SURF DEL PACÍFICO <b>✳</b> NUQUÍ, COLOMBIA <b>✳</b> SAL EN LA PIEL <b>✳</b></span>').join('');

/* ===== Scroll suave (Lenis) sincronizado con GSAP ===== */
let lenis = null;
if (window.Lenis && !reduce) {
  lenis = new Lenis({ lerp: .09, wheelMultiplier: 1 });
  if (hasGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
}
const goTo = (target, o = {}) => lenis ? lenis.scrollTo(target, { offset: -64, duration: 1.4, ...o }) : (typeof target === 'number' ? scrollTo({ top: target }) : target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.getAttribute('href'); if (id.length > 1) { const el = $(id); if (el) { e.preventDefault(); closeMenu(); goTo(el); } } else if (id === '#top') { e.preventDefault(); goTo(0); } }));
$('#toTop').onclick = () => goTo(0);

/* ===== Encabezado: se oscurece, se oculta al bajar, menú móvil, sección activa ===== */
const hd = $('.hd'), nav = $('#nav'), burger = $('#burger');
let lastY = 0;
const onScroll = () => {
  const y = scrollY; hd.classList.toggle('solid', y > 40);
  hd.classList.toggle('hide', y > lastY + 4 && y > 500 && !nav.classList.contains('open')); if (y < lastY - 4) hd.classList.remove('hide'); lastY = y;
  const h = document.documentElement.scrollHeight - innerHeight; $('.progress i').style.transform = `scaleX(${h > 0 ? y / h : 0})`;
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
function closeMenu(){ nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.innerHTML = icon('menu'); lenis && lenis.start(); }
burger.onclick = () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); burger.innerHTML = icon(o ? 'x' : 'menu'); o ? lenis && lenis.stop() : lenis && lenis.start(); };
nav.addEventListener('click', e => { if (e.target.closest('button')) closeMenu(); });
const sec = ['sesiones', 'mar', 'dia'];
if (hasGsap) sec.forEach(id => ScrollTrigger.create({ trigger: '#' + id, start: 'top 55%', end: 'bottom 55%', onToggle: s => $$('.nav a').forEach(a => a.classList.toggle('on', s.isActive && a.getAttribute('href') === '#' + id)) }));

/* ===== Video de fondo del hero (se pausa si el usuario pide menos movimiento o ahorra datos) ===== */
(function heroVideo(){
  const v = $('#heroVideo'), saver = navigator.connection && navigator.connection.saveData;
  if (!v || reduce || saver) { v && v.remove(); return; }
  v.addEventListener('playing', () => v.classList.add('on'), { once: true });
  v.addEventListener('error', () => v.remove(), true);
  const go = () => v.play().catch(() => {}); go();
  new IntersectionObserver(es => es[0].isIntersecting ? go() : v.pause()).observe($('.hero'));
  document.addEventListener('visibilitychange', () => document.hidden ? v.pause() : go());
})();

/* ===== Olas animadas al pie del hero (canvas) ===== */
(function waves(){
  const cv = $('#swell'), ctx = cv.getContext('2d'); let W, H, dpr, mx = .5, boost = 0, t = 0, run = true;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth; }, { passive: true });
  addEventListener('scroll', () => { boost = Math.min(1, boost + .06); }, { passive: true });
  new IntersectionObserver(es => run = es[0].isIntersecting).observe(cv);
  const layers = [{ c: 'rgba(215,250,84,.16)', a: .55, f: 1.1, s: .7, o: .55 }, { c: 'rgba(39,198,180,.30)', a: .45, f: 1.6, s: -.9, o: .72 }, { c: '#d7fa54', a: .22, f: 2.2, s: 1.2, o: .93 }];
  const draw = () => {
    if (run) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); boost *= .96;
      layers.forEach((l, i) => {
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 8) { const k = x / W, y = H * l.o - (Math.sin(k * Math.PI * 2 * l.f + t * l.s + mx * 2) * H * .09 * (1 + boost * 1.6) + Math.sin(k * Math.PI * 5 * l.f - t * l.s * 1.3) * H * .03) * (l.a + .5); ctx.lineTo(x, y); }
        ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = l.c; ctx.fill();
      });
      t += .018;
    }
    reduce ? 0 : requestAnimationFrame(draw);
  };
  reduce ? (t = 1, draw()) : draw();
})();

/* ===== Titulares: letras que suben al cargar y al entrar en pantalla ===== */
function splitLetters(el){
  const wrap = txt => txt.split(' ').map(w => w ? `<span class="w">${[...w].map(c => `<span class="ch">${c}</span>`).join('')}</span>` : '').join(' ');
  const out = [];
  el.innerHTML.split(/(<br\s*\/?>|<em>.*?<\/em>|<span>.*?<\/span>)/g).forEach(part => {
    if (!part) return;
    if (/^<br/.test(part)) return out.push(part);
    const m = /^<(em|span)>(.*)<\/\1>$/.exec(part);
    if (m && m[2].length <= 1 && out.length && /<\/span>$/.test(out[out.length - 1])) out[out.length - 1] = out[out.length - 1].replace(/<\/span>$/, `<span class="ch"><${m[1]}>${m[2]}</${m[1]}></span></span>`); // el punto va pegado a la última palabra
    else out.push(m ? `<${m[1]}>${wrap(m[2])}</${m[1]}>` : wrap(part));
  });
  el.innerHTML = out.join('');
}
if (hasGsap && !reduce) {
  const h1 = $('#h1'); splitLetters(h1);
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('.location', { y: 20, opacity: 0, duration: .7 }, .1)
    .from('#h1 .ch', { yPercent: 115, rotate: 8, opacity: 0, duration: 1.1, stagger: .035 }, .2)
    .from('.lead', { y: 24, opacity: 0, duration: .8 }, .8)
    .from('.cta > *', { y: 24, opacity: 0, duration: .7, stagger: .1 }, .95)
    .from('.hero-foot,.sound', { opacity: 0, duration: .8 }, 1.2)
    .from('.brand,.nav > *,.book,.burger', { y: -24, opacity: 0, duration: .8, stagger: .08, ease: 'power3.out' }, .2);
  // parallax de la foto y salida del texto
  gsap.to('#heroPhoto', { yPercent: 14, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-content', { yPercent: -14, opacity: .25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true } });
  // títulos de sección
  $$('[data-split]').forEach(h => { splitLetters(h); $$('.ch', h).forEach(c => c.style.display = 'inline-block'); $$('.w', h).forEach(w => w.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding:.04em .04em .12em;margin:-.04em -.04em -.12em'); gsap.from($$('.ch', h), { yPercent: 110, duration: .9, ease: 'power4.out', stagger: .03, scrollTrigger: { trigger: h, start: 'top 88%' } }); });
  // botón principal magnético
  $$('.primary,.book').forEach(b => { const mx = gsap.quickTo(b, 'x', { duration: .4, ease: 'power3' }), my = gsap.quickTo(b, 'y', { duration: .4, ease: 'power3' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .22); my((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', () => { mx(0); my(0); }); });
}

/* ===== Tarjetas de sesiones ===== */
const cardsEl = $('#cards');
cardsEl.innerHTML = sessions.map((s, i) => `<button class="card" data-session="${i}" data-level="${s.level}"><div class="frame"><img src="assets/${s.img}.webp" alt="${s.alt}" loading="lazy"><span class="level">${s.level.toUpperCase()}</span><span class="price">${money(s.price)}</span></div><div class="card-info"><span class="meta"><span>${icon('clock')}${s.time}</span><span>${icon('map-pin')}${s.place}</span></span><h3>${s.name}</h3><p>${s.description.split('.')[0]}.</p><span class="more">Ver sesión ${icon('arrow-up-right')}</span></div></button>`).join('');
$$('[data-filter]').forEach(b => b.onclick = () => {
  $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b));
  const f = b.dataset.filter, cs = $$('.card');
  const apply = () => cs.forEach(c => c.hidden = f !== 'Todas' && c.dataset.level !== f);
  if (hasGsap && !reduce) { gsap.to(cs, { opacity: 0, y: 14, duration: .2, onComplete: () => { apply(); gsap.fromTo(cs.filter(c => !c.hidden), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .5, stagger: .08, ease: 'power3.out' }); ScrollTrigger.refresh(); } }); } else apply();
});
if (hasGsap && !reduce) {
  gsap.from('.card', { y: 70, opacity: 0, duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '#cards', start: 'top 85%' } });
  $$('.card').forEach(card => { // inclinación 3D y parallax de la foto
    const rx = gsap.quickTo(card, 'rotationX', { duration: .5, ease: 'power3' }), ry = gsap.quickTo(card, 'rotationY', { duration: .5, ease: 'power3' }), img = $('img', card), ix = gsap.quickTo(img, 'x', { duration: .6 }), iy = gsap.quickTo(img, 'y', { duration: .6 });
    card.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; ry(px * 8); rx(-py * 8); ix(-px * 18); iy(-py * 14); });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); ix(0); iy(0); });
    gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ===== El mar hoy: datos reales (Open-Meteo) con respaldo de ejemplo ===== */
const sea = { spot: SPOTS[0], data: null };
$('#spots').innerHTML = SPOTS.map((s, i) => `<button aria-pressed="${i === 0}" data-spot="${s.id}">${s.n}</button>`).join('');
const dirTxt = d => ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'][Math.round(((d % 360) + 360) % 360 / 45) % 8];
const hr = h => { const x = ((Math.floor(h) % 24) + 24) % 24; return (x % 12 || 12) + (x < 12 ? ' am' : ' pm'); };
function demoData(spot){ // datos de ejemplo, deterministas por playa
  const seed = spot.id.length, base = new Date(), h0 = base.getHours(), out = { time: [], h: [], p: [], d: [], t: [], demo: true };
  for (let i = 0; i < 48; i++) { const hh = (h0 + i) % 24; out.time.push(hh); out.h.push(+(0.95 + seed * .05 + .45 * Math.sin((i + seed) / 3.8) + .2 * Math.sin(i / 1.7)).toFixed(2)); out.p.push(+(11 + 2 * Math.sin(i / 9 + seed)).toFixed(1)); out.d.push(230 + 20 * Math.sin(i / 11)); out.t.push(+(28.2 + .3 * Math.sin(i / 8)).toFixed(1)); }
  return out;
}
async function loadSea(spot){
  const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${spot.lat}&longitude=${spot.lon}&hourly=wave_height,wave_period,wave_direction,sea_surface_temperature&timezone=${encodeURIComponent(CFG.tz)}&forecast_days=2`;
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(url, { signal: ctl.signal }); clearTimeout(to); if (!r.ok) throw 0; const j = await r.json(), H = j.hourly;
    if (!H || !H.wave_height || H.wave_height.every(v => v == null)) throw 0;
    const nowStr = new Date().toLocaleString('sv-SE', { timeZone: CFG.tz }).slice(0, 13).replace(' ', 'T'); let i0 = H.time.findIndex(t => t.startsWith(nowStr)); if (i0 < 0) i0 = 0;
    const sl = a => a.slice(i0, i0 + 25);
    return { time: sl(H.time).map(t => +t.slice(11, 13)), h: sl(H.wave_height), p: sl(H.wave_period), d: sl(H.wave_direction), t: sl(H.sea_surface_temperature), demo: false };
  } catch { const d = demoData(spot); Object.keys(d).forEach(k => Array.isArray(d[k]) && (d[k] = d[k].slice(0, 25))); return d; }
}
function veredicto(h){ if (h == null) return 'Sin datos por ahora.'; if (h < .6) return 'Mar muy tranquilo: casi sin olas hoy.'; if (h < 1.1) return 'Olas suaves: ideal para iniciación y para tomarse el tiempo.'; if (h < 1.7) return 'Buen tamaño para nivel intermedio. Los principiantes, con guía.'; return 'Mar grande: solo para experimentados y con guía local.'; }
function drawSea(d){
  const n = d.h.length, W = 640, Hh = 200, pl = 36, pb = 28, pt = 10, max = Math.max(2, Math.ceil(Math.max(...d.h.filter(v => v != null)) * 1.15)), X = i => pl + i * (W - pl - 10) / (n - 1), Y = v => pt + (Hh - pt - pb) * (1 - v / max);
  const pts = d.h.map((v, i) => [X(i), Y(v ?? 0)]), path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  // mejor ventana: 3 horas de luz con altura 0,5–1,7 y mayor periodo
  let best = null, sc = -1; for (let i = 0; i + 3 <= n; i++) { const hs = d.time.slice(i, i + 3); if (hs.some(h => h < 6 || h > 17)) continue; const ah = d.h.slice(i, i + 3).reduce((a, b) => a + (b ?? 0), 0) / 3, ap = d.p.slice(i, i + 3).reduce((a, b) => a + (b ?? 0), 0) / 3; const s = ap - Math.abs(ah - 1.1) * 4; if (ah >= .4 && ah <= 1.9 && s > sc) { sc = s; best = i; } }
  let g = `<defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d7fa54" stop-opacity=".45"/><stop offset="1" stop-color="#d7fa54" stop-opacity="0"/></linearGradient></defs>`;
  for (let v = 0; v <= max; v += max > 3 ? 1 : .5) g += `<line class="grid" x1="${pl}" x2="${W - 10}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="0" y="${Y(v) + 4}">${v}m</text>`;
  if (best !== null) g += `<rect class="best" x="${X(best)}" y="${pt}" width="${X(best + 2) - X(best)}" height="${Hh - pt - pb}" rx="6"/>`;
  g += `<path class="area" d="${path} L${X(n - 1)} ${Hh - pb} L${X(0)} ${Hh - pb}Z"/><path class="line" id="seaLine" d="${path}"/>`;
  d.time.forEach((h, i) => { if (i % 6 === 0) g += `<text class="ax" x="${X(i) - 12}" y="${Hh - 6}">${hr(h)}</text>`; });
  g += `<line class="now" x1="${X(0)}" x2="${X(0)}" y1="${pt}" y2="${Hh - pb}"/><circle class="dot" cx="${X(0)}" cy="${Y(d.h[0] ?? 0)}" r="5"/>`;
  $('#chart').innerHTML = g; return best === null ? null : [d.time[best], d.time[best + 3 - 1] + 1];
}
function countTo(el, v, dec = 1, suf = ''){ if (!hasGsap || reduce) { el.textContent = v.toFixed(dec) + suf; return; } const o = { v: 0 }; gsap.to(o, { v, duration: 1.2, ease: 'power3.out', onUpdate: () => el.textContent = o.v.toFixed(dec) + suf }); }
async function renderSea(){
  const b = $('#seaBadge'); b.className = 'badge'; $('span', b).textContent = 'Cargando…';
  const d = await loadSea(sea.spot); sea.data = d; const h = d.h[0], p = d.p[0], dir = d.d[0], tp = d.t[0];
  b.className = 'badge ' + (d.demo ? 'demo' : 'live'); $('span', b).textContent = d.demo ? 'Datos de ejemplo' : 'En vivo · Open-Meteo';
  countTo($('#hNow'), h ?? 0, 1); $('#pNow').textContent = p != null ? Math.round(p) + ' s' : '–';
  $('#dNow').textContent = dir != null ? dirTxt(dir) : '–'; $('#compass').style.transform = `rotate(${((dir ?? 0) + 180 - 0) % 360 - 0 - 0}deg)`;
  $('#tNow').textContent = tp != null ? Math.round(tp) + ' °C' : '–';
  $('#verdict').textContent = veredicto(h); const w = drawSea(d);
  $('#wNow').textContent = w ? `${hr(w[0])} – ${hr(w[1])}` : 'Mañana temprano';
  $('#seaNote').textContent = d.demo ? 'No se pudo consultar el mar en vivo; se muestran valores de ejemplo. Condiciones reales: pregunta siempre a tu guía antes de entrar.' : 'Pronóstico de oleaje del modelo marino de Open-Meteo para la zona (resolución aproximada). Pregunta siempre a tu guía local antes de entrar al agua.';
  const line = $('#seaLine'); if (hasGsap && !reduce && line.getTotalLength) { const L = line.getTotalLength(); gsap.fromTo(line, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.out' }); }
}
$('#spots').addEventListener('click', e => { const b = e.target.closest('[data-spot]'); if (!b) return; sea.spot = SPOTS.find(s => s.id === b.dataset.spot); $$('#spots button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderSea(); });
let seaLoaded = false;
new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !seaLoaded) { seaLoaded = true; renderSea(); o.disconnect(); } }, { rootMargin: '200px' }).observe($('#mar'));
if (hasGsap && !reduce) gsap.from('.sea-card,.stat', { y: 50, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.sea-grid', start: 'top 85%' } });

/* ===== Un día en el club: línea que se dibuja y pasos que se encienden ===== */
const steps = $('#steps'); steps.insertAdjacentHTML('afterbegin', '<i class="line" aria-hidden="true"></i>');
const stepLis = $$('li', steps);
if (hasGsap && !reduce) {
  gsap.to('.steps .line', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: steps, start: 'top 70%', end: 'bottom 70%', scrub: true } });
  stepLis.forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 68%', onEnter: () => li.classList.add('on'), onLeaveBack: () => li.classList.remove('on') }));
} else stepLis.forEach(li => li.classList.add('on'));

/* ===== Galería horizontal anclada (solo en pantallas anchas) ===== */
if (hasGsap && !reduce) {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const track = $('#hgalTrack'), dist = () => track.scrollWidth - innerWidth;
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#galeria', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true } });
    $$('.hgal img').forEach(im => gsap.to(im, { scale: 1, ease: 'none', scrollTrigger: { trigger: im.parentNode, containerAnimation: gsap.getTweensOf(track)[0], start: 'left 90%', end: 'right 30%', scrub: true } }));
  });
  mm.add('(max-width: 899px)', () => { $('#galeria').style.overflowX = 'auto'; return () => { $('#galeria').style.overflowX = ''; }; });
} else { $('#galeria').style.overflowX = 'auto'; }
if (hasGsap && !reduce) gsap.from('.finale > *', { y: 50, opacity: 0, duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.finale', start: 'top 75%' } });

/* ===== Ventanas (detalle, club, bitácora, reservas) ===== */
function show(label, title, body, img){
  content.innerHTML = (img ? `<img class="modal-img" alt="" src="assets/${img}.webp">` : '') + `<div class="modal-body"><div class="kicker"><i></i>${label}</div><h2 class="modal-title">${title}</h2>${body}</div>`;
  if (!dialog.open) { dialog.showModal(); lenis && lenis.stop(); }
  dialog.scrollTop = 0;
}
dialog.addEventListener('close', () => lenis && lenis.start());
function sessionDetail(i){
  const s = sessions[i];
  show(s.level.toUpperCase(), s.name, `<p class="meta" style="margin-top:12px">${s.time} · ${s.place} · ${money(s.price)} por persona</p><p>${s.description}</p><button class="primary" id="choose">${icon('calendar-days')} Reservar esta sesión</button>`, s.img);
  $('#choose').onclick = () => plan(i);
}
function plan(index = 0){
  const date = new Date(), localDay = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  let saved; try { saved = JSON.parse(localStorage.getItem('marea-plan')); } catch {}
  let pax = clamp(+saved?.pax || 2, 1, 12);
  show('RESERVA', 'Planea tu sesión', `<p>Elige sesión y fecha. Al enviar se abre WhatsApp con tu solicitud y te confirmamos según el mar. <em style="opacity:.65">(Precios de ejemplo)</em></p>
   <form novalidate><label for="session">Sesión</label><select id="session">${sessions.map((s, i) => `<option value="${i}">${s.name} · ${money(s.price)}</option>`).join('')}</select>
   <label for="date">Fecha ideal</label><input type="date" id="date" min="${localDay}" required>
   <label>Personas</label><div class="stepper"><button type="button" id="pm" aria-label="Menos personas">−</button><b id="pax" aria-live="polite">${pax}</b><button type="button" id="pp" aria-label="Más personas">+</button></div>
   <label for="nombre">Tu nombre</label><input id="nombre" autocomplete="name" value="${(saved?.nombre || '').replace(/"/g, '')}">
   <div class="total"><span>Total estimado</span><b id="tot">$0</b></div><div class="err" id="err" role="alert"></div>
   <button class="primary" type="submit">${icon('message-circle')} Enviar por WhatsApp</button><button class="ghost" type="button" id="savebtn">Solo guardar mi plan</button></form>`);
  $('#session').value = index ?? (sessions[saved?.index] ? saved.index : 0);
  $('#date').value = saved?.date >= localDay ? saved.date : localDay;
  const total = () => { $('#pax').textContent = pax; $('#tot').textContent = money(sessions[+$('#session').value].price * pax); }; total();
  $('#session').onchange = total; $('#pm').onclick = () => { pax = Math.max(1, pax - 1); total(); }; $('#pp').onclick = () => { pax = Math.min(12, pax + 1); total(); };
  const guardar = () => { try { localStorage.setItem('marea-plan', JSON.stringify({ index: +$('#session').value, date: $('#date').value, pax, nombre: $('#nombre').value.trim() })); return true; } catch { return false; } };
  const fechaTxt = () => new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(new Date($('#date').value + 'T12:00:00'));
  $('#savebtn').onclick = () => { const s = sessions[+$('#session').value], ok = guardar(); show('TU PLAN PERSONAL', ok ? 'Plan guardado' : 'Tu sesión', `<p><strong>${s.name}</strong><br>${fechaTxt()} · ${s.place} · ${pax} ${pax === 1 ? 'persona' : 'personas'}</p><p>${ok ? 'Puedes volver a editarlo desde «Reservar».' : 'Tu navegador permite consultar el plan durante esta visita.'} Este itinerario es ilustrativo.</p><button class="primary" id="done">${icon('check')} Listo</button>`, s.img); $('#done').onclick = () => dialog.close(); };
  $('form').onsubmit = e => {
    e.preventDefault(); if (!$('#nombre').value.trim()) { $('#err').textContent = 'Escribe tu nombre para la reserva.'; $('#nombre').focus(); return; } if (!$('#date').value) { $('#err').textContent = 'Elige una fecha.'; return; }
    const s = sessions[+$('#session').value]; guardar();
    const msg = `Hola ${CFG.nombre}, soy ${$('#nombre').value.trim()}. Quiero reservar:\n• Sesión: ${s.name} (${s.level})\n• Fecha: ${fechaTxt()}\n• Personas: ${pax}\n• Total estimado: ${money(s.price * pax)}`;
    window.open(`https://wa.me/${CFG.wa}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'); dialog.close();
  };
}
$$('[data-plan]').forEach(b => b.onclick = () => plan(null));
$$('[data-session]').forEach(b => b.onclick = () => sessionDetail(+b.dataset.session));
$$('[data-page]').forEach(b => b.onclick = () => {
  if (b.dataset.page === 'club') show('EL CLUB', 'Entre selva y mar', '<p>Marea Brava es un club imaginario inspirado en Nuquí, en el Chocó colombiano. Su punto de encuentro es la orilla, donde se dejan las tablas, se mira el oleaje y se decide el ritmo del día.</p><p>Las sesiones y la fotografía recrean ese encuentro con el Pacífico. Las imágenes fueron generadas con IA.</p>', 'inicio');
  else show('BITÁCORA', 'Notas de la orilla', `<details open><summary>Antes de entrar al agua</summary><p>Observa dónde rompen las series y conversa con un guía local sobre las corrientes y la marea. En una costa nueva, la primera lectura se hace desde la arena.</p></details><details><summary>Qué llevar a la playa</summary><p>Una camiseta de manga larga para el agua, protección solar, agua potable y una bolsa seca para proteger tus cosas de la lluvia.</p></details><details><summary>Cuando baja la marea</summary><p>Camina por la arena húmeda y mira los dibujos que dejan los canales de agua. Deja conchas, piedras y animales donde los encuentres.</p></details><details><summary>Cómo leer el reporte del mar</summary><p>La altura indica el tamaño de la ola; el periodo (segundos entre olas) indica su fuerza: a más periodo, más energía. Con olas de hasta 1 m suele ser un buen día de iniciación.</p></details>`, 'costa');
});
$('.close').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } };

/* ===== Sonido del mar (generado en el navegador) ===== */
let ocean;
$('#sound').onclick = async function(){
  this.disabled = true;
  try {
    if (ocean) { await ocean.close(); ocean = null; this.setAttribute('aria-pressed', 'false'); this.lastElementChild.textContent = 'Sonido del mar'; return; }
    ocean = new AudioContext(); await ocean.resume();
    const n = ocean.sampleRate * 6, buffer = ocean.createBuffer(1, n, ocean.sampleRate), samples = buffer.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { last = (last + .04 * (Math.random() * 2 - 1)) / 1.02; samples[i] = last * 3; }
    const src = ocean.createBufferSource(), gain = ocean.createGain(), lfo = ocean.createOscillator(), depth = ocean.createGain();
    src.buffer = buffer; src.loop = true; gain.gain.value = .35; lfo.frequency.value = .12; depth.gain.value = .25; lfo.connect(depth).connect(gain.gain); src.connect(gain).connect(ocean.destination); src.start(); lfo.start();
    this.setAttribute('aria-pressed', 'true'); this.lastElementChild.textContent = 'Silenciar mar';
  } catch { if (ocean) await ocean.close().catch(() => {}); ocean = null; this.lastElementChild.textContent = 'Audio no disponible'; } finally { this.disabled = false; }
};
