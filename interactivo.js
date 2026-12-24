/* Una sorpresa navideña por rincón: [x, y, radio, motivo] en fracciones de la pintura, y qué dice la indicación. */
const SORPRESAS = {
  corredor: [[.47, .655, .17, 'angel', 'Toque el portal']], parque: [[.47, .53, .20, 'campanas', 'Toque la iglesia']],
  tamaleada: [[.33, .62, .17, 'tamales', 'Toque la olla']], cafetal: [[.46, .59, .24, 'reyes', 'Toque la casita']],
  caribe: [[.84, .67, .17, 'colacho', 'Toque el mar']], guanacaste: [[.35, .735, .24, 'regalos', 'Toque el bote']]
};
const LUGAR = { corredor: 'el corredor', parque: 'el parque', tamaleada: 'la tamaleada', cafetal: 'el cafetal', caribe: 'el Caribe', guanacaste: 'Guanacaste' };
const PIEZAS = { angel: ['angel'], campanas: ['campanas'], tamales: ['tamales'], reyes: ['rey1', 'rey2', 'rey3', 'cafetos'], colacho: ['colacho'], regalos: ['regalo1', 'regalo2', 'regalo3', 'regalo4'] };
/* ---------- Sonidos ---------- */
// Cada sorpresa suena sola: el villancico se calla antes de que empiece y vuelve cuando termina.
// [segundos que espera para empezar, segundos hasta que vuelve el villancico]
const TURNO = { angel: [.1, 5.4], campanas: [.3, 5.6], tamales: [.1, 3.6], reyes: [.45, 5.4], colacho: [.1, 4.7], regalos: [0, 4.4] };
let golpe, tarda = 0;
const son = (midi, fuerza, cuando) => nota(midi, fuerza, cuando + tarda, golpe);
function callaSorpresa() { // corta la que estaba sonando, para que nunca se junten dos
  if (!audio || !golpe) return; const a = audio.currentTime, g = golpe; golpe = null; g.gain.setTargetAtTime(0, a, .07); setTimeout(() => g.disconnect(), 700);
  fondo.gain.cancelScheduledValues(a); fondo.gain.setTargetAtTime(1, a + .3, .7);
}
function suena(tipo) {
  if (!audio) return; callaSorpresa(); golpe = audio.createGain(); golpe.connect(salida); tarda = TURNO[tipo][0];
  const g = fondo.gain, a = audio.currentTime; g.cancelScheduledValues(a); g.setTargetAtTime(0, a, .06); g.setTargetAtTime(1, a + TURNO[tipo][1], .9);
  SONIDO[tipo]();
}
function campana(midi, cuando, fuerza = .16) {
  if (!audio) return; const f = 440 * 2 ** ((midi - 69) / 12), t0 = audio.currentTime + cuando + tarda;
  [[.5, .5, 3.2], [1, 1, 2.8], [1.19, .45, 2], [1.5, .3, 1.6], [2, .5, 1.4], [2.74, .22, .8]].forEach(([m, v, d]) => {
    const o = audio.createOscillator(), a = audio.createGain(); o.frequency.value = f * m; a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(fuerza * v, t0 + .008); a.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(a).connect(golpe); o.start(t0); o.stop(t0 + d + .05);
  });
}
function soplo(dur, desde, hasta, fuerza) { // olas y vapor: ruido suave filtrado
  if (!audio) return; const n = audio.sampleRate * dur, b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = audio.createBufferSource(), q = audio.createBiquadFilter(), a = audio.createGain(), t0 = audio.currentTime + tarda; s.buffer = b; q.type = 'lowpass'; q.frequency.setValueAtTime(desde, t0); q.frequency.linearRampToValueAtTime(hasta, t0 + dur);
  a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(fuerza, t0 + dur * .35); a.gain.linearRampToValueAtTime(0, t0 + dur); s.connect(q).connect(a).connect(golpe); s.start(t0);
}
const SONIDO = {
  angel: () => { [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => son(m, .26, .2 + i * .3)); campana(72, 2.6, .12); campana(79, 3.1, .1); },
  campanas: () => [[72, 0], [67, .65], [72, 1.3], [76, 1.95], [72, 2.6], [67, 3.25]].forEach(([m, c]) => campana(m, c)),
  tamales: () => { soplo(1.8, 700, 1800, .1); [55, 60, 64, 67].forEach((m, i) => son(m, .28, .2 + i * .16)); son(48, .34, 2.2); son(60, .3, 2.2); },
  reyes: () => { for (let i = 0; i < 8; i++) son(i % 2 || i === 6 ? 52 : 45, .26, i * .5); [[69, 0], [71, 1], [72, 1.5], [71, 2], [69, 2.5], [68, 3], [69, 3.5]].forEach(([m, c]) => son(m, .28, c)); },
  colacho: () => { soplo(3, 400, 1300, .16); [[76, 0], [76, .25], [76, .5], [76, 1], [76, 1.25], [76, 1.5], [76, 2], [79, 2.25], [72, 2.5], [74, 2.87], [76, 3]].forEach(([m, c]) => son(m, .3, .3 + c)); }, // «Jingle Bells» (dominio público)
  regalos: () => { [55, 60, 64, 67].forEach((m, i) => son(m, .36, .85 + i * .45)); [60, 67, 72, 76].forEach(m => son(m, .2, 3)); }
};
/* ---------- Sorpresas ---------- */
const claveEscena = () => ESCENAS[F.escena][0], ahora = () => (performance.now() - inicio) / 1000;
function halladas() { return F.halladas[claveEscena()] ||= new Set(); }
function avisaSorpresas() { const [, , , tipo, texto] = SORPRESAS[claveEscena()][0]; cargaMotivo(tipo); $('mano').querySelector('span').textContent = texto;
  // En cuál rincón está y cuántos lleva: es lo que invita a recorrer los demás.
  const n = ESCENAS.length; F.primera ??= F.escena; const van = (F.escena - F.primera + n) % n + 1;
  $('lugar').textContent = `Rincón ${van} de ${n}: ${LUGAR[claveEscena()]}`; [...$('puntos').children].forEach((p, i) => p.classList.toggle('ya', i < van));
  $('ir').textContent = van < n ? 'Ver otro rincón' : 'Volver al primero'; $('sigue').textContent = ''; }
function tocaSorpresa(x, y) {
  const L = SORPRESAS[claveEscena()], yy = y - (H - P); let mejor = -1, cerca = 9;
  L.forEach(([sx, sy, r], i) => { const d = Math.hypot(x - sx * W, yy - sy * P) / Math.max(r * W, 26); if (d < 1 && d < cerca) { cerca = d; mejor = i; } });
  if (mejor < 0) return false;
  ultimoToque = performance.now(); mueveMano();
  const [sx, sy, r, tipo] = L[mejor], h = halladas(), t = ahora();
  if (!F.motivo || F.motivo.tipo !== tipo || F.motivo.vuelta !== F.desde || (F.motivo.t && t - F.motivo.t > 9 && tipo !== 'angel')) F.motivo = { tipo, vuelta: F.desde };
  suena(tipo); h.add(mejor); avisaSorpresas();
  return true;
}
function hoja(b, x, y, r, giro, plano, color) { b.save(); b.translate(x, y); b.rotate(giro); b.scale(1, plano); b.fillStyle = color; b.beginPath(); b.moveTo(-r * 1.5, 0); b.quadraticCurveTo(0, -r, r * 1.5, 0); b.quadraticCurveTo(0, r, -r * 1.5, 0); b.fill(); b.restore(); }
/* ---------- Los motivos navideños: pintados al óleo; se mecen, flotan, caminan o caen. No son luces ---------- */
const motivos = {}, pedidos = {};
// Colores de noche para que parezcan parte de la escena: más azul arriba, más cálido abajo.
const NOCTURNO = { angel: [.52, .30, .24], campanas: [.40, .30, .22], tamales: [.46, .42, .36], reyes: [.16, .20, .22], colacho: [.24, .22, .26], regalos: [.44, .36, .22] };
function cargaMotivo(tipo) {
  return pedidos[tipo] ||= Promise.all([...PIEZAS[tipo].map(n => abreImagen(`imagenes/${n === 'cafetos' ? n : 'motivo-' + n}.webp`)), document.fonts.load('italic 40px Lora').catch(() => {})]).then(L => {
    motivos[tipo] = L.slice(0, PIEZAS[tipo].length).map((i, j) => {
      if (PIEZAS[tipo][j] === 'cafetos') return i; // solo la silueta de las matas
      const c = document.createElement('canvas'), g = c.getContext('2d'), w = c.width = i.width, h = c.height = i.height, [a, m, z] = NOCTURNO[tipo]; g.drawImage(i, 0, 0);
      if (tipo === 'angel') { g.fillStyle = '#6b1f22'; g.font = `italic ${w * .12}px Lora`; g.textAlign = 'center'; g.fillText('Paz', w * .487, h * .585); }
      g.globalCompositeOperation = 'source-atop'; let d = g.createLinearGradient(w * .8, 0, w * .3, h); d.addColorStop(0, `rgba(24,28,78,${a})`); d.addColorStop(.55, `rgba(36,32,74,${m})`); d.addColorStop(1, tipo === 'colacho' ? `rgba(20,34,86,${z})` : `rgba(120,72,34,${z})`); g.fillStyle = d; g.fillRect(0, 0, w, h);
      if (tipo === 'colacho') { g.globalCompositeOperation = 'destination-out'; d = g.createLinearGradient(0, h * .80, 0, h * .96); d.addColorStop(0, '#0000'); d.addColorStop(1, '#000'); g.fillStyle = d; g.fillRect(0, 0, w, h); } // el casco se hunde en el agua
      return c;
    });
  }).catch(() => { delete pedidos[tipo]; });
}
const pone = (b, m, x, y, an, giro = 0, px = .5, py = .5) => { const al = an * m.height / m.width; b.save(); b.translate(x, y); b.rotate(giro); b.drawImage(m, -an * px, -al * py, an, al); b.restore(); };
function sombra(b, x, y, r, a) { b.save(); b.globalAlpha = a; b.translate(x, y); b.scale(1, .22); const d = b.createRadialGradient(0, 0, 0, 0, 0, r); d.addColorStop(0, 'rgba(6,6,22,.75)'); d.addColorStop(1, 'rgba(6,6,22,0)'); b.fillStyle = d; b.beginPath(); b.arc(0, 0, r, 0, 6.3); b.fill(); b.restore(); }
function vaporDe(b, x, y, t, a, cuanto) { for (let i = 0; i < 9; i++) { const q = (t * .2 + i / 9) % 1; punto(b, humo(), x + (Math.sin(q * 5 + i) * .014 + q * .03) * W, y - q * cuanto * P, W * (.02 + q * .06), a * Math.sin(q * Math.PI) * .5); } }
let lienzo; const capaReyes = document.createElement('canvas');
const MUEVE = {
  // Baja despacio y se queda flotando; la túnica ondea más cuanto más abajo.
  angel(b, [m], u, t, v) {
    const q = clamp(u / 5, 0, 1), e = 1 - (1 - q) ** 3, z = .45 + .55 * e, w = m.width, h = m.height, mg = w * .12, n = Math.floor(h / 7), an = W * .225 * z * 1.24;
    const x = W * (1.02 - .48 * e) + Math.sin(t * .55) * W * .008 * v, y = P * (.375 + .135 * e) - Math.sin(e * Math.PI) * P * .012 + Math.sin(t * .9) * W * .011 * v;
    if (!lienzo) { lienzo = document.createElement('canvas'); lienzo.width = w + mg * 2; lienzo.height = h; }
    const g = lienzo.getContext('2d'); g.clearRect(0, 0, lienzo.width, h);
    for (let i = 0; i < n; i++) { const p = i * 7 / h, c = Math.max(0, (p - .42) / .58) ** 1.5; g.drawImage(m, 0, i * 7, w, 7, mg + (Math.sin(t * 1.5 - p * 5) * w * .028 + (1 - e) * w * .08) * c * v, i * 7, w, 7); }
    b.globalAlpha = sube(u, 0, 1.4); pone(b, lienzo, x, y, an, -.10 * (1 - e) + Math.sin(t * .7) * .018 * v);
  },
  // Se mecen desde el lazo mientras suenan y se van calmando.
  campanas(b, [m], u, t, v) { b.globalAlpha = sube(u, 0, .7); pone(b, m, W * .487, P * (.492 - .03 * (1 - sube(u, 0, 1.2))), W * .165, Math.sin(u * 4.83) * (.20 * Math.exp(-u / 3.2) + .022) * v, .5, .2); },
  // Salen de la olla y se acomodan en la mesa, con vapor.
  tamales(b, [m], u, t, v) {
    const q = clamp(u / 2.2, 0, 1), e = q * q * (3 - 2 * q), z = .35 + .65 * e, an = W * .14 * z, al = an * m.height / m.width, x = W * (.325 + .145 * e), pie = P * (.625 + .104 * e) - Math.sin(q * Math.PI) * P * .075, cae = u - 2.2, ap = cae > 0 ? 1 - .06 * Math.exp(-cae * 5) * Math.cos(cae * 16) * v : 1;
    if (u < 3) vaporDe(b, W * .325, P * .61, t + 3, 1 - sube(u, 2, 1), .13);
    sombra(b, x, P * .726, an * .55, e ** 6 * .9); b.globalAlpha = sube(u, 0, .5); b.save(); b.translate(x, pie); b.rotate(-.16 * Math.sin(q * Math.PI)); b.scale(1, ap); b.drawImage(m, -an / 2, -al, an, al); b.restore();
    if (v) vaporDe(b, x, pie - al * .7, t, sube(u, 2, 1.5) * .8, .07);
  },
  // Van por el camino, detrás de los cafetos: las patas se mueven según lo que avanzan, para que no resbalen.
  reyes(sale, L, u, t, v) {
    const b = capaReyes.getContext('2d'), matas = L[3]; if (capaReyes.width !== bomb.width || capaReyes.height !== bomb.height) { capaReyes.width = bomb.width; capaReyes.height = bomb.height; }
    b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, capaReyes.width, capaReyes.height); b.setTransform(sale.getTransform());
    const D = 11, q = clamp(u / D, 0, 1), e = q < .8 ? q / .9 : 1 - (1 - q) ** 2 / .36, av = Math.min(1, e), vel = 1 - sube(u, D * .8, D * .2), paso = W * .063, an = W * .16;
    L.slice(0, 3).forEach((m, i) => {
      const x = W * (1.06 - .76 * av) + i * W * .15, w = m.width, h = m.height, al = an * h / w, fase = W * .76 * av / paso * 6.283 + i * 2.1, A = w * .085 * vel * v, y = P * .676 - al - Math.abs(Math.sin(fase)) * W * .0028 * vel * v; if (x > W * 1.02) return;
      const s = an / w, c = Math.floor(h * .64); sombra(b, x + an * .55, P * .673, an * .5, .75); b.globalAlpha = 1; b.drawImage(m, 0, 0, w, c, x, y, an, c * s);
      for (let f = c; f < h; f += 4) { const p = ((f - c) / (h - c)), k4 = Math.min(4, h - f), mitad = w * .59; b.drawImage(m, 0, f, mitad, k4, x + Math.sin(fase) * A * p * s, y + f * s, mitad * s, k4 * s + .5); b.drawImage(m, mitad, f, w - mitad, k4, x + (mitad + Math.sin(fase + 2.7) * A * p) * s, y + f * s, (w - mitad) * s, k4 * s + .5); }
    });
    b.globalAlpha = 1; b.globalCompositeOperation = 'destination-out'; b.drawImage(matas, 0, 0, W, P); b.globalCompositeOperation = 'source-over';
    sale.globalAlpha = 1; sale.setTransform(1, 0, 0, 1, 0, 0); sale.drawImage(capaReyes, 0, 0);
  },
  // Llega remando por detrás de la palmera.
  colacho(b, [m], u, t, v) {
    const q = clamp(u / 7, 0, 1), e = 1 - (1 - q) ** 2, x = W * (1.08 - .235 * e), y = P * .692 + Math.sin(t * 1.3) * W * .004 * v, an = W * .165;
    b.save(); b.beginPath(); b.rect(W * .745, 0, W, P); [[.913, .57], [.925, .60], [.9345, .64], [.946, .675], [.962, .722], [.992, .722], [.970, .675], [.957, .64], [.946, .60], [.934, .57]].forEach(([a, c], i) => b[i ? 'lineTo' : 'moveTo'](a * W, c * P)); b.closePath(); b.clip('evenodd');
    b.globalAlpha = 1; pone(b, m, x, y, an, Math.sin(t * 1.1) * .022 * v, .5, .93);
    b.strokeStyle = '#8ea3cf'; b.lineWidth = W * .003; for (let i = 0; i < 3; i++) { const z = (t * .28 * v + i / 3) % 1; b.globalAlpha = (1 - z) * .45; b.beginPath(); b.ellipse(x + z * W * .01, P * .687, an * (.42 + z * .16), W * (.004 + z * .008), 0, .1, 3.04); b.stroke(); } b.restore();
  },
  // Caen, rebotan un poquito y quedan en la arena.
  regalos(b, L, u, t, v) {
    [[1, .585, .848, .062], [0, .648, .855, .070], [3, .705, .864, .056], [2, .622, .874, .090]].forEach(([n, x, y, an], i) => {
      const c = u - i * .45; if (c < 0) return; const T0 = .85, cae = c < T0 ? 1 - (c / T0) ** 2 : 0, r = c - T0, bote = r > 0 && r < .42 ? .045 * 4 * (r / .42) * (1 - r / .42) : r >= .42 && r < .66 ? .012 * 4 * ((r - .42) / .24) * (1 - (r - .42) / .24) : 0;
      const alto = (cae * .42 + bote * .5) * P; sombra(b, x * W, (y - .004) * P, an * W * .62, .85 * (1 - cae)); b.globalAlpha = sube(c, 0, .25); pone(b, L[n], x * W, y * P - alto, an * W, (cae * .35 + (r > 0 ? Math.exp(-r * 6) * Math.sin(r * 20) * .05 : 0)) * (n % 2 ? 1 : -1) * v, .5, 1);
    });
  }
};
function animaSorpresas(b, t) {
  const f = F.motivo; if (!f || f.vuelta !== F.desde || !motivos[f.tipo]) return;
  f.t ??= t; b.save(); b.globalCompositeOperation = 'source-over'; MUEVE[f.tipo](b, motivos[f.tipo], F.foto || quieto ? 99 : t - f.t, t, quieto ? 0 : 1); b.restore();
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
  const { toques } = F, baja = 90, g = o.getContext('2d');
  try {
    F.toques = []; F.foto = true; W = 400; k = 2.7; P = H = W * 16 / 9; cieloAlto = P * .345;
    for (const x of [cielo, bomb]) { x.width = 1080; x.height = 1920; }
    compone(); dibuja(T.nombre + F.letras * T.letra + 16);
    g.fillStyle = '#0d1333'; g.fillRect(0, 0, 1080, 1920); for (const x of [c, bomb, cielo]) g.drawImage(x, 0, baja);
  } finally { Object.assign(F, { toques, foto: false }); mide(); dibuja(ahora()); }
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
  } catch { b.textContent = 'No se pudo'; await espera(2000); } finally { b.disabled = false; b.textContent = 'Guardar'; }
});
$('compartir').addEventListener('click', () => navigator.share({ files: [archivo] }).catch(e => { if (e.name !== 'AbortError') $('como').textContent = 'No se pudo compartir. Toque «Descargar» y súbala desde sus fotos.'; }));
$('cierra').addEventListener('click', () => $('foto').close());
