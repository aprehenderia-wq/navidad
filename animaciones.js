/* Movimiento de cada escena. Las posiciones son fracciones de la pintura (0 a 1).
   llamas: luces que titilan [x, y, tamaño, fuerza]; vapor: de dónde sale; mar: zona con destellos; neblina: a qué altura pasa. */
const VIDA = {
  corredor: { llamas: [[.468, .655, .10, .5], [.33, .56, .2, .22]], neblina: .40 },
  parque: { llamas: [[.103, .585, .07, .5], [.216, .585, .06, .5], [.576, .585, .06, .5], [.76, .593, .07, .5], [.375, .66, .16, .3], [.5, .59, .12, .2]], neblina: .42 },
  tamaleada: { llamas: [[.353, .672, .13, .9], [.35, .68, .26, .35], [.205, .59, .08, .5], [.682, .587, .06, .5]], vapor: [.325, .612], neblina: .41 },
  cafetal: { llamas: [[.49, .575, .14, .35], [.205, .58, .08, .35]], neblina: .44 },
  caribe: { llamas: [[.334, .715, .10, .55], [.35, .613, .06, .45], [.275, .635, .11, .25]], mar: [.63, .645, .97, .705] },
  guanacaste: { llamas: [[.72, .775, .12, .55], [.607, .785, .07, .6], [.8, .79, .07, .6], [.372, .65, .10, .6]], mar: [.12, .668, .8, .735] }
};
const ruido = (t, f) => .62 + .22 * Math.sin(t * 7.3 + f) + .16 * Math.sin(t * 12.7 + f * 2.3) + .08 * Math.sin(t * 3.1 + f * 5);
const mota = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
let nube, calor;
function resplandor() { // luz cálida sin centro blanco, para no tapar la pintura
  if (calor) return calor;
  calor = document.createElement('canvas'); calor.width = calor.height = 64; const g = calor.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, 'rgba(255,150,50,.6)'); d.addColorStop(.4, 'rgba(255,130,40,.24)'); d.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return calor;
}
function humo() {
  if (nube) return nube;
  nube = document.createElement('canvas'); nube.width = nube.height = 64; const g = nube.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, 'rgba(214,222,245,.55)'); d.addColorStop(.5, 'rgba(214,222,245,.2)'); d.addColorStop(1, 'rgba(214,222,245,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return nube;
}
/* Lo que se mueve dentro de la pintura. te: segundos desde que apareció esta escena. */
function animaEscena(b, t, te, clave) {
  const v = VIDA[clave], a = sube(te, 1.5, 2), fuego = resplandor();
  v.llamas.forEach(([x, y, r, q], i) => { b.globalAlpha = a * q * ruido(t, i * 9); const s = r * W * (.94 + .1 * ruido(t, i * 4)); b.drawImage(fuego, x * W - s, y * P - s, s * 2, s * 2); });
  if (v.mar) { const [x0, y0, x1, y1] = v.mar, s = brillo('#ffe6b0'); for (let i = 0; i < 46; i++) {
    const c = t * (.35 + mota(i, 1) * .4) + mota(i, 2) * 9, n = Math.floor(c), q = c - n, x = (x0 + (x1 - x0) * mota(i, n + 3)) * W, y = (y0 + (y1 - y0) * mota(i, n + 7)) * P;
    b.globalAlpha = a * Math.sin(q * Math.PI) * .6; b.drawImage(s, x - W * .022, y - W * .004, W * .044, W * .008); } }
  b.globalCompositeOperation = 'source-over';
  if (v.vapor) for (let i = 0; i < 11; i++) { const q = (t * .16 + i / 11) % 1, x = (v.vapor[0] + Math.sin(q * 5 + i) * .016 + q * .05) * W, y = (v.vapor[1] - q * .15) * P; punto(b, humo(), x, y, W * (.025 + q * .075), a * Math.sin(q * Math.PI) * .55); }
  if (v.neblina) for (let i = 0; i < 6; i++) { const q = (t * .012 + i / 6) % 1, x = (-.35 + q * 1.7) * W, r = W * (.3 + mota(i, 4) * .16); b.globalAlpha = a * .26 * Math.sin(q * Math.PI); b.drawImage(humo(), x - r, (v.neblina + mota(i, 5) * .03) * P - r * .16, r * 2, r * .32); }
  // Pétalos de pastora que lleva el viento de diciembre.
  for (let i = 0; i < 13; i++) {
    const c = t * (.055 + mota(i, 1) * .05) + mota(i, 2), n = Math.floor(c), q = c - n, x = (-.08 + q * 1.16) * W, y = (.55 + mota(i, n + 9) * .4 + Math.sin(q * 7 + i) * .03 - q * .1) * P, r = W * (.008 + mota(i, 6) * .007);
    b.save(); b.translate(x, y); b.rotate(t * (1 + mota(i, 7)) + i); b.scale(1, .35 + .5 * Math.abs(Math.sin(t * 2 + i))); b.globalAlpha = a * .85 * Math.min(1, q * 8, (1 - q) * 8);
    b.fillStyle = i % 3 ? '#c8202c' : '#e4503c'; b.beginPath(); b.moveTo(-r * 1.5, 0); b.quadraticCurveTo(0, -r, r * 1.5, 0); b.quadraticCurveTo(0, r, -r * 1.5, 0); b.fill(); b.restore();
  }
  b.globalCompositeOperation = 'lighter';
}
/* La estrella que escribe el nombre: entra volando y enciende cada letra al pasar. */
function lugarEstrella(u) {
  const C = F.camino, [x0, y0] = C[0], fin = T.nombre + (C.length - 1) * T.letra;
  if (u < T.nombre) { const q = clamp((u - T.nombre + 1.5) / 1.5, 0, 1), e = 1 - (1 - q) ** 2; return [W * 1.08 + (x0 - W * 1.08) * e, -H * .03 + (y0 + H * .03) * e + Math.sin(e * Math.PI) * H * .07]; }
  if (u < fin) { const c = (u - T.nombre) / T.letra, i = Math.floor(c), q = c - i, [xa, ya] = C[i], [xb, yb] = C[i + 1]; return [xa + (xb - xa) * q, ya + (yb - ya) * q - Math.sin(q * Math.PI) * F.tam * .28]; }
  const q = (u - fin) / 1.3, [x, y] = C.at(-1); return [x + q * W * .5, y - q * q * H * .22 - q * H * .04];
}
function animaCielo(g, t, fin) {
  const oro = brillo('#ffe2a0'), sale = T.nombre + F.letras * T.letra + 1;
  if (t > T.nombre - 1.5 && t < sale) {
    const luz = sube(t, T.nombre - 1.5, .3) * (1 - sube(t, sale - .6, .6));
    for (let i = 26; i >= 0; i--) { const u = t - i * .022; if (u < T.nombre - 1.5) continue; const [x, y] = lugarEstrella(u), q = 1 - i / 27; punto(g, oro, x + (mota(i, 1) - .5) * i * .5, y + (mota(i, 2) - .5) * i * .5 + i * .25, W * (.007 + .016 * q * q), luz * q * .6); }
    const [x, y] = lugarEstrella(t); punto(g, oro, x, y, W * .058, luz);
  }
  // Estrellas fugaces de vez en cuando.
  const c = (t - fin - 9) / 11; if (c > 0) { const n = Math.floor(c), q = (c - n) * 11 / 1.1; if (q < 1) for (let i = 0; i < 18; i++) { const e = q - i * .018; if (e > 0) punto(g, oro, W * (.95 - mota(n, 3) * .35 - e * .5), cieloAlto * (.05 + mota(n, 4) * .3 + e * .35), W * .016 * (1 - i / 18), Math.sin(q * Math.PI) * (1 - i / 18)); } }
  // Pólvora al terminar el saludo.
  for (const empieza of [fin + 3.2, ...F.polvoras]) for (let i = 0; i < 9; i++) { const u = t - empieza - i * .75 - mota(i, F.sem % 97) * .3; if (u < -.7 || u > 2.2) continue;
    const x = W * (.12 + .76 * mota(i, F.sem % 89)), y = cieloAlto * (.12 + .8 * mota(i, F.sem % 83)), s = brillo(['#ffd27a', '#ff7a6b', '#8fd0ff', '#a8f0a0'][(i + F.sem) % 4]);
    if (u < 0) { const q = 1 + u / .7; for (let j = 0; j < 6; j++) punto(g, oro, x, y + (1 - q + j * .03) * H * .22, W * .012, .6 * (1 - j / 6)); continue; }
    const r = W * .21 * (1 - Math.exp(-u * 2.6)) * (.8 + .4 * mota(i, 8)), m = 34;
    for (let j = 0; j < m; j++) { const a = j / m * 6.283, z = .55 + .45 * mota(j, i); for (let e = 0; e < 3; e++) punto(g, s, x + Math.cos(a) * r * z * (1 - e * .07), y + Math.sin(a) * r * z * (1 - e * .07) + u * u * H * .012, W * (.021 - e * .005), (1 - u / 2.2) * (1.05 - e * .28) * (u > 1.1 ? .6 + .4 * Math.sin(t * 30 + j) : 1)); }
  }
  // Chispas donde la persona toca.
  F.toques = F.toques.filter(q => t - q.t < 1.6);
  for (const q of F.toques) { const u = t - q.t; for (let j = 0; j < 24; j++) { const a = mota(j, q.s) * 6.283, r = W * .2 * mota(j, q.s + 1) * (1 - Math.exp(-u * 3)); punto(g, oro, q.x + Math.cos(a) * r, q.y + Math.sin(a) * r + u * u * H * .05, W * .017, (1 - u / 1.6) * .9); } }
}
