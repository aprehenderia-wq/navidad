const $ = id => document.getElementById(id);
const carta = $('carta'), cielo = $('cielo'), bomb = $('bombillos');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FIRMA = 'Feliz Navidad. Con cariño, Amelia';
const SALUDOS = [
  'Que en su casa nunca falte el café chorreado ni con quién compartirlo.',
  'Que el portal le traiga paz, y la mesa, buena compañía.',
  'Que los tamales alcancen para todos, y las risas, para todo el año.',
  'Que los vientos de diciembre le traigan puras cosas buenas.',
  'Que haya luz en el corredor y cariño en la mesa.',
  'Que el año nuevo llegue como las pastoras: lleno de color.',
  'Que la Nochebuena huela a ciprés, a tamal y a familia.',
  'Que siempre haya una casa con la luz encendida esperándole.'
];
const TONOS = [['#ffd98a', '#fff3cf'], ['#ffc27a', '#ffeccb'], ['#ffe08f', '#ffffff'], ['#ffb98c', '#fff0de']];

const ESCENAS = [
  ['corredor', 'El corredor de adobe, con portal y carreta'], ['parque', 'El parque del pueblo, con la iglesia y el quiosco'],
  ['tamaleada', 'La tamaleada, con el fogón encendido'], ['cafetal', 'El cafetal en cosecha, con el volcán al fondo'],
  ['caribe', 'La Navidad en el Caribe, en una casa de madera junto al mar'], ['guanacaste', 'La Navidad en una playa de Guanacaste, con un bote iluminado']
];

/* ---------- Lo que cambia con cada nombre ---------- */
const semilla = s => { let h = 2166136261; for (const c of s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
const azar = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const arregla = s => { s = s.trim().replace(/\s+/g, ' '); return s === s.toLowerCase() || s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/ (De|Del|La|Las|Los|Y|E) /g, m => m.toLowerCase()) : s; };

/* ---------- Marimba hecha con código, sin grabaciones ---------- */
let audio, salida, mudo = false;
function abreAudio() {
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  audio ||= new A(); audio.resume();
  if (salida) salida.disconnect();
  salida = audio.createGain(); salida.gain.value = mudo ? 0 : 1; salida.connect(audio.destination);
}
function nota(midi, fuerza, cuando) {
  if (!audio) return;
  const f = 440 * 2 ** ((midi - 69) / 12), t0 = audio.currentTime + cuando;
  [[1, 1, 1.3], [3.93, .2, .22], [9.2, .05, .07]].forEach(([m, v, d]) => {
    const o = audio.createOscillator(), a = audio.createGain();
    o.frequency.value = f * m; a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(fuerza * v, t0 + .005);
    a.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(a).connect(salida); o.start(t0); o.stop(t0 + d + .05);
  });
}
// «Noche de paz» (dominio público): nota y duración en corcheas.
const NOCHE = [[67,3],[69,1],[67,2],[64,6],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[71,6],[72,4],[72,2],[67,6],[69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],[69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[77,3],[74,1],[71,2],[72,6],[76,6],[72,3],[67,1],[64,2],[67,3],[65,1],[62,2],[60,12]];
const ACORDES = [48,48,48,48,55,55,48,48,53,53,48,48,53,53,48,48,55,55,48,48,48,55,48,48];
const ESCALA = [60, 62, 64, 67, 69, 72, 74, 76, 79];

/* ---------- Escenas: la pintura de día, la de noche y sus bombillos ---------- */
const guardadas = {};
const cargaImagen = src => guardadas[src] ||= new Promise((bien, mal) => { const i = new Image(); i.onload = () => bien(src); i.onerror = () => { delete guardadas[src]; mal(); }; i.src = src; });
const cargaEscena = n => Promise.all(['dia', 'noche'].map(m => cargaImagen(`imagenes/${ESCENAS[n][0]}-${m}.jpg`)));
function capa(n, momento, clase) {
  const i = new Image(); i.alt = momento === 'noche' ? ESCENAS[n][1] : ''; i.className = clase; i.src = `imagenes/${ESCENAS[n][0]}-${momento}.jpg`;
  $('capas').append(i); i.getBoundingClientRect(); i.classList.add('ver'); return i;
}
const espera = ms => new Promise(r => setTimeout(r, ms));

/* ---------- La función ---------- */
const T = { nombre: 3.2, letra: .34 };
let vuelta = 0, F = null, inicio = 0, reloj = 0;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sube = (t, a, d) => { const x = clamp((t - a) / d, 0, 1); return x * x * (3 - 2 * x); };
let W, H, k;
function mide() {
  k = Math.min(devicePixelRatio || 1, 2); W = carta.clientWidth; H = carta.clientHeight;
  for (const c of [cielo, bomb]) { c.width = W * k; c.height = H * k; }
  if (F) compone();
}
function parte(g, texto, ancho) {
  const r = ['']; for (const p of texto.split(' ')) { const q = (r.at(-1) + ' ' + p).trim(); if (g.measureText(q).width > ancho && r.at(-1)) r.push(p); else r[r.length - 1] = q; } return r;
}
function compone() {
  const g = cielo.getContext('2d'), ancho = W - 44, alto = H * .325;
  // El nombre: en una línea, o en dos si así queda más grande.
  const cabe = lineas => { g.font = 'italic 100px Lora'; return Math.min(ancho * 100 / Math.max(...lineas.map(l => g.measureText(l).width)), alto * (lineas.length > 1 ? .29 : .46)); };
  const pal = F.nombre.split(' '); let mejor = [F.nombre], tam = cabe(mejor);
  for (let i = 1; i < pal.length; i++) { const l = [pal.slice(0, i).join(' '), pal.slice(i).join(' ')], s = cabe(l); if (s > tam * 1.1) { mejor = l; tam = s; } }
  const y0 = H * .055, chico = clamp(H * .024, 15, 24);
  F.chico = chico; F.tam = tam; F.lineas = mejor; F.y0 = y0;
  F.base = mejor.map((_, i) => y0 + chico * .9 + tam * (.95 + i * .98));
  g.font = `${chico}px Lora`; let an = Math.min(ancho, chico * 21); F.saludo = parte(g, F.texto, an);
  for (let l; an > 80 && (l = parte(g, F.texto, an -= 6)).length === F.saludo.length;) F.saludo = l; // líneas parejas
  // Bombillitos: puntos repartidos por el borde de cada letra.
  F.puntos = []; const c = document.createElement('canvas'), e = 2; c.width = W * e; c.height = H * .4 * e;
  const q = c.getContext('2d', { willReadFrequently: true }); q.scale(e, e); q.font = `italic ${tam}px Lora`; q.textAlign = 'center';
  mejor.forEach((l, i) => q.fillText(l, W / 2, F.base[i]));
  const d = q.getImageData(0, 0, c.width, c.height).data, dentro = (x, y) => d[(y * c.width + x) * 4 + 3] > 128;
  const sep = clamp(tam * .075, 3.4, 8), celdas = new Map(), r = azar(F.sem ^ 77);
  for (let y = 1; y < c.height - 1; y++) for (let x = 1; x < c.width - 1; x++) {
    if (!dentro(x, y) || (dentro(x - 1, y) && dentro(x + 1, y) && dentro(x, y - 1) && dentro(x, y + 1))) continue;
    const px = x / e, py = y / e, cx = Math.floor(px / sep), cy = Math.floor(py / sep); let libre = true;
    for (let a = -1; a < 2 && libre; a++) for (let b = -1; b < 2; b++) { const o = celdas.get((cx + a) + ',' + (cy + b)); if (o && Math.hypot(o.x - px, o.y - py) < sep) { libre = false; break; } }
    if (libre) { const p = { x: px, y: py, f: r() * 6.3, v: 1 + r() * 2 }; celdas.set(cx + ',' + cy, p); F.puntos.push(p); }
  }
  // Cuándo se enciende cada letra: avanza de izquierda a derecha, línea por línea.
  g.font = `italic ${tam}px Lora`; F.tramos = []; let n = 0;
  mejor.forEach((l, i) => { const w = g.measureText(l).width; [...l].forEach((ch, j) => { const izq = W / 2 - w / 2 + g.measureText([...l].slice(0, j).join('')).width; F.tramos.push({ linea: i, x: izq, n: ch === ' ' ? n : n++ }); }); });
  for (const p of F.puntos) { const li = mejor.length > 1 && p.y > F.base[0] + tam * .27 ? 1 : 0; let t = F.tramos.find(t => t.linea === li); for (const s of F.tramos) if (s.linea === li && s.x <= p.x) t = s; p.t = T.nombre + t.n * T.letra + (p.f / 6.3) * .3; }
}
const sprites = {};
function brillo(color) {
  if (sprites[color]) return sprites[color];
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, '#fff'); d.addColorStop(.12, color); d.addColorStop(.35, color + '55'); d.addColorStop(1, color + '00'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return sprites[color] = c;
}
const punto = (g, s, x, y, r, a) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(s, x - r, y - r, r * 2, r * 2); };
function dibuja(t) {
  const g = cielo.getContext('2d'), b = bomb.getContext('2d');
  for (const x of [g, b]) { x.setTransform(k, 0, 0, k, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); }
  if (!F) return;
  const [tono, claro] = F.tono, fin = T.nombre + F.letras * T.letra + .4, s = brillo(tono), blanca = brillo('#dfe8ff');
  g.globalCompositeOperation = b.globalCompositeOperation = 'lighter';
  for (const e of F.estrellas) punto(g, blanca, e.x * W, e.y * H, e.r, sube(t, 1.5 + e.f / 3, 2) * (.55 + .45 * Math.sin(t * e.v + e.f)) * (e.y > .06 && e.y < .33 ? .45 : .9));
  // Los bombillos del corredor, uno por uno.
  const esc = Math.max(W / 9, H / 16), iw = esc * 9, ih = esc * 16, ox = (W - iw) / 2, oy = (H - ih) / 2;
  const luces = LUCES[ESCENAS[F.escena][0]], te = t - F.desde;
  luces.forEach(([x, y], i) => { const a = sube(te, 1 + i / luces.length * 3, .35); punto(b, s, ox + x * iw, oy + y * ih, iw * .028, a * (.5 + .22 * Math.sin(t * (1 + i % 5 * .35) + i * 1.7))); });
  for (const l of F.luciernagas) { const x = l.x + Math.sin(t * l.v * .5 + l.f) * .06, y = l.y + Math.cos(t * l.v * .37 + l.f * 2) * .02; punto(b, brillo('#e9ff9a'), ox + x * iw, oy + y * ih, iw * .013, sube(t, 5 + l.f / 2, 2) * Math.max(0, Math.sin(t * l.v + l.f))); }
  // Encabezado, nombre y saludo.
  g.globalCompositeOperation = 'source-over'; g.textAlign = 'center'; g.fillStyle = '#fff6e2';
  g.globalAlpha = sube(t, 2.2, 1.2); g.font = `italic ${F.chico * 1.1}px Lora`; g.fillText('La Navidad de', W / 2, F.y0 + F.chico * .7);
  g.font = `italic ${F.tam}px Lora`;
  F.lineas.forEach((l, i) => {
    const w = g.measureText(l).width, tr = F.tramos.filter(q => q.linea === i), izq = W / 2 - w / 2; g.save(); g.textAlign = 'left';
    [...l].forEach((ch, j) => { const a = sube(t, T.nombre + tr[j].n * T.letra, .7); if (!a) return; g.globalAlpha = a * .92; g.fillStyle = claro; g.shadowColor = tono; g.shadowBlur = F.tam * .32 * k; g.fillText(ch, tr[j].x, F.base[i]); });
    g.restore();
  });
  g.globalCompositeOperation = 'lighter';
  for (const p of F.puntos) { const u = t - p.t; if (u < 0) continue; const nace = 1 + 1.6 * Math.exp(-u * 4); punto(g, s, p.x, p.y, F.tam * .062 * nace, sube(u, 0, .15) * (.5 + .4 * Math.sin(t * p.v * 1.6 + p.f))); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff6e2'; g.shadowColor = '#050a20'; g.shadowBlur = 8 * k;
  const y = F.base.at(-1) + F.tam * .3 + F.chico * 1.15;
  g.font = `${F.chico}px Lora`; F.saludo.forEach((l, i) => { g.globalAlpha = sube(t, fin + .4 + i * .7, 1.2); g.fillText(l, W / 2, y + i * F.chico * 1.42); });
  g.globalAlpha = sube(t, fin + 2.6, 1.4); g.font = `italic ${F.chico * .95}px Lora`; g.fillText(FIRMA, W / 2, y + F.saludo.length * F.chico * 1.42 + F.chico * .35);
  g.shadowBlur = 0; g.globalAlpha = 1;
  if (t > fin + 4) carta.classList.add('lista');
}
function cuadro() { dibuja((performance.now() - inicio) / 1000); reloj = requestAnimationFrame(cuadro); }
async function enciende(bruto) {
  const nombre = arregla(bruto); if (!nombre) return;
  abreAudio(); cancelAnimationFrame(reloj);
  await Promise.all([document.fonts.load('italic 40px Lora'), document.fonts.load('20px Lora')]).catch(() => {});
  const sem = semilla(nombre), turno = ++vuelta; let escena = sem % ESCENAS.length;
  // Si la conexión es lenta, se queda con la primera pintura.
  if (!await Promise.race([cargaEscena(escena).then(() => true, () => false), espera(7000)])) escena = 0;
  if (turno !== vuelta) return;
  $('capas').replaceChildren(); if (escena) capa(escena, 'dia', '');
  capa(escena, 'noche', 'noche');
  const r = azar(sem), letras = [...nombre].filter(c => c !== ' ');
  F = { nombre, sem, escena, desde: 0, letras: letras.length, texto: SALUDOS[sem % SALUDOS.length], tono: TONOS[(sem >>> 8) % TONOS.length],
    estrellas: Array.from({ length: 90 }, () => ({ x: r(), y: r() ** 1.2 * .29, r: 1.5 + r() ** 4 * 6, f: r() * 6.3, v: .5 + r() * 1.6 })),
    luciernagas: Array.from({ length: 26 }, () => ({ x: .5 + r() * .5, y: .46 + r() * .3, f: r() * 6.3, v: .5 + r() })) };
  mide(); carta.classList.remove('lista'); carta.classList.add('encendida');
  $('oido').textContent = `La Navidad de ${nombre}. ${F.texto} ${FIRMA}.`;
  // Cada letra enciende su propia nota: cada nombre tiene su melodía.
  letras.forEach((c, i) => nota(ESCALA[semilla(c + 'x') % ESCALA.length], .26, T.nombre + i * T.letra));
  const p = .2, t0 = T.nombre + letras.length * T.letra + 1; let t = t0;
  for (const [m, d] of NOCHE) { nota(m, .24, t); t += d * p; }
  ACORDES.forEach((m, i) => [0, 7, 12].forEach((s, j) => nota(m + s, .09, t0 + (i * 6 + j * 2) * p)));
  inicio = performance.now() - (quieto ? 60000 : 0); cuadro();
}
// La pintura se va cargando mientras la persona escribe.
let pausa; $('nombre').addEventListener('input', e => { clearTimeout(pausa); pausa = setTimeout(() => { const n = arregla(e.target.value); if (n) cargaEscena(semilla(n) % ESCENAS.length).catch(() => {}); }, 350); });
$('rincon').addEventListener('click', async e => {
  const f = F, n = (f.escena + 1) % ESCENAS.length, b = e.currentTarget; b.disabled = true;
  try {
    await cargaImagen(`imagenes/${ESCENAS[n][0]}-noche.jpg`); if (F !== f) return;
    f.escena = n; f.desde = quieto ? -9 : (performance.now() - inicio) / 1000 - .6;
    const viejas = [...$('capas').children]; capa(n, 'noche', 'rapida'); setTimeout(() => viejas.forEach(v => v.remove()), 1900);
    $('oido').textContent = ESCENAS[n][1]; cargaImagen(`imagenes/${ESCENAS[(n + 1) % ESCENAS.length][0]}-noche.jpg`).catch(() => {});
  } catch { b.textContent = 'No cargó, pruebe otra vez'; setTimeout(() => b.textContent = 'Ver otro rincón', 2500); } finally { b.disabled = false; }
});
$('forma').addEventListener('submit', e => { e.preventDefault(); $('nombre').blur(); enciende($('nombre').value); });
$('otra').addEventListener('click', () => { vuelta++; cancelAnimationFrame(reloj); F = null; dibuja(0); $('capas').replaceChildren(); if (salida) salida.disconnect(); carta.classList.remove('encendida', 'lista'); $('nombre').value = ''; $('nombre').focus(); });
$('son').addEventListener('click', e => { mudo = !mudo; if (salida) salida.gain.value = mudo ? 0 : 1; e.target.textContent = mudo ? 'Con música' : 'Sin música'; });
addEventListener('resize', mide); mide();
