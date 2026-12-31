/* Bewegte Übungszeichnungen: Figur aus Gelenken, Haltungen je Übung, Texte. Kein DOM. */
var MOVES = (function () {
  'use strict';
  const R = Math.PI / 180, r1 = v => Math.round(v * 10) / 10;
  const TH = 38, SH = 37, TO = 46, UA = 27, FA = 26;
const C = { skin: '#e6ab80', skinD: '#b57f5b', shirt: '#3b9fd8', shirtD: '#22688f', short: '#586a75', shortD: '#3d4b53', shoe: '#ff5b4e', shoeD: '#a93a32', hair: '#5b3e2c', eq: '#b4c2c9', eqD: '#73858f', pad: '#8596a0', wood: '#b98a4e', band: '#f3c86f', line: '#6fe0ae' };
  const warn = [];

  /* ---------- Zeichenhilfen ---------- */
  const P2 = p => r1(p[0]) + ',' + r1(p[1]);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const ln = (a, b, w, c, x = '') => `<path d="M${P2(a)}L${P2(b)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${x}/>` + (w >= 5 && !x ? `<path d="M${r1(a[0] - w * .16)},${r1(a[1] - w * .2)}L${r1(b[0] - w * .16)},${r1(b[1] - w * .2)}" stroke="#fff" stroke-opacity=".22" stroke-width="${r1(w * .26)}" stroke-linecap="round" fill="none"/>` : '');
  const ci = (p, r, c, x = '') => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" fill="${c}" ${x}/>`;
  const re = (x, y, w, h, c, a = 0, rx = 4) => `<g${a ? ` transform="rotate(${r1(a)} ${r1(x)} ${r1(y)})"` : ''}><rect x="${r1(x - w / 2)}" y="${r1(y - h / 2)}" width="${w}" height="${h}" rx="${rx}" fill="${c}"/><rect x="${r1(x - w / 2 + 1.4)}" y="${r1(y - h / 2 + 1.2)}" width="${r1(Math.max(1, w - 2.8))}" height="${r1(Math.min(3, h * .3))}" rx="1.5" fill="#fff" opacity=".2"/></g>`;
  const box = (x, y, w, h, c, rx = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}"/>` + (h >= 5 && w >= 5 && w < 300 ? (h > w ? `<rect x="${r1(x + w * .18)}" y="${y + 2}" width="${r1(Math.max(1, w * .16))}" height="${r1(h - 4)}" rx="1" fill="#fff" opacity=".2"/>` : `<rect x="${x + 2}" y="${y + 1}" width="${w - 4}" height="1.6" rx=".8" fill="#fff" opacity=".22"/>`) : '');
  const plate = p => ci(p, 20, '#1c252a') + ci(p, 19.2, 'none', 'stroke="#5d6e77" stroke-width="1.2"') + ci(p, 14.5, '#e2483c') + ci(p, 12.6, '#232e34') + ci(p, 5.4, '#b9c7ce') + ci(p, 2.4, '#4c5b63') + `<path d="M${r1(p[0] - 13)},${r1(p[1] - 11)}A17,17 0 0 1 ${r1(p[0] + 6)},${r1(p[1] - 16)}" stroke="#fff" stroke-opacity=".28" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const db = p => re(p[0], p[1], 14, 4.6, '#c4d0d6', 0, 2) + re(p[0] - 10, p[1], 8, 14, '#3a4850', 0, 2.5) + re(p[0] + 10, p[1], 8, 14, '#3a4850', 0, 2.5);
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const pol = (o, ang, l) => [o[0] + Math.cos(ang * R) * l, o[1] + Math.sin(ang * R) * l];

  /* Glied mit Kontur: halbe Breiten wa, wb, Mitte m; Licht von links oben */
  function shape(a, b, wa, wb, m) {
    let dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || .01; dx /= l; dy /= l;
    const n = [-dy, dx], c = mix(a, b, .42), q = 2 * m - (wa + wb) / 2, o = (p, w) => P2([p[0] + n[0] * w, p[1] + n[1] * w]);
    return `M${o(a, wa)}Q${o(c, q)} ${o(b, wb)}A${r1(wb)},${r1(wb)} 0 0 0 ${o(b, -wb)}Q${o(c, -q)} ${o(a, -wa)}A${r1(wa)},${r1(wa)} 0 0 0 ${o(a, wa)}Z`;
  }
  function limb(a, b, wa, wb, c, m = (wa + wb) / 2, hi = .2) {
    const sh = (p, w, k) => [p[0] + k * w * .5, p[1] + k * w * .55];
    return `<path d="${shape(a, b, wa, wb, m)}" fill="${c}"/>` + `<path d="${shape(sh(a, wa, .62), sh(b, wb, .62), wa * .5, wb * .5, m * .5)}" fill="#000" opacity=".14"/>` + `<path d="${shape(sh(a, wa, -.62), sh(b, wb, -.62), wa * .36, wb * .36, m * .36)}" fill="#fff" opacity="${hi}"/>`;
  }

  /* Zwei-Glieder-Gelenk: s = Beugerichtung */
  function ik(o, t, l1, l2, s, id) {
    let dx = t[0] - o[0], dy = t[1] - o[1], d = Math.hypot(dx, dy) || .01;
    const max = l1 + l2 - .3; if (d > max) { if (d > max + 2.5) warn.push(id + ' zu weit ' + r1(d - max)); dx *= max / d; dy *= max / d; d = max; }
    d = Math.max(d, Math.abs(l1 - l2) + .5);
    const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), b = Math.atan2(dy, dx) + s * a;
    return [[o[0] + Math.cos(b) * l1, o[1] + Math.sin(b) * l1], [o[0] + dx, o[1] + dy]];
  }
  const fk = (o, a, l) => { const k = pol(o, a[0], l[0]); return [k, pol(k, a[1], l[1])]; };

  /* ---------- Körperteile ---------- */
  const shoe = (a, ang, d) => `<g transform="translate(${P2(a)}) rotate(${r1(ang)})"><path d="M-6.2,-3.4C-7.4,0 -7.3,3 -6.4,4.4L13.4,4.4C15,3.4 14,.9 11,.2C7.4,-.6 5.4,-2.4 4.2,-4.6Z" fill="${d ? C.shoeD : C.shoe}"/><path d="M-6.8,3.4H14.4Q14.8,6 12.6,6H-5.4Q-7,6 -6.8,3.4Z" fill="${d ? '#a9b4b9' : '#f3f6f7'}"/>${d ? '' : '<path d="M1.6,-3.4l5,3.2M.2,-1.4l4.2,2.6" stroke="#fff" stroke-width="1" opacity=".75" stroke-linecap="round"/>'}</g>`;
  function leg(h, k, a, ang, d) {
    const sk = d ? C.skinD : C.skin, st = d ? C.shortD : C.short, m = mix(h, k, .6);
    return limb(h, k, 9.4, 6.4, sk, 8.6) + limb(k, a, 6.3, 4, sk, 6.2) + limb(mix(k, a, .76), a, 4.5, 4.2, d ? '#aab5ba' : '#eef2f4') + shoe(a, ang, d) + limb(h, m, 11.4, 9.9, st, 11) + (d ? '' : ln(mix(h, k, .1), mix(h, k, .56), 1.8, C.shirt, 'opacity=".9"'));
  }
  function arm(s, e, h, d) {
    const sk = d ? C.skinD : C.skin;
    return limb(s, e, 6, 4.8, sk, 6) + limb(e, h, 5, 3.6, sk, 4.9) + ci(h, 4.7, sk) + (d ? '' : ci(add(h, [-1.2, -1.4]), 1.9, '#fff', 'opacity=".18"')) + limb(s, mix(s, e, .52), 7.4, 6.6, d ? C.shirtD : C.shirt, 7.4);
  }
  const headS = (p, a) => `<g transform="translate(${P2(p)}) rotate(${r1(a)})"><path d="M-7,-5C-6.6,-12 4.6,-13 7.8,-7.4L8.8,-3.4L11.6,.6Q11.8,1.8 9.6,2L9.5,4.8C9.3,9.4 5.4,11.8 1.2,11.2L-4.4,8C-8,5 -7.8,0 -7,-5Z" fill="${C.skin}"/><path d="M-1.6,3.6C2.4,6.4 6,5.4 9.6,3.6C9.7,9.6 5.6,12.4 1,11.6C-2.4,10.8 -5,8.6 -5.4,5Z" fill="${C.hair}" opacity=".88"/><path d="M-6.4,5C-11.6,.6 -11.6,-8.4 -5.4,-12C.4,-15.2 8.6,-13.4 9,-7C5.6,-8.8 1.4,-8.4 -1,-5.4L-2.4,.2Z" fill="${C.hair}"/><path d="M-7.6,-8.6C-4.4,-12.8 1.6,-13.4 5.4,-11.4" stroke="#fff" stroke-opacity=".2" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="-2.6" cy="1.2" rx="1.9" ry="2.7" fill="${C.skinD}"/><path d="M5.2,-3.4l3,-.5" stroke="${C.hair}" stroke-width="1.3" stroke-linecap="round"/><circle cx="6.8" cy="-1.3" r="1.05" fill="#1d262b"/><path d="M6.6,6.2l2.6,-.3" stroke="#fff" stroke-opacity=".5" stroke-width=".9" stroke-linecap="round"/></g>`;
  const glow = (p, r) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" fill="url(#mg)"/>`;
  const shadow = (J) => { const x = Object.values(J).filter(p => p && p[1] > 150).map(p => p[0]); if (!x.length) return ''; const a = Math.min(...x) - 14, b = Math.max(...x) + 16; return `<ellipse cx="${r1((a + b) / 2)}" cy="201.5" rx="${r1((b - a) / 2 + 6)}" ry="5" fill="url(#sh)"/>`; };
  const FLOOR = '<rect x="-700" y="200" width="1700" height="60" fill="url(#boden)"/><path d="M-700,200H1000" stroke="#fff" stroke-opacity=".13"/>';

  /* ---------- Ansicht von der Seite, Blick nach rechts ---------- */
  function side(p, m, id) {
    const t = p.t || 0, tv = [Math.sin(t * R), -Math.cos(t * R)], fv = [Math.cos(t * R), Math.sin(t * R)], h = p.h, J = { h };
    const tl = p.to || TO, hn = p.hd || 25, s = J.s = [h[0] + tv[0] * tl, h[1] + tv[1] * tl], loc = q => [h[0] + tv[0] * q[0] + fv[0] * q[1], h[1] + tv[1] * q[0] + fv[1] * q[1]];
    const b = p.b || 0, ha = t + (p.n || 0);
    const hd = J.hd = [s[0] + Math.sin(ha * R) * hn, s[1] - Math.cos(ha * R) * hn];
    const A = (H, HA, HL, l, g) => HA ? fk(s, HA, l || [UA, FA]) : ik(s, HL ? loc(HL) : H, ...(l || [UA, FA]), g || 1, id + ' Arm');
    const L = (F, FAa, l) => FAa ? fk(h, FAa, l || [TH, SH]) : ik(h, F, ...(l || [TH, SH]), -1, id + ' Bein');
    [J.e, J.w] = A(p.H, p.HA, p.HL, p.la, m.es); [J.e2, J.w2] = p.G || p.GA || p.GL ? A(p.G, p.GA, p.GL, p.lg, m.es) : [J.e, J.w];
    [J.k, J.a] = L(p.F, p.FA, p.lf); [J.k2, J.a2] = p.E || p.EA ? L(p.E, p.EA, p.le) : [J.k, J.a];
    const f1 = p.fa ?? (p.FA ? p.FA[1] - 90 : 0), f2 = p.ea ?? (p.EA ? p.EA[1] - 90 : p.E ? 0 : f1);
    const q = (m.eq && m.eq(J, p)) || {}, far2 = [2, -1], at = (u, v, w = 1) => P2([h[0] + tv[0] * u + fv[0] * v - fv[0] * b * w, h[1] + tv[1] * u + fv[1] * v - fv[1] * b * w]);
    const T = tl / 46, body = `M${at(-7 * T, 9.5, 0)}Q${at(20 * T, 15.5, 1.7)} ${at(44 * T, 11.5, 0)}Q${at(56 * T, 5, 0)} ${at(54 * T, -4, 0)}Q${at(50 * T, -13, 0)} ${at(36 * T, -12.5, .5)}Q${at(20 * T, -9.5, 1.7)} ${at(2 * T, -13.5, 0)}Q${at(-10 * T, -11, 0)} ${at(-7 * T, 9.5, 0)}Z`;
    const torso = `<path d="${body}" fill="${C.shirt}"/><path d="M${at(48 * T, -9, .2)}Q${at(24 * T, -6, 1.8)} ${at(6 * T, -10, 0)}" stroke="#fff" stroke-opacity=".2" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M${at(42 * T, 9.5, .2)}Q${at(20 * T, 13, 1.8)} ${at(0, 8, 0)}" stroke="#000" stroke-opacity=".17" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M${at(3 * T, 11, 0)}Q${at(-1 * T, 0, 0)} ${at(4 * T, -13.6, 0)}Q${at(-12 * T, -13, 0)} ${at(-9 * T, 0, 0)}Q${at(-9 * T, 10, 0)} ${at(3 * T, 11, 0)}Z" fill="${C.short}"/>`;
    const neck = limb(mix(s, hd, .1), mix(s, hd, .7), 5.6, 5, C.skin, 5.2, .1);
    const x = 19, back = m.bl ? ln([h[0] - fv[0] * x - tv[0] * 8, h[1] - fv[1] * x - tv[1] * 8], [s[0] - fv[0] * x + tv[0] * 22, s[1] - fv[1] * x + tv[1] * 22], 3.2, C.line, 'stroke-dasharray=".1 7"') : '';
    const fr = (a, c) => { const d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [(c[1] - a[1]) / d, -(c[0] - a[0]) / d]; }, off = (p0, n, k) => [p0[0] + n[0] * k, p0[1] + n[1] * k], n1 = fr(h, J.k), n2 = fr(J.k, J.a);
    const G = { brust: () => glow(loc([36, 7]), 13), ruecken: () => glow(loc([36, -7]), 13), lat: () => glow(loc([27, -4]), 14), lende: () => glow(loc([13, -7]), 13), bauch: () => glow(loc([20, 6]), 13), po: () => glow(loc([-2, -8]), 13), hbeuger: () => glow(loc([0, 8]), 11), schulter: () => glow(s, 11), trizeps: () => glow(mix(s, J.e, .55), 10), bizeps: () => glow(mix(s, J.e, .55), 10), unterarm: () => glow(mix(J.e, J.w, .4), 10), quad: () => glow(off(mix(h, J.k, .52), n1, 3), 12), hams: () => glow(off(mix(h, J.k, .55), n1, -4), 12), wade: () => glow(off(mix(J.k, J.a, .36), n2, -2.5), 10) };
    const mu = (m.mu || []).map(k => G[k] ? G[k]() : '').join('');
    return { J, svg: (m.floor === 0 ? '' : FLOOR + shadow(J)) + (q.back || '') + arm(add(s, far2), add(J.e2, far2), J.w2, 1) + leg(h, J.k2, J.a2, f2, 1) + (q.mid0 || '') + neck + torso + headS(hd, ha) + (q.mid || '') + leg(h, J.k, J.a, f1, 0) + (q.leg || '') + arm(s, J.e, J.w, 0) + mu + (q.front || '') + back };
  }

  /* ---------- Ansicht von oben, Blick nach oben im Bild ---------- */
  function top(p, m, id) {
    const c = p.c, J = { c, sr: [c[0] + 20, c[1]], sl: [c[0] - 20, c[1]] };
    const lr = p.lr || [UA, FA], ll = p.ll || [UA, FA];
    [J.er, J.r] = p.RA ? fk(J.sr, p.RA, lr) : ik(J.sr, p.R, ...lr, m.sr || 1, id + ' R');
    [J.el, J.l] = p.LA ? fk(J.sl, p.LA, ll) : ik(J.sl, p.L, ...ll, m.sl || -1, id + ' L');
    const q = (m.eq && m.eq(J, p)) || {}, x = c[0], y = c[1];
    const G = { brust: () => glow([x - 11, y - 10], 11) + glow([x + 11, y - 10], 11), hschulter: () => glow([x - 17, y + 5], 11) + glow([x + 17, y + 5], 11), bauch: () => glow([x, y - 8], 15) };
    return { J, svg: `<ellipse cx="${r1(x)}" cy="${r1(y + 4)}" rx="70" ry="44" fill="url(#sh)"/>` + (q.back || '') + arm(J.sr, J.er, J.r, 0) + arm(J.sl, J.el, J.l, 0) + `<path d="M${r1(x - 30)},${r1(y)}C${r1(x - 30)},${r1(y - 13)} ${r1(x - 14)},${r1(y - 16)} ${r1(x)},${r1(y - 15)}S${r1(x + 30)},${r1(y - 13)} ${r1(x + 30)},${r1(y)}S${r1(x + 14)},${r1(y + 14)} ${r1(x)},${r1(y + 13)}S${r1(x - 30)},${r1(y + 13)} ${r1(x - 30)},${r1(y)}Z" fill="${C.shirt}"/><path d="M${r1(x - 24)},${r1(y - 7)}Q${r1(x - 10)},${r1(y - 12)} ${r1(x)},${r1(y - 11)}" stroke="#fff" stroke-opacity=".22" stroke-width="4" stroke-linecap="round" fill="none"/>` + (m.mu || []).map(k => G[k] ? G[k]() : '').join('') + `<path d="M${r1(x - 3)},${r1(y - 14)}l3,-4.6l3,4.6z" fill="${C.skin}"/>` + ci([x, y - 3], 11.6, C.skin) + ci([x - 11, y - 2], 2.4, C.skinD) + ci([x + 11, y - 2], 2.4, C.skinD) + ci([x, y - 1.4], 11, C.hair) + `<path d="M${r1(x - 6.5)},${r1(y - 5)}Q${r1(x - 1)},${r1(y - 10)} ${r1(x + 5)},${r1(y - 7)}" stroke="#fff" stroke-opacity=".22" stroke-width="2.6" fill="none" stroke-linecap="round"/>` + (q.front || '') };
  }

  /* ---------- Ansicht von vorn ---------- */
  function front(p, m, id) {
    const c = p.c, r = p.r || 0, u = [Math.sin(r * R), -Math.cos(r * R)], v = [Math.cos(r * R), Math.sin(r * R)], at = (a, b) => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b], Q = (a, b) => P2(at(a, b));
    const J = { c, sr: at(TO, 17), sl: at(TO, -17), hr: at(0, 9), hl: at(0, -9), hd: at(TO + 25, 0) };
    [J.er, J.r] = p.RA ? fk(J.sr, p.RA, p.lr || [UA, FA]) : ik(J.sr, p.R, ...(p.lr || [UA, FA]), 1, id + ' R');
    [J.el, J.l] = p.LA ? fk(J.sl, p.LA, p.ll || [UA, FA]) : ik(J.sl, p.L, ...(p.ll || [UA, FA]), -1, id + ' L');
    [J.kr, J.ar] = p.FA ? fk(J.hr, p.FA, p.lf || [TH, SH]) : ik(J.hr, p.F, ...(p.lf || [TH, SH]), -1, id + ' FR');
    [J.kl, J.al] = p.EA ? fk(J.hl, p.EA, p.le || [TH, SH]) : ik(J.hl, p.E, ...(p.le || [TH, SH]), 1, id + ' FL');
    const q = (m.eq && m.eq(J, p)) || {}, ft = (a, d) => `<g transform="translate(${P2(a)}) rotate(${m.foot ?? 0})"><path d="M-5,-3.6Q-6.4,4.4 0,5.6Q6.4,4.4 5,-3.6Z" fill="${d ? C.shoeD : C.shoe}"/><path d="M-5.4,2.6Q0,8 5.4,2.6Q5,6.2 0,6.4Q-5,6.2 -5.4,2.6Z" fill="#f3f6f7"/></g>`;
    const L = (h, k, a, d) => { const sk = d ? C.skinD : C.skin; return limb(h, k, 9, 6.2, sk, 8.4) + limb(k, a, 6.2, 4, sk, 6) + limb(mix(k, a, .78), a, 4.5, 4.2, '#eef2f4') + ft(a, d) + limb(h, mix(h, k, .62), 10.8, 9.6, d ? C.shortD : C.short, 10.4); };
    const G = { seite: () => glow(at(16, 10), 13), hueftseite: () => glow(at(-5, 13), 11) + glow(at(-5, -13), 11) };
    return { J, svg: FLOOR + shadow(J) + (q.back || '') + L(J.hl, J.kl, J.al, m.dl) + L(J.hr, J.kr, J.ar, 0) + limb(at(TO, 0), at(TO + 16, 0), 5.8, 5.4, C.skin, 5.6, .1) + `<path d="M${Q(-3, -13)}Q${Q(20, -13)} ${Q(TO - 6, -20)}Q${Q(TO + 6, -20)} ${Q(TO + 7, -7)}Q${Q(TO + 3, 0)} ${Q(TO + 7, 7)}Q${Q(TO + 6, 20)} ${Q(TO - 6, 20)}Q${Q(20, 13)} ${Q(-3, 13)}Z" fill="${C.shirt}"/><path d="M${Q(TO - 4, -14)}Q${Q(24, -9)} ${Q(6, -9)}" stroke="#fff" stroke-opacity=".2" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M${Q(4, -13)}L${Q(4, 13)}Q${Q(-9, 13)} ${Q(-9, 0)}Q${Q(-9, -13)} ${Q(4, -13)}Z" fill="${C.short}"/>` +
      `<g transform="translate(${P2(J.hd)}) rotate(${r1(r)})"><circle cx="-9.6" cy="1" r="2.2" fill="${C.skinD}"/><circle cx="9.6" cy="1" r="2.2" fill="${C.skinD}"/><path d="M-9,-4C-9,-13 9,-13 9,-4L8.4,4C7.4,10 3.4,12 0,12S-7.4,10 -8.4,4Z" fill="${C.skin}"/><path d="M-8.6,2.4C-5,6 5,6 8.6,2.4C8.4,9.8 4,12.6 0,12.6S-8.4,9.8 -8.6,2.4Z" fill="${C.hair}" opacity=".88"/><path d="M-9.8,-1C-11.4,-13.6 11.4,-13.6 9.8,-1Q8.4,-7.4 0,-7.6T-9.8,-1Z" fill="${C.hair}"/><path d="M-5.4,-2.6h3M2.4,-2.6h3" stroke="${C.hair}" stroke-width="1.2" stroke-linecap="round"/><circle cx="-3.8" cy="-.4" r="1.1" fill="#1d262b"/><circle cx="3.8" cy="-.4" r="1.1" fill="#1d262b"/><path d="M-2,7.4Q0,8.6 2,7.4" stroke="#fff" stroke-opacity=".6" stroke-width="1" fill="none" stroke-linecap="round"/></g>` + arm(J.sl, J.el, J.l, 0) + arm(J.sr, J.er, J.r, 0) + (m.mu || []).map(k => G[k] ? G[k]() : '').join('') + (q.front || '') };
  }

  /* ---------- Gangarten ---------- */
  function gait(u, o) {
    const run = o.run, st = run ? .38 : .6, S = run ? 21 : 25, lift = run ? 24 : 11, hx = 160;
    const f = v => { v = ((v % 1) + 1) % 1; if (v < st) { const k = v / st; return [hx + S * (1 - 2 * k) + (run ? -4 : 0), 195 - (k > .72 ? (k - .72) * 22 : 0), k < .15 ? -14 * (1 - k / .15) : k > .6 ? (k - .6) * 75 : 0]; } const w = (v - st) / (1 - st), e = w * w * (3 - 2 * w); return [hx - S + 2 * S * e + (run ? -4 : 0), 189 + 6 * e - lift * Math.sin(Math.PI * Math.min(1, w * 1.05)), 30 - 44 * e]; };
    const n = f(u), g = f(u + .5), bob = Math.sin(u * 4 * Math.PI + (run ? .6 : 0)) * (run ? 3 : 1.2), sw = Math.cos(u * 2 * Math.PI);
    const p = { h: [hx, (run ? 124 : 126) + bob], t: o.t ?? (run ? 7 : 2), F: n.slice(0, 2), E: g.slice(0, 2), fa: n[2], ea: g[2], u };
    if (o.carry === 'ball') Object.assign(p, { HL: [30, 24], GL: [30, 24] });
    else if (o.carry === 'db') Object.assign(p, { HA: [90 + sw * 4, 88 + sw * 4], GA: [90 - sw * 4, 88 - sw * 4] });
    else if (run) Object.assign(p, { HA: [95 + sw * 32, 10 + sw * 26], GA: [95 - sw * 32, 10 - sw * 26] });
    else Object.assign(p, { HA: [90 + sw * 20, 74 + sw * 18], GA: [90 - sw * 20, 74 - sw * 18] });
    return p;
  }
  const ground = p => ({ back: [0, 1, 2, 3, 4, 5].map(i => ln([((i * 64 - p.u * 100 * (p.fast || 1)) % 384 + 384) % 384 - 30, 208], [((i * 64 - p.u * 100) % 384 + 384) % 384 - 12, 208], 3, '#ffffff2b')).join('') });
  function elli(u) { const a = u * 2 * Math.PI, f = b => [156 + 25 * Math.cos(b), 178 + 8 * Math.sin(b)], n = f(a), g = f(a + Math.PI), s = Math.cos(a); return { h: [150, 116 + Math.sin(2 * a)], t: 3, F: n, E: g, fa: 6 * Math.sin(a), ea: -6 * Math.sin(a), H: [194 - 9 * s, 96], G: [194 + 9 * s, 96] }; }

  /* ---------- Geräte ---------- */
  const mat = (x, w) => box(x, 199, w, 5, '#3f7f9c', 2);
  const mach = (x, y = 24) => box(x - 5, y, 10, 196 - y, C.eqD) + box(x - 26, 194, 52, 6, C.eqD);
  const pull = (J, y = 14) => ln([110, y], [215, y], 6, C.eqD) + ln([110, y], [110, -20], 6, C.eqD) + ln([215, y], [215, -20], 6, C.eqD);
  const deadl = top => J => ({ back: top < 200 ? box(140, top, 40, 200 - top, C.wood) : '', mid0: plate(J.w), front: ci(J.w, 3.5, '#aab5ba') });

  const stand = { h: [150, 121], t: 0, F: [150, 195], H: [156, 125] };
  const M = {
    /* ===== Studio ===== */
    brust: { v: 's', br: 1, k: [{ h: [112, 146], t: -4, F: [152, 195], H: [128, 110] }, { H: [159, 105] }],
      eq: J => ({ back: mach(78) + re(91, 118, 11, 66, C.pad, -4) + box(90, 159, 48, 9, C.pad) + box(108, 168, 8, 30, C.eqD) + ln([100, 34], [82, 34], 7, C.eqD) + ln([100, 34], add(J.w, [0, 0]), 5, C.eq), front: ln(add(J.w, [-2, -7]), add(J.w, [2, 7]), 6, C.pad) }),
      s: ['Sitz so einstellen, dass die Griffe auf Höhe der Brustmitte sind.', 'Rücken ans Polster, Füße fest auf den Boden, Schultern nach hinten unten ziehen.', 'Griffe ruhig nach vorn drücken, bis die Arme fast gestreckt sind.', 'In etwa 3 Sekunden zurück, bis du eine leichte Dehnung in der Brust merkst.'],
      a: ['Schultern bleiben hinten, sie wandern nicht mit nach vorn.', 'Handgelenke gerade halten.', 'Ellbogen etwas unter Schulterhöhe.'], f: ['Der untere Rücken löst sich vom Polster: Gewicht zu schwer.', 'Arme hart durchdrücken.'],
      r: 'Das Polster stützt dich. Bleib von Po bis Schulter dran, dann ist die Übung für L4/L5 gut geeignet.', m: 'Brust, vordere Schulter, Trizeps' },
    fly: { v: 't', br: 1, k: [{ c: [160, 135], R: [229, 122], L: [91, 122] }, { R: [165, 86], L: [155, 86] }],
      eq: J => ({ back: box(300, 135, 14, 40, C.eqD) + box(6, 135, 14, 40, C.eqD) + ln([302, 155], J.r, 2.5, C.eqD) + ln([18, 155], J.l, 2.5, C.eqD), front: re(...J.r, 6, 14, C.pad, 0, 3) + re(...J.l, 6, 14, C.pad, 0, 3) }),
      s: ['Rollen auf Schulterhöhe stellen, je einen Griff nehmen, einen kleinen Schritt nach vorn, ein Fuß steht vorn.', 'Arme öffnen, Ellbogen leicht gebeugt. Dieser Winkel bleibt die ganze Zeit gleich.', 'Hände in einem weiten Bogen vor der Brust zusammenführen, als würdest du einen Baum umarmen.', 'Eine Sekunde halten, langsam wieder öffnen.'],
      a: ['Bauch leicht anspannen, Rippen unten lassen.', 'Hände höchstens so weit öffnen, dass die Schulter sich gut anfühlt.', 'Leichtes Gewicht, saubere Bewegung.'], f: ['Ellbogen beugen und strecken, dann wird es ein Drücken.', 'Ins Hohlkreuz gehen oder mit dem Körper Schwung holen.'],
      r: 'Durch die Schrittstellung zieht dich das Kabel nicht ins Hohlkreuz. Zieht es trotzdem, nimm die Butterfly-Maschine mit Rückenpolster.', m: 'Mitte der Brust' },
    rudern: { v: 's', br: 1, k: [{ h: [118, 150], t: 6, F: [160, 195], H: [172, 118] }, { H: [139, 126] }],
      eq: J => ({ back: box(94, 163, 48, 9, C.pad) + box(112, 172, 8, 26, C.eqD) + mach(286, 60) + ln([284, 118], J.w, 2.5, C.eqD) + ln([144, 126], [144, 196], 6, C.eqD), mid: re(142, 113, 10, 40, C.pad, 6), front: ln(add(J.w, [0, -7]), add(J.w, [0, 7]), 6, C.pad) }),
      s: ['Brustpolster so einstellen, dass du die Griffe mit fast gestreckten Armen erreichst.', 'Brust ans Polster, Blick geradeaus.', 'Ellbogen nah am Körper nach hinten ziehen, Schulterblätter zusammenschieben.', 'Eine Sekunde halten, langsam nach vorn lassen.'],
      a: ['Die Brust bleibt am Polster.', 'Schultern tief, weg von den Ohren.', 'Mit dem Ellbogen ziehen, nicht mit der Hand.'], f: ['Oberkörper nach hinten werfen.', 'Handgelenke einknicken.'],
      r: 'Das Brustpolster nimmt dem unteren Rücken die Last ab. Rudern ohne Polster lassen wir deshalb weg.', m: 'Oberer Rücken, zwischen den Schulterblättern' },
    lat: { v: 's', br: 1, k: [{ h: [146, 152], t: -8, F: [184, 195], H: [152, 56] }, { t: -14, H: [156, 95] }],
      eq: J => ({ back: box(126, 165, 46, 9, C.pad) + box(144, 174, 8, 24, C.eqD) + mach(236, 2) + ln([160, 4], [236, 4], 7, C.eqD) + ln([160, 6], J.w, 2.5, C.eqD), leg: re(174, 141, 22, 11, C.pad, 25) + ln([182, 140], [232, 140], 5, C.eqD), front: ln(add(J.w, [-7, 3]), add(J.w, [7, -3]), 6, C.pad) }),
      s: ['Oberschenkelpolster festziehen, Stange etwas breiter als die Schultern greifen.', 'Leicht nach hinten lehnen, Brust hoch.', 'Zuerst die Schultern nach unten ziehen, dann die Stange zum oberen Brustbein.', 'Langsam nach oben lassen, bis die Arme fast gestreckt sind.'],
      a: ['Ellbogen zeigen nach unten.', 'Oberkörper bleibt ruhig in dieser Neigung.', 'Vor der Brust ziehen, nie in den Nacken.'], f: ['Mit Schwung nach hinten fallen.', 'Schultern bis zu den Ohren hochziehen.'],
      r: 'Sitz fest unter dem Polster und spann den Bauch an. Mehr als eine leichte Rücklage braucht es nicht.', m: 'Seitlicher Rücken, unter den Achseln' },
    klimm: { v: 's', br: 1, floor: 1, k: [{ h: [156, 122], t: 0, H: [160, 25], F: [124, 166], fa: 70 }, { h: [150, 88], t: -6, H: [160, 25], F: [118, 132], fa: 70 }],
      eq: J => ({ back: mach(236, 2) + ln([140, 24], [232, 24], 7, C.eqD), mid0: re(J.k[0] - 8, J.k[1] + 12, 52, 9, C.pad) + ln([J.k[0] + 16, J.k[1] + 14], [232, J.k[1] + 14], 6, C.eqD), front: ci([160, 24], 5, C.pad) }),
      s: ['Unterstützung hoch einstellen, auf das Polster knien, Griffe schulterbreit fassen.', 'Aus den gestreckten Armen zuerst die Schultern nach unten ziehen.', 'Brust in Richtung Griffe ziehen, bis das Kinn über den Händen ist.', 'In 3 Sekunden wieder ablassen.'],
      a: ['Körper bleibt ruhig, kein Pendeln.', 'Ellbogen ziehen nach unten zur Hüfte.', 'Mehr Gegengewicht heißt leichter.'], f: ['Kinn nach vorn strecken, um höher zu kommen.', 'Unten in die Schultern fallen lassen.'],
      r: 'Langsam vom Polster absteigen, nicht abspringen. Vorher prüfen, für welches Körpergewicht die Maschine zugelassen ist.', m: 'Seitlicher Rücken, Bizeps' },
    beinp: { v: 's', br: 1, k: [{ h: [98, 162], t: -48, F: [142, 141], fa: -82, H: [98, 172] }, { F: [164, 133] }],
      eq: J => ({ back: re(70, 146, 11, 78, C.pad, -48) + re(104, 179, 44, 9, C.pad, -6) + box(98, 184, 8, 14, C.eqD) + ln([60, 196], [290, 196], 7, C.eqD) + ln(add(J.a, [12, 26]), [J.a[0] + 40, 194], 6, C.eqD), mid0: re(J.a[0] + 8, J.a[1] - 6, 8, 66, C.eqD, 6) }),
      s: ['Rücken und Po fest ans Polster, Füße hüftbreit auf die Mitte der Platte.', 'Beine fast strecken, Sicherung lösen.', 'Langsam beugen, nur bis Becken und unterer Rücken noch voll aufliegen.', 'Über die ganze Fußsohle zurückdrücken.'],
      a: ['Knie zeigen in Richtung der Fußspitzen.', 'Oben nicht hart durchstrecken.', 'Die Hände bleiben an den Griffen.'], f: ['Zu tief: Das Becken rollt ein und der Rücken wird rund.', 'Fersen lösen sich von der Platte.'],
      r: 'Das ist hier die wichtigste Grenze: Rollt das Becken ein, bekommt L4/L5 viel Druck. Lieber einen halben Weg sauber als einen ganzen mit rundem Rücken.', m: 'Vordere Oberschenkel, Po' },
    beinb: { v: 's', br: 1, k: [{ h: [146, 140], t: 90, n: -14, FA: [177, 180], H: [214, 168] }, { FA: [177, 268] }],
      eq: J => ({ back: box(96, 153, 122, 10, C.pad) + box(116, 163, 8, 34, C.eqD) + box(194, 163, 8, 34, C.eqD) + ln([100, 196], [214, 196], 7, C.eqD) + ln([108, 144], J.a, 5, C.eq), front: ci(pol(J.a, Math.atan2(J.a[1] - J.k[1], J.a[0] - J.k[0]) / R + 90, 11), 7, C.pad) + ci([212, 170], 4, C.pad) }),
      s: ['Auf den Bauch legen, die Knie knapp hinter der Polsterkante, Rolle über der Ferse.', 'Hüfte und Bauch ins Polster drücken, Griffe festhalten.', 'Fersen in Richtung Po ziehen.', 'In 3 Sekunden wieder strecken.'],
      a: ['Hüfte bleibt liegen.', 'Bewegung nur aus dem Knie.', 'Füße locker anziehen.'], f: ['Po hebt ab: Dann zieht der untere Rücken mit.', 'Gewicht fallen lassen.'],
      r: 'Drück das Schambein leicht ins Polster, damit kein Hohlkreuz entsteht. Gibt es ein Gerät zum Sitzen, ist das noch entspannter.', m: 'Rückseite der Oberschenkel' },
    goblet: { v: 's', br: -1, bl: 1, k: [{ h: [150, 121], t: 2, F: [152, 195], H: [168, 98] }, { h: [125, 149], t: 30, H: [164, 124] }],
      eq: J => ({ back: box(88, 161, 44, 39, C.wood), front: re(J.w[0] + 3, J.w[1] + 4, 14, 30, C.pad, 0, 4) }),
      s: ['Kurzhantel senkrecht vor die Brust, Füße schulterbreit, Zehen leicht nach außen.', 'Po nach hinten schieben, als würdest du dich hinsetzen.', 'Die Box kurz berühren, nicht absacken.', 'Über den ganzen Fuß wieder aufstehen.'],
      a: ['Rücken bleibt lang, Brust offen.', 'Knie folgen den Fußspitzen.', 'Die Hantel bleibt nah am Körper.'], f: ['Knie fallen nach innen.', 'Auf die Box plumpsen.'],
      r: 'Die Box bestimmt die Tiefe. Wird dein Rücken unten rund, leg eine Matte oder Scheibe auf die Box und sitz höher.', m: 'Oberschenkel, Po, Bauch' },
    step: { v: 's', br: 1, k: [{ h: [156, 123], t: 9, F: [186, 171], E: [146, 195], H: [168, 126] }, { h: [174, 110], t: 6, F: [186, 171], E: [158, 160], ea: 15, H: [182, 114] }, { h: [186, 98], t: 0, F: [186, 171], E: [182, 171], ea: 0, H: [189, 101] }], seq: [[1, .8, 0], [2, .8, .5], [1, .8, 0], [0, .9, .5]], ends: [0, 2],
      eq: J => ({ back: box(166, 176, 66, 24, C.wood) }),
      s: ['Den ganzen Fuß auf die Kiste stellen.', 'Oberkörper leicht vor, Druck auf die Ferse oben.', 'Mit dem oberen Bein hochdrücken und oben gerade stehen.', 'Langsam mit demselben Fuß wieder hinunter. Erst eine Seite fertig machen, dann wechseln.'],
      a: ['Knie zeigt über die Fußspitze, nicht nach innen.', 'Vom unteren Bein möglichst nicht abstoßen.', 'Leise aufsetzen.'], f: ['Rückwärts hinunterfallen lassen.', 'Nur mit dem Vorfuß auf der Kiste stehen.'],
      r: 'Nie von der Kiste springen. Kontrolliertes Absteigen schützt Bandscheibe und Knie und ist genau das, was du an den XLETIX-Wänden brauchst.', m: 'Oberschenkel, Po' },
    ausfall: { v: 's', br: -1, k: [{ h: [164, 121], t: 0, F: [164, 195], E: [161, 195], ea: 0, H: [167, 125] }, { h: [155, 135], t: 3, E: [122, 180], ea: 35, H: [159, 138] }, { h: [146, 154], t: 6, E: [98, 190], ea: 62, H: [152, 157] }], seq: [[1, .8, 0], [2, .8, .4], [1, .8, 0], [0, .8, .4]], ends: [0, 2],
      eq: J => ({ front: '' }),
      s: ['Aufrecht stehen, Füße hüftbreit.', 'Einen großen Schritt nach hinten auf den Fußballen.', 'Hinteres Knie in Richtung Boden senken, vorderes Schienbein bleibt fast senkrecht.', 'Über die vordere Ferse zurück in den Stand.'],
      a: ['Oberkörper lang, Blick nach vorn.', 'Füße bleiben hüftbreit, nicht auf einer Linie.', 'Anfangs an einer Stange festhalten.'], f: ['Vorderes Knie knickt nach innen.', 'Das hintere Knie schlägt auf den Boden.'],
      r: 'Rückwärts ist rücken- und kniefreundlicher als vorwärts, weil du weniger abbremsen musst.', m: 'Oberschenkel, Po' },
    hinge: { v: 's', br: -1, bl: 1, k: [{ h: [150, 121], t: 0, F: [150, 195], H: [158, 125] }, { h: [127, 126], t: 66, n: -8, H: [166, 158] }],
      eq: J => ({ front: db(add(J.w, [0, 3])) }),
      s: ['Aufrecht stehen, Hanteln vor den Oberschenkeln, Knie leicht gebeugt.', 'Po weit nach hinten schieben, als wolltest du eine Tür zudrücken.', 'Hanteln dicht an den Beinen bis knapp unter das Knie führen.', 'Po anspannen und die Hüfte wieder nach vorn bringen.'],
      a: ['Rücken bleibt gerade wie ein Brett, siehe gepunktete Linie.', 'Knie bleiben fast gleich gebeugt.', 'Blick zwei Meter vor dir auf den Boden.'], f: ['Rücken rund machen, um tiefer zu kommen.', 'Daraus eine Kniebeuge machen.'],
      r: 'Diese Bewegung ist dein Rückenschutz im Alltag. Übe sie erst mit einem Besenstiel: Er berührt Hinterkopf, oberen Rücken und Steißbein.', m: 'Rückseite der Oberschenkel, Po' },
    khhoch: { th: 0, v: 's', br: 1, bl: 1, k: [{ h: [126, 133], t: 50, n: -8, F: [152, 195], H: [160, 155] }, { h: [150, 121], t: 0, n: 0, H: [159, 126] }], eq: deadl(175),
      s: ['Stange auf Kniehöhe ablegen, dicht herantreten, Füße hüftbreit.', 'Po nach hinten, Rücken lang, Stange knapp neben den Beinen greifen.', 'Luft holen, Bauch fest machen, als käme gleich ein Stoß.', 'Den Boden mit den Beinen wegdrücken und dabei ausatmen, bis du gerade stehst.', 'Po zurück, Stange kontrolliert ablegen, neu aufbauen.'],
      a: ['Die Stange bleibt dicht am Bein.', 'Hüfte und Schultern steigen gleichzeitig.', 'Oben gerade stehen, nicht nach hinten lehnen.'], f: ['Rücken rundet sich: Satz beenden.', 'An der Stange reißen.', 'Oben ins Hohlkreuz drücken.'],
      r: 'Die Bauchspannung ist dein Gürtel, die Kilozahl im Plan eine Obergrenze. Zieht es im Rücken oder ins Bein, sofort aufhören.', m: 'Po, Rückseite der Beine, Rücken stabilisiert' },
    khmitte: { th: 0, v: 's', br: 1, bl: 1, k: [{ h: [121, 141], t: 58, n: -10, F: [152, 195], H: [160, 168] }, { h: [150, 121], t: 0, n: 0, H: [159, 126] }], eq: deadl(188),
      s: ['Stange auf flache Blöcke oder Scheiben legen, Mitte Schienbein.', 'Dicht heran, Po nach hinten, Knie etwas mehr beugen als vorher.', 'Rücken lang, Bauch fest, Arme gestreckt.', 'Mit den Beinen wegdrücken, ausatmen, gerade stehen.', 'Kontrolliert ablegen und neu aufbauen.'],
      a: ['Vor jedem Satz ein leichter Probesatz.', 'Schultern leicht vor der Stange.', 'Die Stange gleitet am Bein hoch.'], f: ['Po steigt zuerst, der Rücken muss den Rest heben.', 'Rücken rundet sich beim Ablegen.'],
      r: 'Wird der Rücken in dieser Tiefe rund, geh zurück auf Kniehöhe. Das ist kein Rückschritt.', m: 'Po, Rückseite der Beine, Rücken stabilisiert' },
    kh: { th: 0, v: 's', br: 1, bl: 1, k: [{ h: [117, 148], t: 62, n: -12, F: [152, 195], H: [159, 179] }, { h: [150, 121], t: 0, n: 0, H: [159, 126] }], eq: deadl(200),
      s: ['Die Stange steht über der Mitte deines Fußes, Füße hüftbreit.', 'Po nach hinten, Knie beugen, bis das Schienbein die Stange fast berührt.', 'Rücken lang, Bauch fest, Arme gestreckt wie Seile.', 'Boden wegdrücken und ausatmen. Hüfte und Schultern steigen zusammen.', 'Po zurück, Stange am Bein entlang ablegen, neu aufbauen.'],
      a: ['Schultern leicht vor der Stange, nicht dahinter.', 'Zwei Wiederholungen vor dem Limit aufhören.', 'Trapezstange nutzen, wenn vorhanden.'], f: ['Mit rundem Rücken anheben.', 'Wiederholungen vom Boden abprallen lassen.'],
      r: 'Nur, wenn halbhoch sauber und schmerzfrei läuft. Sonst bleibst du halbhoch, das reicht für XLETIX völlig aus.', m: 'Po, Beine, gesamter Rücken' },
    hip: { v: 's', br: 1, k: [{ h: [130, 187], t: -90, n: 0, F: [176, 195], H: [128, 194] }, { h: [124, 165], t: -118.6, n: 28 }],
      eq: () => ({ back: mat(40, 160) }),
      s: ['Auf den Rücken legen, Füße hüftbreit, Fersen nah am Po.', 'Unteren Rücken sanft in die Matte drücken.', 'Po anspannen und die Hüfte heben, bis Schulter, Hüfte und Knie eine Linie bilden.', 'Zwei Sekunden halten, langsam absenken.'],
      a: ['Druck über die Fersen.', 'Knie bleiben hüftbreit.', 'Rippen unten lassen.'], f: ['Zu hoch drücken, bis ein Hohlkreuz entsteht.', 'Mit dem unteren Rücken statt mit dem Po heben.'],
      r: 'Ein kräftiger Po entlastet L4/L5. Spürst du es im unteren Rücken, stell die Füße näher heran und heb weniger hoch.', m: 'Po, Rückseite der Oberschenkel' },
    ruecken: { v: 's', br: 1, bl: 1, k: [{ h: [134, 128], t: 104, n: -6, FA: [135, 135], fa: 45, HL: [34, 15] }, { t: 47, n: 0 }],
      eq: () => ({ back: ln([72, 197], [220, 197], 7, C.eqD) + ln([150, 150], [150, 194], 7, C.eqD) + ln([62, 176], [92, 197], 7, C.eqD), mid0: re(141, 147, 13, 34, C.pad, 45), leg: ci([88, 168], 6, C.pad) }),
      s: ['Polster so einstellen, dass die Hüfte frei beugen kann.', 'Arme vor der Brust kreuzen, Bauch anspannen.', 'Oberkörper mit geradem Rücken nach unten neigen.', 'Mit Po und Rücken hochkommen, bis Beine und Rücken eine Linie bilden. Dort stoppen.'],
      a: ['Bewegung kommt aus der Hüfte.', 'Tempo ruhig: 2 Sekunden hoch, 3 Sekunden runter.', 'Nacken verlängert den Rücken.'], f: ['Über die gerade Linie hinaus ins Hohlkreuz.', 'Mit Schwung arbeiten.'],
      r: 'Deine wichtigste Rückenübung. Anfangs nur den halben Weg nach unten und ohne Zusatzgewicht.', m: 'Unterer Rücken, Po' },
    bird: { v: 's', br: 0, bl: 1, k: [{ h: [126, 156], t: 79, n: 4, HA: [89, 90], la: [25, 24.5], G: [172, 197], FA: [90, 180], EA: [90, 180], ea: 90 }, { HA: [-4, -6], la: [27, 26], EA: [184, 182], ea: 90 }],
      eq: () => ({ back: mat(70, 180) }), seq: [[1, 1.3, 2], [0, 1.3, .6]],
      s: ['In den Vierfüßlerstand: Hände unter den Schultern, Knie unter der Hüfte.', 'Bauch leicht anspannen, Rücken lang.', 'Einen Arm nach vorn und das Gegenbein nach hinten strecken.', 'Fünf Sekunden halten, zurück, Seite wechseln.'],
      a: ['Stell dir ein volles Glas auf dem Rücken vor.', 'Bein nur bis Hüfthöhe heben.', 'Blick zum Boden.'], f: ['Becken kippt zur Seite.', 'Bein zu hoch, dadurch Hohlkreuz.'],
      r: 'Sehr gut für L4/L5: viel Stabilität bei wenig Druck auf die Bandscheibe.', m: 'Tiefe Rückenmuskeln, Po, Bauch' },
    dead: { v: 's', br: 1, k: [{ h: [160, 187], t: -90, HA: [-90, -90], GA: [-90, -90], FA: [-90, 0], EA: [-90, 0] }, { HA: [-172, -172], EA: [-12, -6] }],
      eq: () => ({ back: mat(60, 210) }), seq: [[1, 1.6, .4], [0, 1.4, .5]],
      s: ['Auf den Rücken legen, Arme zur Decke, Hüfte und Knie im rechten Winkel.', 'Unteren Rücken in die Matte drücken.', 'Einen Arm und das Gegenbein langsam absenken, dabei ausatmen.', 'Zurück zur Mitte, Seite wechseln.'],
      a: ['Der untere Rücken bleibt durchgehend am Boden.', 'Langsam, etwa 3 Sekunden pro Weg.', 'Nur so tief, wie du es halten kannst.'], f: ['Rücken hebt ab: Bein höher lassen.', 'Luft anhalten.'],
      r: 'Ersetzt Sit-ups. Der Bauch arbeitet, ohne dass sich die Bandscheibe beugt.', m: 'Tiefer Bauch' },
    plank: { v: 's', br: 0, bl: 1, lab: ['Leicht', 'Ziel'], k: [{ h: [142.3, 180.2], t: 72, HA: [90, 4], FA: [162, 184], fa: 100 }, { h: [140.8, 174.6], t: 79.2, FA: [169.2, 169.2], fa: 72 }],
      eq: () => ({ back: mat(50, 190) }), seq: [[1, 1, 3], [0, 1, 2]],
      s: ['Ellbogen unter die Schultern, Unterarme parallel.', 'Leichte Version: Knie am Boden. Ziel: auf den Fußballen.', 'Po und Bauch anspannen, eine gerade Linie bilden.', 'Position halten und ruhig weiteratmen.'],
      a: ['Von Kopf bis Ferse eine Linie.', 'Schultern weg von den Ohren.', 'Lieber kurz und fest als lang und wackelig.'], f: ['Hüfte hängt durch.', 'Po steht hoch.', 'Luft anhalten.'],
      r: 'Hängt die Hüfte durch, zieht es im unteren Rücken. Dann zurück auf die Knie.', m: 'Bauch, Schultern, Po' },
    seit: { v: 'f', br: 0, lab: ['Leicht', 'Ziel'], dl: 1, foot: 60, k: [{ c: [158, 171], r: 60, RA: [90, 25], lr: [27, 12], LA: [172, 128], ll: [22, 22], FA: [152, 185], EA: [152, 185], lf: [38, 12], le: [38, 12] }, { c: [150, 163], r: 70, RA: [90, 25], lr: [27, 12], LA: [182, 138], FA: [160, 160], EA: [160, 160], lf: [38, 37], le: [38, 37] }],
      eq: () => ({ back: mat(60, 180) }), seq: [[1, 1, 3], [0, 1, 2]],
      s: ['Auf die Seite legen, Ellbogen direkt unter die Schulter.', 'Leichte Version: Knie gebeugt am Boden. Ziel: auf den Füßen.', 'Hüfte heben, bis der Körper gerade ist.', 'Halten, ruhig atmen, dann Seite wechseln.'],
      a: ['Hüfte bleibt oben und zeigt nach vorn.', 'Untere Schulter aktiv vom Boden wegdrücken.', 'Kopf in Verlängerung der Wirbelsäule.'], f: ['Hüfte sinkt ab.', 'Oberkörper dreht zum Boden.'],
      r: 'Stärkt die seitliche Rumpfmuskulatur, die deine Lendenwirbel beim Tragen und Klettern hält.', m: 'Seitlicher Bauch, Hüfte' },
    pallof: { v: 't', br: 1, k: [{ c: [185, 135], R: [187, 113], L: [183, 113] }, { R: [187, 86], L: [183, 86] }], seq: [[1, 1.1, 1.5], [0, 1.2, .5]],
      eq: J => ({ back: box(6, 84, 14, 40, C.eqD) + ln([18, 104], J.l, 2.5, C.eqD), front: re((J.l[0] + J.r[0]) / 2, J.l[1], 16, 7, C.pad, 0, 3) }),
      s: ['Kabel auf Brusthöhe, seitlich zum Gerät stellen, Füße schulterbreit.', 'Griff mit beiden Händen vor die Brust, einen Schritt vom Gerät weg.', 'Arme gerade nach vorn strecken und zwei Sekunden halten.', 'Zurück zur Brust. Nach dem Satz die Seite wechseln.'],
      a: ['Das Kabel will dich drehen, du bleibst gerade.', 'Knie leicht gebeugt, Po fest.', 'Hüfte und Schultern zeigen nach vorn.'], f: ['Oberkörper dreht zum Gerät.', 'Zu schweres Gewicht.'],
      r: 'Trainiert den Rumpf gegen Verdrehen. Genau das schützt L4/L5, wenn dich ein Hindernis seitlich zieht.', m: 'Seitlicher und tiefer Bauch' },
    farmer: { v: 's', br: 0, gait: { carry: 'db', t: 0 }, cyc: 1.5, eq: (J, p) => ({ ...ground(p), mid0: db(add(J.w2, [0, 4])), front: db(add(J.w, [0, 4])) }),
      s: ['Hanteln neben die Füße stellen und mit geradem Rücken aufheben, wie beim Kreuzheben.', 'Aufrecht stehen, Schultern nach hinten unten.', 'Mit kleinen, schnellen Schritten gehen.', 'Hanteln kontrolliert mit geradem Rücken abstellen.'],
      a: ['Groß machen, Blick nach vorn.', 'Bauch fest, ruhig atmen.', 'Der Griff darf brennen.'], f: ['Schultern hängen nach vorn.', 'Zur Seite kippen.', 'Hanteln mit rundem Rücken abstellen.'],
      r: 'Aufheben und Absetzen sind der kritische Teil. Stell die Hanteln auf eine Bank, wenn der Boden zu tief ist.', m: 'Unterarme, Schultern, Rumpf' },
    hangs: { v: 's', br: 0, lab: ['Start', 'Hängen'], k: [{ h: [166, 99], t: 0, H: [160, 16], F: [188, 160] }, { h: [160, 114], t: 0 }], seq: [[1, 1.2, 2.5], [0, 1.2, .8]],
      eq: J => ({ back: pull(J) + box(168, 165, 60, 35, C.wood), front: ci([160, 14], 5, C.pad) }),
      s: ['Kiste unter die Stange stellen, Stange schulterbreit greifen.', 'Knie langsam beugen, bis die Arme gestreckt sind und Gewicht in den Händen liegt.', 'Die Füße tragen so viel mit, wie du brauchst.', 'Zeit halten, dann über die Beine wieder aufstehen.'],
      a: ['Daumen um die Stange.', 'Schultern leicht nach unten ziehen.', 'Weiteratmen.'], f: ['Plötzlich das ganze Gewicht in die Hände fallen lassen.', 'Von der Kiste springen.'],
      r: 'Sanftes Aushängen empfinden viele als Entlastung für den Rücken. Danach erst auf die Füße stellen, dann loslassen.', m: 'Unterarme, Schultern' },
    hang: { v: 's', br: 0, lab: ['Locker', 'Aktiv'], k: [{ h: [160, 113.5], t: 0, to: 52, hd: 19, H: [160, 9], F: [150, 183], fa: 35 }, { h: [160, 105.5], to: 44, hd: 27, F: [150, 175] }], seq: [[1, .9, 2.5], [0, .9, .8]],
      eq: J => ({ back: pull(J, 8), front: ci([160, 8], 5, C.pad) }),
      s: ['Über eine Kiste an die Stange, nicht hochspringen.', 'Arme gestreckt, Füße lösen.', 'Schultern aktiv nach unten ziehen, der Kopf steigt dabei ein Stück.', 'Zeit halten, dann die Füße auf die Kiste stellen und loslassen.'],
      a: ['Daumen um die Stange.', 'Bauch leicht anspannen, Beine ruhig.', 'Lieber früher abstellen als abrutschen.'], f: ['Schultern bis an die Ohren.', 'Abspringen.'],
      r: 'Der Sprung nach unten belastet die Bandscheibe, nicht das Hängen. Also immer absteigen.', m: 'Unterarme, Schultern, seitlicher Rücken' },
    burp1: { v: 's', br: 0, bl: 0, k: [{ h: [150, 121], t: 0, n: 0, H: [156, 125], F: [150, 195], E: [150, 195], fa: 0, ea: 0 }, { h: [140, 141], t: 60, n: -10, H: [199, 161] }, { h: [142, 141], t: 58, E: [97, 189], ea: 45 }, { h: [154.6, 141.5], t: 50.4, n: 0, F: [97, 189], fa: 45, E: [97, 189], ea: 45 }], seq: [[1, .9, .2], [2, .7, .1], [3, .7, .7], [2, .7, .1], [1, .7, .2], [0, .9, .6]], ends: [0, 3],
      eq: J => ({ back: box(186, 166, 74, 9, C.pad) + box(196, 175, 7, 25, C.eqD) + box(244, 175, 7, 25, C.eqD) }),
      s: ['Vor eine stabile Bank stellen.', 'Hüfte beugen, Hände auf die Bank setzen.', 'Einen Fuß zurück, dann den anderen, bis der Körper gerade ist.', 'Einen Fuß vor, dann den anderen.', 'Aufrichten und gerade stehen.'],
      a: ['Rücken bleibt auf dem ganzen Weg lang.', 'Schritte statt Sprünge.', 'Gleichmäßig atmen.'], f: ['Hüfte hängt in der Stützposition durch.', 'Rücken beim Hinuntergehen rund.'],
      r: 'Je höher die Bank, desto leichter für den Rücken. Fang ruhig mit Tischhöhe an.', m: 'Ganzer Körper, Puls steigt' },
    burp2: { th: 3, v: 's', br: 0, k: [{ h: [146, 121], t: 0, n: 0, H: [152, 125], F: [146, 195], E: [146, 195], fa: 0, ea: 0 }, { h: [128, 160], t: 72, n: -15, H: [180, 196] }, { h: [130, 159], t: 72, E: [84, 188], ea: 55 }, { h: [140.7, 164], t: 70.7, n: 0, F: [70, 188], fa: 65, E: [70, 188], ea: 65, H: [183, 196] }, { h: [137, 186], t: 87, n: -10, F: [63, 190], fa: 75, E: [63, 190], ea: 75, H: [183, 196] }], seq: [[1, .9, .1], [2, .6, .1], [3, .6, .2], [4, .8, .4], [3, .9, .2], [2, .6, .1], [1, .6, .1], [0, .9, .6]], ends: [0, 4],
      eq: () => ({}),
      s: ['Knie und Hüfte beugen, Hände vor die Füße auf den Boden.', 'Füße einzeln nach hinten in die Stützposition.', 'Körper kontrolliert ablegen.', 'Hochdrücken, bei Bedarf über die Knie.', 'Füße einzeln nach vorn, aufstehen.'],
      a: ['Tempo so wählen, dass du durchkommst.', 'Beim Hochdrücken ausatmen.', 'In die Hocke gehen statt den Rücken zu krümmen.'], f: ['Auf den Boden fallen lassen.', 'Beim Hochdrücken im Rücken durchhängen.'],
      r: 'Ohne Sprung und ohne Eile ist die Übung rückenverträglich. Das ist auch deine Technik, falls du bei XLETIX ein Hindernis auslässt.', m: 'Ganzer Körper, Ausdauer' },
    baer: { v: 's', br: 0, bl: 1, k: [{ h: [126, 154], t: 79, n: 0, H: [162, 196], G: [182, 196], F: [104, 187], E: [88, 187], fa: 45, ea: 50 }, { H: [174, 188], G: [173, 196], F: [96, 187], E: [98, 180] }, { H: [182, 196], G: [162, 196], F: [88, 187], E: [104, 187], fa: 50, ea: 45 }, { H: [173, 196], G: [174, 188], F: [98, 180], E: [96, 187] }], seq: [[1, .4, 0], [2, .4, .1], [3, .4, 0], [0, .4, .1]], ends: [0, 2],
      eq: () => ({}),
      s: ['Vierfüßlerstand, Zehen aufstellen.', 'Knie eine Handbreit vom Boden heben.', 'Gegengleich krabbeln: rechte Hand mit linkem Fuß.', 'Kleine Schritte, Knie bleiben tief.'],
      a: ['Rücken flach wie ein Tisch.', 'Po auf Schulterhöhe.', 'Nach 5 Metern wenden, wenn wenig Platz ist.'], f: ['Po geht nach oben.', 'Becken schaukelt von Seite zu Seite.'],
      r: 'Stell dir wieder das Glas auf dem Rücken vor. Schaukelt es, werden die Schritte kleiner.', m: 'Schultern, Bauch, Oberschenkel' },
    medball: { v: 's', br: 0, gait: { carry: 'ball', t: -2 }, cyc: 1.5, eq: (J, p) => ({ ...ground(p), mid: ci(add(J.w, [6, 2]), 15, '#74868f') + ci(add(J.w, [1, -4]), 5, '#fff', 'opacity=".2"') + `<path d="M${r1(J.w[0] - 8)},${r1(J.w[1] - 2)}q14,8 28,0" stroke="#f3c86f" stroke-width="3" fill="none"/>` }),
      s: ['Ball mit geradem Rücken aus der Hocke aufnehmen.', 'Dicht vor die Brust halten, Ellbogen am Körper.', 'Aufrecht gehen, ruhig atmen.', 'Zum Ablegen wieder in die Hocke.'],
      a: ['Ball nah am Körper.', 'Rippen unten, Bauch fest.', 'Kurze Schritte.'], f: ['Nach hinten lehnen.', 'Ball mit rundem Rücken aufheben.'],
      r: 'Lehnst du dich nach hinten, ist der Ball zu schwer. Je näher er am Körper ist, desto weniger Last trägt der Rücken.', m: 'Rumpf, Arme, oberer Rücken' },

    /* ===== Bänder am Morgen ===== */
    brudern: { n: 'Rudern mit Band', v: 's', br: 1, k: [{ h: [146, 123], t: 0, F: [160, 195], E: [134, 195], H: [194, 98] }, { H: [156, 106] }],
      eq: J => ({ back: box(290, 20, 14, 180, C.wood) + ln([290, 100], J.w, 4, C.band) }),
      s: ['Band auf Bauchhöhe an einer festen Türklinke befestigen, Tür schließen.', 'Schrittstellung, Knie leicht gebeugt, Arme nach vorn.', 'Ellbogen nah am Körper nach hinten ziehen.', 'Eine Sekunde halten, langsam zurück.'],
      a: ['Schulterblätter zusammen, Schultern tief.', 'Oberkörper bleibt aufrecht.', 'Band vorher auf Risse prüfen.'], f: ['Nach hinten lehnen.', 'Band zurückschnellen lassen.'],
      r: 'Ideal am Morgen, weil du aufrecht bleibst und dich nicht nach vorn beugst.', m: 'Oberer Rücken' },
    apart: { n: 'Band auseinanderziehen', v: 't', br: 1, k: [{ c: [160, 135], R: [174, 86], L: [146, 86] }, { R: [230, 122], L: [90, 122] }],
      eq: J => ({ front: ln(J.l, J.r, 4, C.band) }),
      s: ['Aufrecht stehen, Band schulterbreit auf Brusthöhe halten.', 'Arme fast gestreckt.', 'Hände nach außen ziehen, bis das Band die Brust berührt.', 'Langsam zurück.'],
      a: ['Schulterblätter zusammenziehen.', 'Schultern bleiben tief.', 'Zu schwer? Breiter greifen.'], f: ['Ins Hohlkreuz ausweichen.', 'Handgelenke knicken ab.'],
      r: 'Po leicht anspannen, dann bleibt der untere Rücken ruhig.', m: 'Hintere Schulter, zwischen den Schulterblättern' },
    bpallof: { n: 'Band seitlich halten', v: 't', br: 0, k: [{ c: [185, 135], R: [187, 113], L: [183, 113] }, { R: [187, 86], L: [183, 86] }], seq: [[1, 1.1, 3], [0, 1.1, .5]], lab: ['Start', 'Halten'],
      eq: J => ({ back: box(6, 80, 16, 48, C.wood) + ln([20, 104], J.l, 4, C.band) }),
      s: ['Band auf Brusthöhe an der Türklinke befestigen und seitlich dazu stellen.', 'Band mit beiden Händen vor die Brust nehmen, zur Seite treten, bis es spannt.', 'Arme nach vorn strecken und halten.', 'Nach der Zeit die Seite wechseln.'],
      a: ['Hüfte und Schultern zeigen nach vorn.', 'Bauch fest, weiteratmen.', 'Knie leicht gebeugt.'], f: ['Oberkörper dreht sich zur Tür.'],
      r: 'Weckt am Morgen den Rumpf auf, ohne die Bandscheibe zu beugen.', m: 'Seitlicher und tiefer Bauch' },
    katze: { n: 'Katze-Kuh', v: 's', br: 0, lab: ['Katze', 'Kuh'], k: [{ h: [126, 157], t: 80, n: 40, b: 11, H: [172, 197], FA: [90, 180], fa: 90 }, { n: -20, b: -5 }], seq: [[1, 1.8, .4], [0, 1.8, .4]],
      eq: () => ({ back: mat(70, 150) }),
      s: ['Vierfüßlerstand, Hände unter den Schultern.', 'Ausatmen, Rücken sanft nach oben runden, Kopf sinkt.', 'Einatmen, Rücken sanft sinken lassen, Blick nach vorn.', 'Fließend wechseln.'],
      a: ['Kleine, angenehme Bewegung.', 'Tempo folgt dem Atem.', 'Nie in einen Schmerz hinein.'], f: ['Morgens bis zum Anschlag runden.'],
      r: 'Morgens nur etwa die Hälfte des möglichen Weges. Die Bandscheibe ist nach der Nacht praller.', m: 'Lockert die ganze Wirbelsäule' },
    hueft: { n: 'Hüftbeuger dehnen', v: 's', br: 0, lab: ['Start', 'Dehnen'], k: [{ h: [140, 156], t: 0, FA: [90, 180], fa: 90, E: [180, 195], HL: [6, 16] }, { h: [153, 158.5], t: -3, FA: [109, 180] }], seq: [[1, 1.5, 3], [0, 1.3, .5]],
      eq: () => ({ back: mat(80, 120) }),
      s: ['Ein Knie auf die Matte, den anderen Fuß nach vorn stellen.', 'Po der knienden Seite anspannen.', 'Hüfte gerade nach vorn schieben, bis es vorn an der Hüfte zieht.', 'Halten, ruhig atmen, Seite wechseln.'],
      a: ['Oberkörper aufrecht.', 'Po bleibt fest, das verstärkt die Dehnung.', 'Kissen unter das Knie.'], f: ['Ins Hohlkreuz fallen, statt die Hüfte zu bewegen.'],
      r: 'Verkürzte Hüftbeuger vom Sitzen ziehen die Lendenwirbel nach vorn. Diese Dehnung ist für dich besonders wichtig.', m: 'Vorderseite der Hüfte' },
    aussen: { n: 'Außenrotation mit Band', v: 't', br: 1, k: [{ c: [160, 130], RA: [-90, -105], LA: [-90, -75], lr: [7, 26], ll: [7, 26] }, { RA: [-60, -28], LA: [-120, -152] }],
      eq: J => ({ front: ln(J.l, J.r, 4, C.band) }),
      s: ['Ellbogen an den Körper, Unterarme zeigen nach vorn, Handflächen nach oben.', 'Band zwischen den Händen leicht spannen.', 'Unterarme nach außen drehen, die Ellbogen bleiben am Körper.', 'Langsam zurück.'],
      a: ['Handgelenke gerade.', 'Kleines Handtuch zwischen Ellbogen und Körper hilft.', 'Leichtes Band.'], f: ['Ellbogen wandern nach außen.', 'Schultern hochziehen.'],
      r: 'Unproblematisch. Aufrecht stehen genügt.', m: 'Tiefe Schultermuskeln' },
    kopf: { n: 'Band über den Kopf führen', v: 's', br: 0, k: [{ h: [150, 121], t: 0, F: [150, 195], HA: [62, 62], GA: [62, 62] }, { HA: [-104, -104], GA: [-104, -104] }], seq: [[1, 1.8, .5], [0, 1.8, .5]],
      eq: J => ({ front: ln(add(J.w, [-9, 5]), add(J.w, [9, -5]), 4, C.band) }),
      s: ['Band sehr weit greifen, Arme gestreckt vor den Oberschenkeln.', 'In einem großen Bogen über vorn nach oben führen.', 'Nur so weit nach hinten, wie die Schulter locker mitmacht.', 'Den gleichen Weg zurück.'],
      a: ['Arme bleiben gestreckt.', 'Enger Griff ist schwerer, weiter Griff leichter.', 'Rippen unten lassen.'], f: ['Mit dem Hohlkreuz mehr Weg holen.', 'Durch einen Schulterschmerz ziehen.'],
      r: 'Po und Bauch anspannen, damit die Bewegung aus der Schulter kommt.', m: 'Schulter, Brust' },
    tuer: { n: 'Brust dehnen am Türrahmen', v: 't', br: 0, lab: ['Start', 'Dehnen'], sr: 1, k: [{ c: [150, 140], R: [213, 138], lr: [26, 18], L: [131, 143], ll: [5, 5] }, { c: [152, 118], L: [133, 121] }], seq: [[1, 1.5, 3], [0, 1.3, .5]],
      eq: () => ({ back: box(203, 112, 120, 20, C.wood) + box(-10, 112, 84, 20, C.wood) }),
      s: ['Unterarm senkrecht an den Türrahmen legen, Ellbogen auf Schulterhöhe.', 'Mit dem Fuß derselben Seite einen kleinen Schritt durch die Tür machen.', 'Brust nach vorn schieben, bis es vorn zieht.', 'Halten, dann Seite wechseln.'],
      a: ['Schulter bleibt tief.', 'Leichter Zug reicht.', 'Ruhig ausatmen.'], f: ['Oberkörper ins Hohlkreuz drücken.', 'Ruckartig nachfedern.'],
      r: 'Schritt nach vorn statt Hohlkreuz, dann bleibt der untere Rücken entspannt.', m: 'Brust, vordere Schulter' },
    seitschritt: { n: 'Seitliche Schritte mit Band', v: 'f', br: 0, k: [{ c: [130, 133], RA: [70, 200], LA: [110, -20], lr: [27, 20], ll: [27, 20], F: [146, 194], E: [114, 194], lf: [32, 31], le: [32, 31] }, { c: [142, 136], F: [182, 194], lf: [34, 33.5], le: [32, 31.5] }, { c: [166, 133], F: [182, 194], E: [150, 194], lf: [32, 31], le: [32, 31] }], seq: [[1, .6, .1], [2, .6, .3], [1, .6, .1], [0, .6, .3]], ends: [0, 1], lab: ['Start', 'Schritt'],
      eq: J => ({ front: ln(add(J.kl, [-3, -3]), add(J.kr, [3, -3]), 5, C.band) }),
      s: ['Band knapp über die Knie legen, Füße hüftbreit.', 'Knie und Hüfte leicht beugen.', 'Einen Schritt zur Seite, dann den anderen Fuß kontrolliert nachsetzen.', 'Das Band bleibt immer gespannt. Alle Schritte, dann zurück.'],
      a: ['Fußspitzen zeigen nach vorn.', 'Knie nach außen drücken.', 'Oberkörper ruhig.'], f: ['Knie fallen nach innen.', 'Beine schließen, bis das Band durchhängt.'],
      r: 'Kräftige seitliche Hüftmuskeln halten dein Becken beim Laufen gerade und entlasten L4/L5.', m: 'Seitlicher Po' },
    bhip: { n: 'Beckenheben mit Band', like: 'hip', eq: J => ({ back: mat(40, 160), leg: ln(add(J.k, [-5, 2]), add(J.k, [6, 8]), 6, C.band) }), a: ['Band knapp über den Knien, Knie leicht nach außen drücken.', 'Druck über die Fersen.', 'Rippen unten lassen.'] },
    beinr: { n: 'Beinrückseite im Liegen dehnen', v: 's', br: 0, lab: ['Start', 'Dehnen'], k: [{ h: [140, 187], t: -90, FA: [-46, -40], E: [213, 192], ea: -80, H: [128, 158], G: [128, 158] }, { FA: [-80, -76], H: [122, 146], G: [122, 146] }], seq: [[1, 1.8, 3], [0, 1.4, .5]],
      eq: J => ({ back: mat(40, 200), mid: ln(J.w, pol(J.a, Math.atan2(J.a[1] - J.k[1], J.a[0] - J.k[0]) / R, 7), 4, C.band) }),
      s: ['Auf den Rücken legen, Band um den Mittelfuß.', 'Das andere Bein liegt lang oder ist angestellt.', 'Bein gestreckt nach oben führen, bis es hinten leicht zieht.', 'Halten, ruhig atmen, Seite wechseln.'],
      a: ['Po und unterer Rücken bleiben liegen.', 'Knie darf minimal gebeugt sein.', 'Zug in der Mitte des Oberschenkels, nicht in der Kniekehle.'], f: ['Mit Kraft am Bein reißen.'],
      r: 'Im Liegen bleibt der Rücken gerade, anders als beim Vorbeugen im Stehen. Kribbelt der Fuß oder zieht es wie Strom ins Bein, sofort nachlassen.', m: 'Rückseite des Oberschenkels' },
    wadenh: { n: 'Wadenheben', v: 's', br: 1, k: [{ h: [150, 121], t: 0, F: [150, 195], fa: 0, H: [192, 96] }, { h: [153, 111], F: [154, 184.5], fa: 42, H: [194, 90] }],
      eq: () => ({ back: box(198, 10, 14, 190, C.wood) }),
      s: ['Aufrecht an eine Wand stellen, Fingerspitzen zum Halten.', 'Auf die Fußballen drücken, so hoch es geht.', 'Eine Sekunde oben bleiben.', 'In 3 Sekunden absenken.'],
      a: ['Druck über den großen Zeh.', 'Knie fast gestreckt.', 'Langsam absenken, das stärkt die Achillessehne.'], f: ['Wippen.', 'Füße kippen nach außen.'],
      r: 'Unbedenklich. Einfach groß bleiben.', m: 'Waden' },
    wadend: { n: 'Waden dehnen an der Wand', v: 's', br: 0, lab: ['Start', 'Dehnen'], k: [{ h: [142, 124], t: 12, F: [122, 195], E: [164, 195], H: [199, 90] }, { h: [151, 127], t: 20, F: [122, 195], E: [164, 195] }], seq: [[1, 1.4, 3], [0, 1.2, .5]],
      eq: () => ({ back: box(204, 10, 14, 190, C.wood) }),
      s: ['Hände an die Wand, ein Bein nach hinten stellen.', 'Die hintere Ferse bleibt am Boden, das Knie gestreckt.', 'Hüfte nach vorn schieben, bis die Wade zieht.', 'Halten, Seite wechseln.'],
      a: ['Hintere Fußspitze zeigt gerade nach vorn.', 'Körper bildet eine Linie.', 'Ruhig atmen.'], f: ['Ferse hebt ab.', 'Po bleibt hinten.'],
      r: 'Lockere Waden machen das Traben weicher und nehmen Stöße vom Rücken.', m: 'Wade' },
    po: { n: 'Po dehnen im Liegen', v: 's', br: 0, lab: ['Start', 'Dehnen'], k: [{ h: [150, 187], t: -90, EA: [-62, 30], FA: [-75, -31], lf: [28, 12], fa: -40, H: [143, 172], G: [143, 172] }, { EA: [-102, 2], FA: [-112, -77], fa: -70, H: [140, 157], G: [140, 157] }], seq: [[1, 1.5, 3], [0, 1.3, .5]],
      eq: () => ({ back: mat(40, 200) }),
      s: ['Auf den Rücken legen, beide Knie beugen.', 'Einen Knöchel auf das andere Knie legen.', 'Hinter den unteren Oberschenkel greifen und beide Beine sanft heranziehen.', 'Halten, Seite wechseln.'],
      a: ['Kopf und Schultern bleiben liegen.', 'Das obere Knie zeigt nach außen.', 'Zug im Po, nicht im Knie.'], f: ['Kopf und Schultern verkrampfen.'],
      r: 'Lockert die tiefen Pomuskeln, ohne den Rücken zu beugen. Strahlt es ins Bein aus, lass die Übung weg.', m: 'Po, äußere Hüfte' },
    bws: { n: 'Drehung der Brustwirbelsäule', v: 's', floor: 0, view: 'Von oben, du liegst auf der Seite', br: 1, k: [{ h: [176, 128], t: -90, n: 0, HA: [-90, -90], la: [27, 26], GA: [-90, -90], FA: [-72, 28], EA: [-72, 28] }, { la: [-26, -25], n: 0 }], seq: [[1, 1.9, 1], [0, 1.7, .5]],
      eq: () => ({ back: box(60, 60, 200, 130, '#3a4b54', 8) + box(84, 114, 36, 30, '#c9d4d9', 8) }),
      s: ['Auf die Seite legen, Kopf auf ein Kissen, Knie angewinkelt übereinander.', 'Beide Arme gestreckt nach vorn.', 'Oberen Arm in einem Bogen zur anderen Seite öffnen, Blick folgt der Hand.', 'Ausatmen, kurz bleiben, zurück.'],
      a: ['Knie bleiben zusammen am Boden.', 'Die Drehung kommt aus dem Brustkorb.', 'Der Arm muss den Boden nicht berühren.'], f: ['Knie heben ab, dann dreht die Lendenwirbelsäule mit.'],
      r: 'Mit fest liegenden Knien dreht sich nur der obere Rücken. Das entlastet L4/L5.', m: 'Oberer Rücken, Brust' },

    /* ===== Ausdauer ===== */
    gehen: { n: 'Zügig gehen', v: 's', br: 0, gait: {}, cyc: 1.05, eq: (J, p) => ground(p),
      s: ['Fünf Minuten ruhig starten.', 'Tempo steigern, bis du etwas außer Atem bist, aber noch reden kannst.', 'Arme schwingen locker mit.', 'Die letzten fünf Minuten langsamer werden.'],
      a: ['Aufrecht, Blick 10 bis 15 Meter voraus.', 'Eher kurze, schnelle Schritte.', 'Über die Ferse abrollen.'], f: ['Zu große Schritte.', 'Mit rundem Rücken auf das Handy schauen.'],
      r: 'Gehen ist für Bandscheiben sehr verträglich. Bergab die Schritte verkürzen.', m: 'Waden, Po, Ausdauer' },
    traben: { n: 'Locker traben', v: 's', br: 0, gait: { run: 1 }, cyc: .72, eq: (J, p) => ground(p),
      s: ['Fünf Minuten gehen zum Aufwärmen.', 'Ganz langsam antraben, kaum schneller als zügiges Gehen.', 'In der Gehpause weitergehen, nicht stehen bleiben.', 'Fünf Minuten ausgehen.'],
      a: ['Kleine, schnelle Schritte, leise aufsetzen.', 'Fuß landet unter dem Körper.', 'Du könntest dabei ganze Sätze sprechen.'], f: ['Zu schnell loslaufen.', 'Mit gestrecktem Bein weit vorn aufsetzen.'],
      r: 'Weicher Untergrund wie Parkwege ist besser als Asphalt. Zieht es im Rücken, geh weiter und trabe an diesem Tag nicht mehr.', m: 'Beine, Ausdauer' },
    cross: { n: 'Crosstrainer', v: 's', br: 0, elli: 1, cyc: 1.6,
      eq: J => ({ back: ci([236, 168], 26, C.eqD) + ci([236, 168], 17, C.eq) + ln([90, 197], [262, 197], 7, C.eqD) + ln([214, 196], [206, 70], 7, C.eqD) + ln([200, 72], [214, 64], 9, C.pad) + ln([210, 130], J.w2, 5, C.eq) + ln(add(J.a2, [-14, 7]), [232, 176], 5, C.eqD), mid: ln(add(J.a, [-14, 7]), [232, 176], 6, C.eq) + re(J.a[0] + 2, J.a[1] + 8, 32, 6, C.pad, 0, 3) + ln([210, 130], J.w, 5, C.eq) }),
      s: ['Aufsteigen, während die Pedale stillstehen, und festhalten.', 'Mit leichtem Widerstand beginnen.', 'Gleichmäßig treten, Arme schieben und ziehen mit.', 'Widerstand erhöhen, bis Sprechen noch in ganzen Sätzen geht.'],
      a: ['Aufrecht stehen, nicht auf die Griffe stützen.', 'Ganzer Fuß bleibt auf dem Pedal.', 'Alternative: Fahrrad mit Lehne.'], f: ['Rücken rund und Kopf nach unten.', 'Zu viel Widerstand mit Schwung ausgleichen.'],
      r: 'Gelenkschonend, weil kein Aufprall entsteht. Wird dir schwindelig, langsam ausrollen und absteigen.', m: 'Ganzer Körper, Ausdauer' }
  };
  const MU = {'brust': 'brust trizeps', 'fly': 'brust', 'rudern': 'ruecken bizeps', 'lat': 'lat bizeps', 'klimm': 'lat bizeps', 'beinp': 'quad po', 'beinb': 'hams', 'goblet': 'quad po', 'step': 'quad po', 'ausfall': 'quad po', 'hinge': 'hams po', 'khhoch': 'hams po lende', 'khmitte': 'hams po lende', 'kh': 'hams po lende', 'hip': 'po hams', 'ruecken': 'lende po', 'bird': 'lende po', 'dead': 'bauch', 'plank': 'bauch schulter', 'seit': 'seite', 'pallof': 'bauch', 'farmer': 'unterarm schulter', 'hangs': 'unterarm schulter', 'hang': 'unterarm schulter', 'burp1': 'brust quad', 'burp2': 'brust quad', 'baer': 'schulter bauch', 'medball': 'bauch bizeps', 'brudern': 'ruecken bizeps', 'apart': 'hschulter', 'bpallof': 'bauch', 'katze': 'lende', 'hueft': 'hbeuger', 'aussen': 'hschulter', 'kopf': 'schulter', 'tuer': 'brust', 'seitschritt': 'hueftseite', 'beinr': 'hams', 'wadenh': 'wade', 'wadend': 'wade', 'po': 'po', 'bws': 'ruecken', 'gehen': 'wade po', 'traben': 'quad wade', 'cross': 'quad po'};
  for (const k in MU) M[k].mu = MU[k].split(' ');
  M.bhip = Object.assign({}, M.hip, M.bhip);

  /* ---------- Ablauf ---------- */
  for (const id in M) {
    const m = M[id]; if (!m.k) continue;
    for (let i = 1; i < m.k.length; i++) m.k[i] = { ...m.k[0], ...(m.chain === 0 ? {} : m.k[i - 1]), ...m.k[i] };
    m.seq = m.seq || [[1, 1.3, .5], [0, 1.7, .5]]; m.ends = m.ends || [0, m.k.length - 1];
    m.len = m.seq.reduce((a, x) => a + x[1] + x[2], 0);
  }
  const lerp = (a, b, k) => { const o = {}; for (const q in a) { const x = a[q], y = b[q] ?? x; o[q] = Array.isArray(x) ? x.map((v, i) => v + (y[i] - v) * k) : x + (y - x) * k; } for (const q in b) if (!(q in o)) o[q] = b[q]; return o; };
  // Haltung zur Zeit t (Sekunden); dir: 1 = erster Weg, -1 = Rückweg, 0 = Halten
  function at(id, t) {
    const m = M[id];
    if (m.gait) return { p: gait(t / m.cyc % 1, m.gait), dir: 0 };
    if (m.elli) return { p: elli(t / m.cyc % 1), dir: 0 };
    t %= m.len; let from = m.seq[m.seq.length - 1][0];
    for (const [to, mv, hold] of m.seq) {
      if (t < mv) { const k = t / mv, e = k * k * (3 - 2 * k); return { p: lerp(m.k[from], m.k[to], e), dir: to > from ? 1 : -1 }; }
      t -= mv; if (t < hold) return { p: m.k[to], dir: 0, hold: to }; t -= hold; from = to;
    }
    return { p: m.k[from], dir: 0 };
  }
  const still = (id, end) => { const m = M[id]; return m.gait ? gait(end ? .02 : .52, m.gait) : m.elli ? elli(end ? .1 : .6) : m.k[m.ends[end]]; };
  const draw = (id, p) => { const m = M[id]; return (m.v === 't' ? top : m.v === 'f' ? front : side)(p, m, id); };
  function thumb(id) {
    const m = M[id], d = draw(id, m.th != null ? m.k[m.th] : still(id, 1)), P = Object.values(d.J), x0 = Math.min(...P.map(p => p[0])) - 20, x1 = Math.max(...P.map(p => p[0])) + 20, y0 = Math.min(...P.map(p => p[1])) - 18, y1 = Math.max(...P.map(p => p[1])) + 14, s = Math.max(x1 - x0, y1 - y0, 118);
    const vx = (x0 + x1) / 2 - s / 2, vy = m.v === 't' || m.floor === 0 ? (y0 + y1) / 2 - s / 2 : Math.min((y0 + y1) / 2 - s / 2, 212 - s);
    return `<svg viewBox="${r1(vx)} ${r1(vy)} ${r1(s)} ${r1(s)}" aria-hidden="true">${d.svg}</svg>`;
  }
  // Bildausschnitt: Figur groß ins Bild, über die ganze Bewegung hinweg gleich
  const boxes = {}, spans = {};
  function crop(id) {
    if (boxes[id]) return boxes[id];
    const m = M[id], len = m.len || m.cyc, X = [], Y = [];
    for (let i = 0; i < 14; i++) for (const p of Object.values(draw(id, at(id, len * i / 14).p).J)) { X.push(p[0]); Y.push(p[1]); }
    let x0 = Math.min(...X) - 30, x1 = Math.max(...X) + 30, y0 = Math.min(...Y) - 26, y1 = Math.max(...Y) + 20;
    if (m.v !== 't' && m.floor !== 0) y1 = 220;
    spans[id] = x1 - x0 - 34;
    let w = Math.max(x1 - x0, 186), h = Math.max(y1 - y0, 128); if (w / h < 1.45) w = h * 1.45; else h = w / 1.45;
    const cx = (x0 + x1) / 2, vy = m.v === 't' || m.floor === 0 ? (y0 + y1) / 2 - h / 2 : 220 - h;
    return boxes[id] = [cx - w / 2, vy, w, h].map(r1).join(' ');
  }
  const view = id => M[id].view || { s: 'Von der Seite', t: 'Von oben gesehen', f: 'Von vorn' }[M[id].v];
  const DEFS = '<radialGradient id="mg"><stop offset="0" stop-color="#ff4a3a" stop-opacity=".85"/><stop offset=".55" stop-color="#ff4a3a" stop-opacity=".42"/><stop offset="1" stop-color="#ff4a3a" stop-opacity="0"/></radialGradient><radialGradient id="sh"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><linearGradient id="boden" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5c66"/><stop offset=".4" stop-color="#2b3840"/><stop offset="1" stop-color="#1a2328" stop-opacity="0"/></linearGradient>';
  return { M, at, still, draw, thumb, view, crop, span: id => (crop(id), spans[id]), warn, DEFS };
})();
if (typeof module !== 'undefined') module.exports = MOVES;
