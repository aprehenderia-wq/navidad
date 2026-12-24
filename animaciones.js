/* Movimiento de cada escena. Las posiciones son fracciones de la pintura (0 a 1).
   vapor: de dónde sale; neblina: a qué altura pasa. */
const VIDA = {
  corredor: { neblina: .40 },
  parque: { neblina: .42 },
  tamaleada: { vapor: [.325, .612], neblina: .41 },
  cafetal: { neblina: .44 },
  caribe: {  },
  guanacaste: {  }
};
const mota = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
let nube;
function humo() {
  if (nube) return nube;
  nube = document.createElement('canvas'); nube.width = nube.height = 64; const g = nube.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, 'rgba(214,222,245,.55)'); d.addColorStop(.5, 'rgba(214,222,245,.2)'); d.addColorStop(1, 'rgba(214,222,245,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return nube;
}
/* Lo que se mueve dentro de la pintura. te: segundos desde que apareció esta escena. */
function animaEscena(b, t, te, clave) {
  const v = VIDA[clave], a = sube(te, 1.5, 2);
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
