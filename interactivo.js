/* Sorpresas para tocar: [x, y, tamaño, efecto] en fracciones de la pintura. */
const SORPRESAS = {
  corredor: [[.47, .655, .10, 'palomas'], [.77, .75, .13, 'flores'], [.12, .71, .10, 'vapor'], [.22, .81, .12, 'petalos']],
  parque: [[.50, .545, .13, 'campanas'], [.375, .655, .11, 'musica'], [.665, .62, .09, 'mariposas'], [.22, .81, .13, 'petalos']],
  tamaleada: [[.33, .65, .11, 'fogon'], [.62, .675, .07, 'vapor'], [.205, .59, .08, 'mariposas'], [.12, .80, .12, 'petalos']],
  cafetal: [[.46, .585, .13, 'palomas'], [.42, .82, .11, 'granos'], [.70, .60, .08, 'mariposas'], [.675, .385, .11, 'volcan']],
  caribe: [[.334, .715, .09, 'palomas'], [.83, .67, .10, 'pez'], [.76, .80, .11, 'vapor'], [.10, .81, .11, 'petalos']],
  guanacaste: [[.72, .775, .11, 'palomas'], [.33, .79, .13, 'flores'], [.17, .69, .09, 'pez'], [.375, .65, .06, 'campanas']]
};
/* ---------- Sonidos ---------- */
function campana(midi, cuando, fuerza = .16) {
  if (!audio) return; const f = 440 * 2 ** ((midi - 69) / 12), t0 = audio.currentTime + cuando;
  [[.5, .5, 3.2], [1, 1, 2.8], [1.19, .45, 2], [1.5, .3, 1.6], [2, .5, 1.4], [2.74, .22, .8]].forEach(([m, v, d]) => {
    const o = audio.createOscillator(), a = audio.createGain(); o.frequency.value = f * m; a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(fuerza * v, t0 + .008); a.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(a).connect(salida); o.start(t0); o.stop(t0 + d + .05);
  });
}
function soplo(dur, desde, hasta, fuerza) { // olas y vapor: ruido suave filtrado
  if (!audio) return; const n = audio.sampleRate * dur, b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = audio.createBufferSource(), q = audio.createBiquadFilter(), a = audio.createGain(), t0 = audio.currentTime; s.buffer = b; q.type = 'lowpass'; q.frequency.setValueAtTime(desde, t0); q.frequency.linearRampToValueAtTime(hasta, t0 + dur);
  a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(fuerza, t0 + dur * .35); a.gain.linearRampToValueAtTime(0, t0 + dur); s.connect(q).connect(a).connect(salida); s.start(t0);
}
const SONIDO = {
  mariposas: () => [84, 83, 79, 81, 76].forEach((m, i) => nota(m, .34, i * .16)),
  granos: () => [60, 64, 62, 67, 65, 69, 72].forEach((m, i) => nota(m, .2, i * .07)),
  palomas: () => [60, 64, 67, 72, 76].forEach((m, i) => nota(m, .24, i * .09)),
  flores: () => [67, 72, 76, 74, 79].forEach((m, i) => nota(m, .24, i * .1)),
  petalos: () => [79, 76, 74, 72].forEach((m, i) => nota(m, .34, i * .12)),
  vapor: () => { soplo(1.6, 2600, 900, .16); nota(64, .32, 0); nota(69, .32, .15); },
  fogon: () => { soplo(1.8, 700, 1800, .1); nota(55, .26, 0); nota(62, .24, .14); nota(67, .24, .28); },
  volcan: () => { soplo(2.6, 160, 420, .4); nota(48, .3, 0); nota(55, .26, .3); },
  pez: () => { soplo(3, 400, 1500, .3); nota(67, .32, .2); nota(74, .32, .5); },
  campanas: () => [[72, 0], [67, .55], [72, 1.1], [76, 1.65]].forEach(([m, c]) => campana(m, c)),
  musica: () => [[67, 0], [67, .2], [67, .4], [72, .6], [71, 1], [69, 1.2], [67, 1.6], [64, 1.8], [72, 2.4]].forEach(([m, c]) => nota(m, .26, c))
};
/* ---------- Sorpresas ---------- */
const claveEscena = () => ESCENAS[F.escena][0], ahora = () => (performance.now() - inicio) / 1000;
function halladas() { return F.halladas[claveEscena()] ||= new Set(); }
function avisa(texto) { $('aviso').textContent = texto; }
function avisaSorpresas() {
  const n = halladas().size, m = SORPRESAS[claveEscena()].length;
  avisa(n === 0 ? `Toque la pintura: tiene ${m} sorpresas` : n < m ? `Encontró ${n} de ${m} sorpresas` : '¡Las encontró todas! Vea otro rincón');
}
function tocaSorpresa(x, y) {
  const L = SORPRESAS[claveEscena()], yy = y - (H - P); let mejor = -1, cerca = 9;
  L.forEach(([sx, sy, r], i) => { const d = Math.hypot(x - sx * W, yy - sy * P) / Math.max(r * W, 26); if (d < 1 && d < cerca) { cerca = d; mejor = i; } });
  if (mejor < 0) return false;
  ultimoToque = performance.now(); mueveMano();
  const [sx, sy, r, tipo] = L[mejor], h = halladas(), t = ahora();
  F.efectos.push({ x: sx, y: sy, r, tipo, t }); if (F.efectos.length > 6) F.efectos.shift();
  if (audio) { const g = fondo.gain, a = audio.currentTime; g.cancelScheduledValues(a); g.setTargetAtTime(.15, a, .06); g.setTargetAtTime(1, a + 2.8, .7); } // el villancico baja para que se oiga la sorpresa
  SONIDO[tipo](); h.add(mejor); avisaSorpresas();
  return true;
}
const COLORES = ['#d8242f', '#f0a23a', '#e8dfc8', '#3f7fb5', '#e0607e'];
function hoja(b, x, y, r, giro, plano, color) { b.save(); b.translate(x, y); b.rotate(giro); b.scale(1, plano); b.fillStyle = color; b.beginPath(); b.moveTo(-r * 1.5, 0); b.quadraticCurveTo(0, -r, r * 1.5, 0); b.quadraticCurveTo(0, r, -r * 1.5, 0); b.fill(); b.restore(); }
function paloma(b, x, y, r, lado, ala) { // cuerpo, cola y dos alas que baten
  b.save(); b.translate(x, y); b.scale(lado * r, r); b.rotate(-.3);
  b.fillStyle = '#b9bccb'; b.beginPath(); b.moveTo(.25, -.05); b.quadraticCurveTo(-.1, -1.25 * ala, -.75, -1.5 * ala); b.quadraticCurveTo(-.6, -.4 * ala, -.35, 0); b.fill();
  b.fillStyle = '#e9e6de'; b.beginPath(); b.moveTo(1.05, -.16); b.quadraticCurveTo(.75, -.4, .45, -.22); b.quadraticCurveTo(-.2, -.3, -.75, -.02); b.lineTo(-1.4, -.12); b.lineTo(-1.35, .2); b.lineTo(-.7, .16); b.quadraticCurveTo(.2, .42, .72, 0); b.fill();
  b.fillStyle = '#f6f3ea'; b.beginPath(); b.moveTo(.4, -.05); b.quadraticCurveTo(.3, -1.1 * ala, -.35, -1.7 * ala); b.quadraticCurveTo(-.5, -.6 * ala, -.3, .05); b.fill(); b.restore();
}
function mariposa(b, x, y, r, giro, ala, color) {
  b.save(); b.translate(x, y); b.rotate(giro); b.fillStyle = color;
  for (const l of [-1, 1]) { b.save(); b.scale(l * ala, 1); b.beginPath(); b.moveTo(0, 0); b.bezierCurveTo(r * .4, -r * 1.3, r * 1.5, -r * 1.1, r * 1.1, -r * .1); b.quadraticCurveTo(r * .9, r * .15, 0, .1 * r); b.bezierCurveTo(r * .9, r * .2, r * .9, r * 1.1, r * .4, r); b.quadraticCurveTo(r * .1, r * .7, 0, 0); b.fill(); b.restore(); }
  b.fillStyle = '#1d1512'; b.beginPath(); b.ellipse(0, r * .05, r * .09, r * .62, 0, 0, 6.3); b.fill(); b.restore();
}
/* Las sorpresas son cosas que se mueven, no luces. */
function animaSorpresas(b, t) {
  F.efectos = F.efectos.filter(e => t - e.t < 5); b.globalCompositeOperation = 'source-over';
  for (const e of F.efectos) {
    const u = t - e.t, x = e.x * W, y = e.y * P, s = e.t * 7 % 50, se = Math.min(1, (5 - u) * 1.2);
    if (e.tipo === 'palomas' || e.tipo === 'campanas') for (let j = 0; j < 7; j++) { const q = u - j * .16; if (q < 0) continue; const l = mota(j, s) < .5 ? -1 : 1, v = W * (.13 + .12 * mota(j, s + 1)); b.globalAlpha = Math.min(1, q * 4) * se; paloma(b, x + l * (q * v + W * .02 * j * .5), y - q * W * (.13 + .07 * mota(j, s + 2)) - Math.sin(q * 3 + j) * W * .012, W * (.03 + .014 * mota(j, s + 3)), l, Math.sin(q * 15 + j * 2)); }
    if (e.tipo === 'mariposas') for (let j = 0; j < 9; j++) { const q = u - j * .12; if (q < 0) continue; const a = mota(j, s) * 6.28, v = W * .085 * q; b.globalAlpha = Math.min(1, q * 3) * se; mariposa(b, x + Math.cos(a) * v + Math.sin(q * 3.1 + j * 2) * W * .035, y + Math.sin(a) * v * .6 - q * W * .05 + Math.cos(q * 4.3 + j) * W * .022, W * (.017 + .009 * mota(j, s + 1)), Math.sin(q * 2 + j) * .5, .25 + .75 * Math.abs(Math.sin(q * 9 + j)), ['#2f78c4', '#e58a2c', '#e8d9b0'][j % 3]); }
    if (e.tipo === 'pez') for (let j = 0; j < 3; j++) { const q = (u - j * .85) / 1.15, l = j % 2 ? -1 : 1, x0 = x + (j - 1) * W * .055, al = W * .17, an = W * .15; if (q < 0) continue;
      for (const [cuando, cx] of [[0, x0 - l * an / 2], [1, x0 + l * an / 2]]) { const z = (q - cuando) / 1.1; if (z < 0 || z > 1) continue; b.globalAlpha = (1 - z) * .75; b.strokeStyle = '#a9bdd6'; b.lineWidth = 1.5; for (const m of [.5, 1]) { b.beginPath(); b.ellipse(cx, y, W * (.012 + z * .07) * m, W * (.012 + z * .07) * m * .24, 0, 0, 6.3); b.stroke(); } b.fillStyle = '#c4d3e6'; for (let n = 0; n < 7; n++) { b.beginPath(); b.arc(cx + (mota(n, j) - .5) * W * .1 * z, y - Math.sin(Math.min(1, z * 1.6) * Math.PI) * W * .06 * mota(n, j + 5), W * .004, 0, 6.3); b.fill(); } }
      if (q > 1) continue; const px = x0 + l * (q - .5) * an, py = y - Math.sin(q * Math.PI) * al, r = W * .032; b.globalAlpha = 1; b.save(); b.translate(px, py); b.scale(l, 1); b.rotate(Math.atan2(-Math.cos(q * Math.PI) * Math.PI * al, an)); b.fillStyle = '#7f97b5'; b.beginPath(); b.moveTo(r * 1.3, 0); b.quadraticCurveTo(0, -r * .75, -r * 1.1, 0); b.lineTo(-r * 1.8, -r * .5); b.lineTo(-r * 1.6, 0); b.lineTo(-r * 1.8, r * .5); b.lineTo(-r * 1.1, 0); b.quadraticCurveTo(0, r * .75, r * 1.3, 0); b.fill(); b.fillStyle = '#d5dde6'; b.beginPath(); b.moveTo(r * 1.2, r * .05); b.quadraticCurveTo(0, r * .7, -r, r * .03); b.quadraticCurveTo(0, r * .2, r * 1.2, r * .05); b.fill(); b.fillStyle = '#10141c'; b.beginPath(); b.arc(r * .8, -r * .1, r * .09, 0, 6.3); b.fill(); b.restore(); }
    if (e.tipo === 'granos') for (let j = 0; j < 30; j++) { const q = u - mota(j, s) * .5; if (q < 0 || q > 2.4) continue; const a = (mota(j, s + 1) - .5) * W * .3, r = W * (.009 + .005 * mota(j, s + 2)), sy = y - q * W * (.42 + .2 * mota(j, s + 3)) + q * q * W * .36; b.globalAlpha = Math.min(1, (2.4 - q) * 3); b.fillStyle = j % 5 ? '#a81824' : '#c9552b'; b.beginPath(); b.ellipse(x + a * q, sy, r, r * .88, j, 0, 6.3); b.fill(); b.fillStyle = '#5d0d14'; b.beginPath(); b.arc(x + a * q + r * .3, sy + r * .35, r * .22, 0, 6.3); b.fill(); }
    if (e.tipo === 'musica') { b.textAlign = 'center'; for (let j = 0; j < 9; j++) { const q = u - j * .27; if (q < 0 || q > 2.6) continue; const nx = x + (mota(j, s) - .5) * W * .26 + Math.sin(q * 3 + j) * W * .02, ny = y - W * .06 - q * W * .12, r = W * .013, ang = Math.sin(q * 3 + j) * .25; b.save(); b.translate(nx, ny); b.rotate(ang); b.globalAlpha = Math.min(1, q * 4, (2.6 - q) * 1.5); b.fillStyle = b.strokeStyle = '#f3e6c8'; b.lineWidth = r * .3; for (const z of j % 2 ? [0] : [0, 2.6]) { b.beginPath(); b.ellipse(z * r, 0, r, r * .75, -.35, 0, 6.3); b.fill(); b.beginPath(); b.moveTo((z + .85) * r, -r * .2); b.lineTo((z + .85) * r, -r * 3.6); b.stroke(); } b.lineWidth = r * .7; b.beginPath(); b.moveTo(.75 * r, -r * 3.5); if (j % 2) b.quadraticCurveTo(r * 2.2, -r * 2.8, r * 1.8, -r * 1.7); else b.lineTo(3.5 * r, -r * 3.5); b.stroke(); b.restore(); } }
    if (['vapor', 'fogon', 'volcan'].includes(e.tipo)) for (let j = 0; j < 16; j++) { const q = (u - j * .13) / 2.6; if (q < 0 || q > 1) continue; punto(b, humo(), x + (Math.sin(q * 4 + j) * .03 + q * .06) * W, y - W * .03 - q * W * .42, W * (.03 + q * .1), Math.sin(q * Math.PI) * .55); }
    if (e.tipo === 'petalos' || e.tipo === 'flores') for (let j = 0; j < 34; j++) { const q = u - mota(j, s) * .5; if (q < 0 || q > 3.6) continue; const a = -1.57 + (mota(j, s + 1) - .5) * 2.6, v = W * (.2 + .4 * mota(j, s + 2)) * (1 - Math.exp(-q * 1.5)); b.globalAlpha = Math.min(1, (3.6 - q) * 1.2); hoja(b, x + Math.cos(a) * v + Math.sin(q * 3 + j) * W * .02 + q * W * .02, y + Math.sin(a) * v + q * q * W * .035, W * (.010 + .009 * mota(j, s + 3)), q * 3 + j, .3 + .6 * Math.abs(Math.sin(q * 4 + j)), e.tipo === 'flores' ? COLORES[j % 5] : j % 3 ? '#d8242f' : '#f0604a'); }
  }
  b.globalAlpha = 1; b.globalCompositeOperation = 'lighter';
}
/* ---------- La manito que enseña dónde tocar ---------- */
let ultimoToque = 0;
function mueveMano() {
  const lista = F && carta.classList.contains('lista'), i = lista ? SORPRESAS[claveEscena()].findIndex((_, j) => !halladas().has(j)) : -1;
  const ver = i >= 0 && performance.now() - ultimoToque > 3500;
  if (ver) { const [x, y] = SORPRESAS[claveEscena()][i]; $('mano').style.left = x * 100 + '%'; $('mano').style.top = y * 100 + '%'; $('mano').classList.toggle('izq', x > .62); }
  $('mano').classList.toggle('ver', ver);
}
setInterval(mueveMano, 400);
/* ---------- Guardar la tarjeta: la imagen se arma en el teléfono y no se envía a ningún lado ---------- */
const abreImagen = src => new Promise((bien, mal) => { const i = new Image(); i.onload = () => bien(i); i.onerror = mal; i.src = src; });
async function haceFoto() {
  const f = F, noche = await abreImagen(`imagenes/${claveEscena()}-noche.jpg`); if (F !== f) throw 0;
  const o = document.createElement('canvas'), c = document.createElement('canvas'); o.width = c.width = 1080; o.height = c.height = 1920;
  const p = c.getContext('2d'), m = p.createLinearGradient(0, 0, 0, 1920 * .09); m.addColorStop(0, '#0000'); m.addColorStop(1, '#000');
  p.drawImage(noche, 0, 0, 1080, 1920); p.globalCompositeOperation = 'destination-in'; p.fillStyle = m; p.fillRect(0, 0, 1080, 1920);
  // Se dibuja un instante a tamaño de foto y se devuelve la pantalla a su medida, todo antes del siguiente cuadro.
  const { toques, efectos } = F, baja = 90, g = o.getContext('2d');
  try {
    F.toques = []; F.efectos = []; F.foto = true; W = 400; k = 2.7; P = H = W * 16 / 9; cieloAlto = P * .345;
    for (const x of [cielo, bomb]) { x.width = 1080; x.height = 1920; }
    compone(); dibuja(T.nombre + F.letras * T.letra + 16);
    g.fillStyle = '#0d1333'; g.fillRect(0, 0, 1080, 1920); for (const x of [c, bomb, cielo]) g.drawImage(x, 0, baja);
  } finally { Object.assign(F, { toques, efectos, foto: false }); mide(); dibuja(ahora()); }
  return new Promise((bien, mal) => o.toBlob(b => b ? bien(b) : mal(), 'image/jpeg', .92));
}
let archivo, enlace;
$('guardar').addEventListener('click', async e => {
  const b = e.currentTarget; b.disabled = true; b.textContent = 'Preparando…';
  try {
    const nombre = F.nombre, foto = await haceFoto();
    archivo = new File([foto], `Navidad de ${nombre}.jpg`.replace(/[\\/:*?"<>|]/g, ''), { type: 'image/jpeg' });
    if (enlace) URL.revokeObjectURL(enlace); enlace = URL.createObjectURL(foto);
    $('muestra').src = enlace; $('muestra').alt = `Tarjeta de Navidad de ${nombre}`; $('bajar').href = enlace; $('bajar').download = archivo.name;
    const puede = !!navigator.canShare?.({ files: [archivo] }); $('compartir').hidden = !puede;
    $('como').textContent = puede ? 'Toque «Compartir», elija WhatsApp y después «Mi estado».' : 'También puede dejar el dedo sobre la imagen para guardarla.';
    $('foto').showModal();
  } catch { b.textContent = 'No se pudo'; await espera(2000); } finally { b.disabled = false; b.textContent = 'Guardar tarjeta'; }
});
$('compartir').addEventListener('click', () => navigator.share({ files: [archivo] }).catch(e => { if (e.name !== 'AbortError') $('como').textContent = 'No se pudo compartir. Toque «Descargar» y súbala desde sus fotos.'; }));
$('cierra').addEventListener('click', () => $('foto').close());
