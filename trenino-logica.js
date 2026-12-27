'use strict';
/* Le regole del Trenino, senza grafica: le usano la pagina e le partite simulate. Misure per una sala di 390x600.
   La testa va sempre avanti e gira verso il dito. Chi viene toccato si mette subito dietro alla testa e gli altri scalano.
   Contro i bordi si scivola. La partita finisce se la testa sbatte nel trenino o in un guardasala. */
const M = { w: 42, h: 56, passo: 38, vel: 145, velMax: 205, accelera: 3, gira: 7.4, prende: 40, sbatte: 24, guardia: 32, attesi: 3 };
const GUARDIE = [5, 13, 21]; // a che lunghezza entra ogni guardasala
function nuovaPartita(W, H) {
  const u = Math.sqrt(W * H / (390 * 600)), G = { W, H, u, x: W / 2, y: H * .6, a: -Math.PI / 2, voglio: null, via: [], coda: [], attesi: [], guardie: [], ora: 0, urto: 0, fine: '' };
  for (let i = 0; i < 40; i++) G.via.push({ x: G.x, y: G.y + i * 4 }); // la strada già fatta, dalla testa indietro
  while (G.attesi.length < M.attesi) G.attesi.push(posto(G));
  return G;
}
const lontano = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function posto(G) { // un punto libero: lontano dalla testa, dal trenino e dagli altri
  let meglio, mv = -1e9;
  for (let i = 0; i < 40; i++) {
    const p = { x: (.09 + Math.random() * .82) * G.W, y: (.08 + Math.random() * .84) * G.H, t: G.ora };
    const v = Math.min(lontano(p, G) - 100 * G.u, ...G.coda.map(c => lontano(p, c) - 55 * G.u), ...G.attesi.map(c => lontano(p, c) - 90 * G.u), ...G.guardie.map(c => lontano(p, c) - 70 * G.u));
    if (v >= 0) return p; if (v > mv) { mv = v; meglio = p; }
  }
  return meglio;
}
const velocita = G => Math.min(M.velMax, M.vel + G.coda.length * M.accelera) * G.u;
function avanza(G, dt) { // restituisce gli eventi: {preso:i} o {guardia:i}
  const ev = []; if (G.fine) return ev; G.ora += dt; const u = G.u, mx = M.w * .55 * u, my = M.h * .52 * u;
  if (G.voglio != null) { let d = Math.atan2(Math.sin(G.voglio - G.a), Math.cos(G.voglio - G.a)); G.a += Math.max(-M.gira * dt, Math.min(M.gira * dt, d)); }
  let vx = Math.cos(G.a), vy = Math.sin(G.a); const v = velocita(G);
  // sul bordo si scivola: resta solo la direzione lungo la parete
  const bx = (G.x <= mx && vx < 0) || (G.x >= G.W - mx && vx > 0), by = (G.y <= my && vy < 0) || (G.y >= G.H - my && vy > 0);
  if (bx) { vx = 0; vy = by ? (G.y < G.H / 2 ? 1 : -1) : (Math.sign(vy) || 1); if (by) { G.voglio = null; } G.a = Math.atan2(vy, vx); }
  else if (by) { vy = 0; vx = Math.sign(vx) || 1; G.a = Math.atan2(vy, vx); }
  G.x = Math.max(mx, Math.min(G.W - mx, G.x + vx * v * dt)); G.y = Math.max(my, Math.min(G.H - my, G.y + vy * v * dt));
  if (lontano(G, G.via[0]) >= 3) G.via.unshift({ x: G.x, y: G.y });
  // ognuno sta sulla strada a distanza fissa da chi lo precede; quando entra uno nuovo gli altri scalano piano
  const s = M.passo * u; G.coda.forEach((c, i) => { const m = (i + 1) * s; c.d += Math.max(-1, Math.min(1, (m - c.d) / 8)) * Math.min(Math.abs(m - c.d), v * 2.2 * dt); });
  let d = lontano(G, G.via[0]), i = 0, k = 1; const ord = G.coda;
  while (i < ord.length) { while (k < G.via.length && d + lontano(G.via[k - 1], G.via[k]) < ord[i].d) { d += lontano(G.via[k - 1], G.via[k]); k++; }
    if (k >= G.via.length) { const z = G.via[G.via.length - 1]; ord[i].x = z.x; ord[i].y = z.y; i++; continue; }
    const l = lontano(G.via[k - 1], G.via[k]) || 1, f = Math.max(0, Math.min(1, (ord[i].d - d) / l)); ord[i].x = G.via[k - 1].x + (G.via[k].x - G.via[k - 1].x) * f; ord[i].y = G.via[k - 1].y + (G.via[k].y - G.via[k - 1].y) * f; i++; }
  G.via.length = Math.min(G.via.length, k + 60);
  G.attesi.forEach((p, i) => { if (p && lontano(p, G) < M.prende * u) { G.coda.unshift({ x: p.x, y: p.y, d: 0, t: G.ora }); ev.push({ preso: i }); G.attesi[i] = null; G.attesi[i] = posto({ ...G, attesi: G.attesi.filter(Boolean) }); } });
  if (GUARDIE.includes(G.coda.length) && G.guardie.length <= GUARDIE.indexOf(G.coda.length)) {
    let b = null; for (let i = 0; i < 30; i++) { const p = { x: (.12 + Math.random() * .76) * G.W, y: (.12 + Math.random() * .76) * G.H }; if (!b || lontano(p, G) > lontano(b, G)) b = p; }
    const a = Math.random() * 6.3; G.guardie.push({ ...b, vx: Math.cos(a), vy: Math.sin(a), t: G.ora }); ev.push({ guardia: G.guardie.length - 1 });
  }
  for (const g of G.guardie) { if (G.ora - g.t < 1.4) continue; const w = 46 * u, x = g.x + g.vx * w * dt, y = g.y + g.vy * w * dt;
    if (x < 26 * u || x > G.W - 26 * u) g.vx *= -1; if (y < 34 * u || y > G.H - 34 * u) g.vy *= -1;
    const c = G.coda.find(c => lontano(c, { x, y }) < 34 * u); // il trenino gli sbarra la strada: torna indietro
    if (c) { const l = lontano(c, g) || 1; g.vx = (g.x - c.x) / l; g.vy = (g.y - c.y) / l; }
    g.x = Math.max(24 * u, Math.min(G.W - 24 * u, g.x + g.vx * w * dt)); g.y = Math.max(32 * u, Math.min(G.H - 32 * u, g.y + g.vy * w * dt)); }
  // un urto conta se dura un attimo: gli sfioramenti si perdonano
  const coda = G.coda.some(c => c.d > s * 2.6 && lontano(c, G) < M.sbatte * u), gu = G.guardie.some(g => G.ora - g.t > 1.4 && lontano(g, G) < M.guardia * u);
  G.urto = coda || gu ? G.urto + dt : 0; if (G.urto > .07) G.fine = gu ? 'guardia' : 'coda';
  return ev;
}
if (typeof module !== 'undefined') module.exports = { nuovaPartita, avanza, M, GUARDIE, lontano, velocita };
