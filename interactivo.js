/* Sorpresas para tocar: [x, y, tamaño, efecto] en fracciones de la pintura. Y el deseo que se vuelve estrella. */
const SORPRESAS = {
  corredor: [[.47, .655, .10, 'brilla'], [.77, .75, .13, 'colores'], [.12, .71, .10, 'vapor'], [.22, .81, .12, 'petalos']],
  parque: [[.50, .545, .13, 'campanas'], [.375, .655, .11, 'musica'], [.665, .62, .09, 'colores'], [.22, .81, .13, 'petalos']],
  tamaleada: [[.33, .65, .11, 'fogon'], [.62, .675, .07, 'vapor'], [.205, .59, .08, 'brilla'], [.12, .80, .12, 'petalos']],
  cafetal: [[.46, .585, .13, 'brilla'], [.70, .60, .08, 'colores'], [.42, .82, .11, 'petalos'], [.675, .385, .11, 'volcan']],
  caribe: [[.334, .715, .09, 'brilla'], [.83, .67, .10, 'olas'], [.76, .80, .11, 'vapor'], [.10, .81, .11, 'petalos']],
  guanacaste: [[.72, .775, .11, 'brilla'], [.33, .79, .13, 'colores'], [.375, .65, .06, 'campanas'], [.17, .69, .09, 'olas']]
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
  brilla: () => [60, 64, 67, 72, 76].forEach((m, i) => nota(m, .24, i * .09)),
  colores: () => [67, 72, 76, 74, 79].forEach((m, i) => nota(m, .24, i * .1)),
  petalos: () => [79, 76, 74, 72].forEach((m, i) => nota(m, .2, i * .12)),
  vapor: () => { soplo(1.6, 2600, 900, .07); nota(64, .2, 0); nota(69, .2, .15); },
  fogon: () => { soplo(1.8, 700, 1800, .1); nota(55, .26, 0); nota(62, .24, .14); nota(67, .24, .28); },
  volcan: () => { soplo(2.6, 160, 420, .4); nota(48, .3, 0); nota(55, .26, .3); },
  olas: () => { soplo(3, 400, 1500, .16); nota(67, .18, .5); nota(74, .18, .8); },
  campanas: () => [[72, 0], [67, .55], [72, 1.1], [76, 1.65]].forEach(([m, c]) => campana(m, c)),
  musica: () => [[67, 0], [67, .2], [67, .4], [72, .6], [71, 1], [69, 1.2], [67, 1.6], [64, 1.8], [72, 2.4]].forEach(([m, c]) => nota(m, .26, c))
};
/* ---------- Sorpresas ---------- */
const claveEscena = () => ESCENAS[F.escena][0], ahora = () => (performance.now() - inicio) / 1000;
function halladas() { return F.halladas[claveEscena()] ||= new Set(); }
function avisa(texto) { $('aviso').textContent = texto; }
function avisaSorpresas() {
  const n = halladas().size, m = SORPRESAS[claveEscena()].length;
  avisa(n === 0 ? 'Toque los círculos de luz' : n < m ? `${n} de ${m} sorpresas` : '¡Las encontró todas! Vea otro rincón');
}
function tocaSorpresa(x, y) {
  const L = SORPRESAS[claveEscena()], yy = y - (H - P); let mejor = -1, cerca = 9;
  L.forEach(([sx, sy, r], i) => { const d = Math.hypot(x - sx * W, yy - sy * P) / Math.max(r * W, 26); if (d < 1 && d < cerca) { cerca = d; mejor = i; } });
  if (mejor < 0) return false;
  const [sx, sy, r, tipo] = L[mejor], h = halladas(), nueva = !h.has(mejor), t = ahora();
  F.efectos.push({ x: sx, y: sy, r, tipo, t }); if (F.efectos.length > 6) F.efectos.shift();
  SONIDO[tipo](); h.add(mejor); avisaSorpresas();
  if (nueva && h.size === L.length) { F.polvoras.push(t + 1); }
  return true;
}
const COLORES = ['#ffd27a', '#ff7a6b', '#8fd0ff', '#a8f0a0', '#ffb3e0'];
function animaSorpresas(b, t) {
  const L = SORPRESAS[claveEscena()], h = halladas();
  // Un latido de luz señala lo que falta por tocar.
  if (carta.classList.contains('lista')) L.forEach(([x, y], i) => { if (h.has(i)) return; const q = (t * .55 + i * .27) % 1; b.globalAlpha = (1 - q) * .85; b.strokeStyle = '#ffe9b8'; b.lineWidth = 2; b.beginPath(); b.arc(x * W, y * P, W * (.012 + q * .05), 0, 6.3); b.stroke(); punto(b, brillo('#ffe2a0'), x * W, y * P, W * .03, .75 + .25 * Math.sin(t * 4 + i)); });
  F.efectos = F.efectos.filter(e => t - e.t < 4.5);
  for (const e of F.efectos) {
    const u = t - e.t, x = e.x * W, y = e.y * P, s = e.t * 7 % 50;
    if (['brilla', 'fogon', 'campanas', 'musica', 'volcan'].includes(e.tipo)) { const a = sube(u, 0, .4) * (1 - sube(u, 2.2, 2)) * (e.tipo === 'fogon' ? .6 : .9), r = W * (e.tipo === 'fogon' ? .34 : .27); b.globalAlpha = a; b.drawImage(resplandor(), x - r, y - r, r * 2, r * 2); }
    if (['brilla', 'colores', 'fogon', 'musica'].includes(e.tipo)) for (let j = 0; j < 42; j++) { const q = u - mota(j, s) * (e.tipo === 'colores' ? .8 : 1.6); if (q < 0 || q > 2.2) continue; const a = -1.57 + (mota(j, s + 1) - .5) * (e.tipo === 'colores' ? 5.5 : 2.2), v = W * (.12 + .26 * mota(j, s + 2)) * (1 - Math.exp(-q * 1.8)); punto(b, brillo(e.tipo === 'colores' || e.tipo === 'musica' ? COLORES[j % 5] : '#ffcf7a'), x + Math.cos(a) * v, y + Math.sin(a) * v + (e.tipo === 'colores' ? q * q * W * .03 : -q * W * .03), W * .02, (1 - q / 2.2) * .95); }
    if (e.tipo === 'campanas' || e.tipo === 'olas') for (let j = 0; j < 4; j++) { const q = (u - j * .55) / 1.8; if (q < 0 || q > 1) continue; b.globalAlpha = (1 - q) * .7; b.strokeStyle = e.tipo === 'olas' ? '#bfe3ff' : '#ffe2a0'; b.lineWidth = 2; b.beginPath(); b.ellipse(x, y, W * (.03 + q * .24), W * (.03 + q * .24) * (e.tipo === 'olas' ? .22 : 1), 0, 0, 6.3); b.stroke(); }
    b.globalCompositeOperation = 'source-over';
    if (['vapor', 'fogon', 'volcan'].includes(e.tipo)) for (let j = 0; j < 16; j++) { const q = (u - j * .12) / 2.4; if (q < 0 || q > 1) continue; punto(b, humo(), x + (Math.sin(q * 4 + j) * .03 + q * .06) * W, y - W * .03 - q * W * .42, W * (.03 + q * .1), Math.sin(q * Math.PI) * .5); }
    if (e.tipo === 'petalos') for (let j = 0; j < 34; j++) { const q = u - mota(j, s) * .5; if (q < 0 || q > 3.6) continue; const a = -1.57 + (mota(j, s + 1) - .5) * 2.6, v = W * (.2 + .4 * mota(j, s + 2)) * (1 - Math.exp(-q * 1.5)), r = W * (.010 + .009 * mota(j, s + 3)); b.save(); b.translate(x + Math.cos(a) * v + Math.sin(q * 3 + j) * W * .02 + q * W * .02, y + Math.sin(a) * v + q * q * W * .035); b.rotate(q * 3 + j); b.scale(1, .3 + .6 * Math.abs(Math.sin(q * 4 + j))); b.globalAlpha = Math.min(1, (3.6 - q) * 1.2); b.fillStyle = j % 3 ? '#d8242f' : '#f0604a'; b.beginPath(); b.moveTo(-r * 1.5, 0); b.quadraticCurveTo(0, -r, r * 1.5, 0); b.quadraticCurveTo(0, r, -r * 1.5, 0); b.fill(); b.restore(); }
    b.globalCompositeOperation = 'lighter';
  }
}
/* ---------- El deseo: solo vive en esta pantalla; no se guarda ni se envía ---------- */
const PUESTOS = [[.13, .045], [.87, .075], [.27, .022], [.74, .028], [.06, .095], [.94, .13]];
function pideDeseo(texto) {
  const i = F.deseos.length, [x, y] = PUESTOS[i % PUESTOS.length];
  F.deseos.push({ texto, t: quieto ? -99 : ahora(), x: x + Math.floor(i / 6) * .03, y });
  [60, 64, 67, 72, 76, 79, 84].forEach((m, j) => nota(m, .22, .3 + j * .42)); campana(84, 3.9, .07);
  avisa('Su deseo va subiendo…'); const f = F; setTimeout(() => { if (F === f) { avisa('Su deseo ya es una estrella'); setTimeout(() => { if (F === f) avisaSorpresas(); }, 4500); } }, quieto ? 0 : 4300);
}
function animaDeseos(g, t) {
  const oro = brillo('#ffe2a0');
  for (const d of F.deseos) {
    const u = t - d.t, x1 = d.x * W, y1 = d.y * H, sube1 = q => { const e = q * q * (3 - 2 * q); return [W / 2 + (x1 - W / 2) * e + Math.sin(q * 7) * W * .06 * (1 - q), H * .62 + (y1 - H * .62) * e]; };
    if (u < 2.2) { // las palabras se deshacen en luz
      g.save(); g.globalCompositeOperation = 'source-over'; g.textAlign = 'center'; g.fillStyle = '#fff3cf'; g.shadowColor = '#ffb84a'; g.shadowBlur = 14 * k; g.globalAlpha = sube(u, 0, .3) * (1 - sube(u, 1.1, 1)); g.font = `italic ${F.msj * .95}px Lora`;
      const l = parte(g, d.texto, W - 60); l.forEach((r, i) => g.fillText(r, W / 2, H * .62 - u * H * .015 + (i - (l.length - 1) / 2) * F.msj * 1.3)); g.restore();
    }
    const q = clamp((u - .9) / 3.2, 0, 1);
    if (u > .9 && q < 1) { for (let i = 24; i >= 0; i--) { const e = q - i * .012; if (e < 0) continue; const [x, y] = sube1(e); punto(g, oro, x + (mota(i, 3) - .5) * i * .6, y + (mota(i, 4) - .5) * i * .6, W * (.008 + .016 * (1 - i / 25)), (1 - i / 25) * .8); } const [x, y] = sube1(q); punto(g, oro, x, y, W * .07, 1); }
    if (q === 1) { const v = u - 4.1, r = W * (.045 + .09 * Math.exp(-v * 2)) * (quieto ? 1 : 1 + .12 * Math.sin(t * 2.4)); punto(g, oro, x1, y1, r, 1); g.globalAlpha = .85; g.drawImage(oro, x1 - r * 1.9, y1 - r * .09, r * 3.8, r * .18); g.drawImage(oro, x1 - r * .09, y1 - r * 1.9, r * .18, r * 3.8); }
  }
}
function abreDeseo(si) { carta.classList.toggle('deseando', si); if (si) { $('deseo').value = ''; $('deseo').focus(); } else $('deseo').blur(); }
$('desear').addEventListener('click', () => abreDeseo(true));
$('cancela').addEventListener('click', () => { abreDeseo(false); $('desear').focus(); });
$('forma-deseo').addEventListener('keydown', e => { if (e.key === 'Escape') { abreDeseo(false); $('desear').focus(); } });
$('forma-deseo').addEventListener('submit', e => { e.preventDefault(); const v = $('deseo').value.trim().replace(/\s+/g, ' '); if (!v || !F) return; abreDeseo(false); pideDeseo(v); });
