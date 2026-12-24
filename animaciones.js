/* Movimiento de cada escena. Las posiciones son fracciones de la pintura (0 a 1).
   llamas: luces que titilan [x, y, tamaño, fuerza]; vapor: de dónde sale; neblina: a qué altura pasa. */
const VIDA = {
  corredor: { llamas: [[.468, .655, .10, .5], [.33, .56, .2, .22]], neblina: .40 },
  parque: { llamas: [[.103, .585, .07, .5], [.216, .585, .06, .5], [.576, .585, .06, .5], [.76, .593, .07, .5], [.375, .66, .16, .3], [.5, .59, .12, .2]], neblina: .42 },
  tamaleada: { llamas: [[.353, .672, .13, .9], [.35, .68, .26, .35], [.205, .59, .08, .5], [.682, .587, .06, .5]], vapor: [.325, .612], neblina: .41 },
  cafetal: { llamas: [[.49, .575, .14, .35], [.205, .58, .08, .35]], neblina: .44 },
  caribe: { llamas: [[.334, .715, .10, .55], [.35, .613, .06, .45], [.275, .635, .11, .25]] },
  guanacaste: { llamas: [[.72, .775, .12, .55], [.607, .785, .07, .6], [.8, .79, .07, .6], [.372, .65, .10, .6]] }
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
/* Unos pétalos donde la persona toca. */
function animaCielo(g, t) {
  F.toques = F.toques.filter(q => t - q.t < 1.8); g.globalCompositeOperation = 'source-over';
  for (const q of F.toques) { const u = t - q.t; for (let j = 0; j < 9; j++) { const a = mota(j, q.s) * 6.283, r = W * (.05 + .1 * mota(j, q.s + 1)) * (1 - Math.exp(-u * 3)); g.globalAlpha = Math.min(1, (1.8 - u) * 1.5); hoja(g, q.x + Math.cos(a) * r, q.y + Math.sin(a) * r + u * u * H * .025, W * .011, u * 3 + j, .3 + .6 * Math.abs(Math.sin(u * 4 + j)), j % 3 ? '#d8242f' : '#f0604a'); } }
  g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
}
