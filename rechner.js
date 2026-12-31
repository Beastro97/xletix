/* Kalorienrechner: Suche, Mengen-Erkennung und Rechnung. Kein DOM. Braucht NAHRUNG (nahrung.js). */
var RECHNER = (function (L) {
  'use strict';
  const fold = s => s.replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');
  const norm = s => fold(String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[éèê]/g, 'e').replace(/[áàâ]/g, 'a').replace(/ñ/g, 'n').replace(/['’`´]/g, '').replace(/[^a-z0-9½¼¾,.\/×]+/g, ' ').replace(/burger ?king/g, 'bkking').replace(/\bmc donald/g, 'mcdonald').trim());
  const STOP = new Set('mit und in im am an auf der die das dem den des von vom zu zum zur aus beim bei fur ich wir habe hab hatte gab es gegessen getrunken noch dazu danach dann heute gestern abend abends morgen morgens mittag mittags nachmittag fruh fruhstuck ca circa etwa ungefahr so rund durchmesser gross grosse grosser grosses grossen klein kleine kleiner kleines kleinen mittel mittlere mittelgross normal normale normaler normales ein eine einen einem einer eins bisschen etwas viel wenig lecker leckere leckeren leckerer selbst gemacht gemachte gemachten hausgemacht frisch frische frisches pro je war waren gewesen als nur auch sowie plus ganz ganze ganzen ganzer ganzes o ohne extra stuck stucke bei oma opa mama papa schwiegereltern schwiegermutter geburtstag geburtstagsfeier feier party hochzeit restaurant italiener grieche griechen chinese chinesen turke turken imbiss unterwegs zuhause hause essen trinken kleinigkeit typisch typische guter gute gutes nochmal insgesamt zusammen beide warm warme kalt kalte'.split(' '));
  const wort = s => norm(s).split(/[ ,.\/]+/).filter(Boolean);
  const idx = it => { if (!it.w) { it.w = wort(it.n).filter(x => !STOP.has(x) && !/^\d+$/.test(x)); it.y = wort(it.s || '').filter(x => !it.w.includes(x)); } return it; };
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return 9;
    let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[b.length];
  }
  const stamm = t => t.length > 5 ? t.replace(/(en|er|es|n|e|s)$/, '') : t.length > 4 ? t.replace(/(n|e|s)$/, '') : t;
  /* Wie gut passt ein Suchwort zu einem Wort des Lebensmittels? */
  function treffer(t, ws, f, unscharf) {
    let b = 0;
    for (const w of ws) {
      let s = 0;
      if (w === t) s = 10; else if (t.length > 3 && w.length > 3 && (stamm(w) === stamm(t) || stamm(w) === t || w === stamm(t))) s = 9.5; else if (w.startsWith(t) && t.length > 1) s = 7 + Math.min(1.5, t.length / w.length * 1.5);
      else if (t.length > 3 && w.startsWith(stamm(t))) s = 6.5; else if (t.length > 2 && w.endsWith(t)) s = 6; else if (t.length > 3 && w.includes(t)) s = 4;
      else if (w.length > 3 && t.length > w.length + 2 && (t.startsWith(w) || t.endsWith(w))) {
        const r = (t.startsWith(w) ? t.slice(w.length).replace(/^(s|n|en)(?=...)/, '') : t.slice(0, -w.length).replace(/(s|n|en)$/, ''));
        s = ws.some(v => v !== w && (v === r || stamm(v) === stamm(r) || (r.length > 3 && v.startsWith(r)))) ? 8 : t.endsWith(w) ? 2.4 : 0;
      } else if (unscharf && t.length > 3 && w[0] === t[0] && lev(t, w, t.length > 6 ? 2 : 1) <= (t.length > 6 ? 2 : 1)) s = 3.5;
      if (s > b) b = s;
    }
    return b * f;
  }
  function punkte(it, ts, unscharf) {
    idx(it); let p = 0, n = 0, x = 0; const all = it.w.concat(it.y);
    for (const t of ts) { const s = Math.max(treffer(t, it.w, 1, unscharf), treffer(t, it.y, .94, unscharf), treffer(t, all, .8, false)); if (s) { p += s; n += s < 2.5 ? .55 : 1; if (s >= 8) x++; } else p -= 5; }
    const extra = it.w.filter(w => !ts.some(t => w === t || w.startsWith(stamm(t)) || t.includes(w))).length;
    return { it, p: p - extra * .7 + (x ? it.pr || 0 : 0) - (it.ab || 0) + (ts.some(t => it.w[0] === t || stamm(it.w[0] || '') === stamm(t)) ? 2 : 0), d: n / ts.length, x: x / ts.length };
  }
  const tok = q => { const a = wort(q).filter(t => !/^[\d½¼¾×]/.test(t)), b = a.filter((t, i) => !STOP.has(t) && (!EINH.has(t) || (/^halb/.test(t) && /^(hahnch|hendl|brathahn)/.test(a[i + 1] || '')))); return b.length ? b : a.filter(t => t.length > 2 && !EINH.has(t)); };
  const EINH = new Set('g gr gramm kg ml cl dl l liter cm zentimeter x mal el tl essloffel teeloffel scheibe scheiben glas glaser dose dosen flasche flaschen becher teller portion portionen handvoll hand voll kugel kugeln tute packung schale tasse tassen paar halb halbe halber halbes halben viertel zwei drei vier funf sechs sieben acht neun zehn elf zwolf anderthalb eineinhalb'.split(' '));
  function suche(q, list = L, max = 30, min = .99) {
    const ts = tok(q); if (!ts.length) return [];
    const go = u => list.map(it => punkte(it, ts, u)).filter(x => x.d >= min && x.p > 0).sort((a, b) => b.d - a.d || b.p - a.p);
    let r = go(false); if (!r.length || r[0].d < 1) { const f = go(true); if (f.length && (!r.length || f[0].d > r[0].d)) r = f; }
    return r.slice(0, max);
  }

  /* ---------- Mengen aus dem Text lesen ---------- */
  const ZW = { ein: 1, eine: 1, einen: 1, einem: 1, einer: 1, eins: 1, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwolf: 12, halb: .5, halbe: .5, halber: .5, halbes: .5, halben: .5, viertel: .25, anderthalb: 1.5, eineinhalb: 1.5 };
  const num = s => parseFloat(String(s).replace(',', '.'));
  const ML = { ml: 1, cl: 10, dl: 100, l: 1000, liter: 1000 }, GR = { g: 1, gr: 1, gramm: 1, kg: 1000 };
  function lies(text) {
    let t = ' ' + norm(text).replace(/½/g, ' 0.5 ').replace(/¼/g, ' 0.25 ').replace(/¾/g, ' 0.75 ').replace(/(\d+) (0\.(?:5|25|75)) /g, (m, a, b) => +a + +b + ' ') + ' ', m; const o = {};
    t = t.replace(/ (\d) ?\/ ?(\d) /, (x, a, b) => ' ' + a / b + ' ');
    if ((m = / (\d+(?:[.,]\d+)?) ?(?:cm)? ?[x×] ?(\d+(?:[.,]\d+)?) ?(?:cm|zentimeter) /.exec(t))) { o.cm = Math.sqrt(4 * num(m[1]) * num(m[2]) / Math.PI); o.eck = m[1] + ' × ' + m[2]; t = t.replace(m[0], ' '); }
    else if ((m = / (\d+(?:[.,]\d+)?) ?(?:cm|zentimeter) /.exec(t)) || (m = / ([2-5]\d)er /.exec(t))) { o.cm = num(m[1]); t = t.replace(m[0], ' '); }
    if ((m = / (\d+) ?[x×] ?(?=\d)/.exec(t))) { o.n = +m[1]; t = t.replace(m[0], ' '); } else if ((m = / (\d+) ?(?:[x×]|mal) /.exec(t))) { o.n = +m[1]; t = t.replace(m[0], ' '); }
    if ((m = / (\d+(?:[.,]\d+)?) ?(kg|gramm|gr|g|ml|cl|dl|liter|l) /.exec(t))) { o.a = num(m[1]) * (ML[m[2]] || GR[m[2]]); o.ml = !!ML[m[2]]; t = t.replace(m[0], ' '); }
    else if ((m = / (halbe[rnms]?) (liter|l) /.exec(t))) { o.a = 500; o.ml = true; t = t.replace(m[0], ' '); }
    else if ((m = / (0[.,]\d+) /.exec(t))) { o.bruch = num(m[1]); t = t.replace(m[0], ' '); }
    if (o.n == null) {
      if ((m = / (\d+(?:[.,]\d+)?) /.exec(t))) { o.n = num(m[1]); t = t.replace(m[0], ' '); }
      else { const w = t.trim().split(' ').filter(x => x in ZW); if (w.length && !/ paar /.test(t)) { o.n = ZW[w.find(x => ZW[x] !== 1) || w[0]]; o.halb = o.n === .5; } }
    }
    if (o.n > .5 && / halbe[rsnm]? /.test(t)) o.halbe = true;
    if (/ (klein|kleine[rsnm]?) /.test(t)) o.gr = 'klein'; else if (/ (gross|grosse[rsnm]?|riesig\w*|xxl) /.test(t)) o.gr = 'gross';
    if ((m = / (stuck|scheibe|glas|dose|flasche|becher|teller|portion|handvoll|el|essloffel|tl|teeloffel|kugel|riegel|tute|packung|schale|tasse|tafel|paar)(?:e|n|en)? /.exec(t))) o.po = { essloffel: 'el', teeloffel: 'tl' }[m[1]] || m[1];
    return o;
  }
  const werte = (it, m) => it.v.map(x => x * m * (it.d || 1) / 100);
  const einheit = it => it.st ? (it.ue || 'Stück') : it.ml ? 'ml' : 'g';
  const z = n => (Math.round(n * 100) / 100).toLocaleString('de-DE'), rund = m => m >= 100 ? Math.round(m) : Math.round(m * 10) / 10, r5 = m => Math.round(m / 5) * 5;
  /* Welche Menge ist bei diesem Lebensmittel gemeint? -> { m, l, unsicher } */
  function menge(it, o = {}) {
    if (o.gr && norm(it.n).includes(o.gr)) o = { ...o, gr: null };
    const P = it.p && it.p.length ? it.p : [[it.st ? '1 Stück' : '100 ' + einheit(it), it.st ? 1 : 100]], e = einheit(it), halbName = /halb/.test(norm(it.n));
    let n = (o.halb && halbName) || (o.n == null && !(o.bruch && (o.cm || !it.ml))) ? 1 : o.n == null ? o.bruch : o.n;
    if (o.halbe && !halbName) { const h = P.find(x => /^halbe/.test(x[0])); if (h) return { m: it.st ? h[1] * n : rund(h[1] * n), l: (n !== 1 ? z(n) + ' × ' : '') + h[0] }; n *= .5; }
    const lab = (l, k, m) => ({ m: it.st ? m : rund(m), l: (k !== 1 ? (k === .5 ? '½' : z(k)) + ' × ' : '') + l });
    if (o.a && !it.st) return { m: o.a * n, l: (n !== 1 ? z(n) + ' × ' : '') + (o.ml && o.a >= 100 ? z(o.a / 1000) + ' l' : z(o.a) + ' ' + (o.ml ? 'ml' : e === 'ml' ? 'ml' : 'g')) };
    if (o.cm && it.cm) { const m = it.cm[1] * (o.cm / it.cm[0]) ** 2; return lab(o.eck ? o.eck + ' cm' : z(o.cm) + ' cm', n, r5(m) * n); }
    if (o.bruch && it.ml) return lab(z(o.bruch) + ' l', n, o.bruch * 1000 * n);
    const zahl1 = l => { const m = /^(\d+(?:,\d+)?) /.exec(l); return m && !/^\d+ (cm|cl|l)\b/.test(l) ? num(m[1]) : null; };
    let p = null;
    if (o.n > 1) p = P.find(x => zahl1(x[0]) === o.n || new RegExp('(^| )' + o.n + ' (Eier|Stück)').test(x[0]) || new RegExp('^aus ' + o.n + ' ').test(x[0]));
    if (!p && o.n != null && o.t) p = P.find(x => { const m = /^1 (\S+)/.exec(x[0]); return m && zahl1(x[0]) === 1 && !/^(Stück|Portion|Scheibe|Handvoll|Teller|Becher)$/.test(m[1]) && o.t.some(t => stamm(t) === stamm(norm(m[1]))); });
    if (p && zahl1(p[0]) === 1) return lab(p[0], n, p[1] * n);
    if (p && (!o.po || norm(p[0]).includes(o.po) || p[0].startsWith(o.n + ' '))) return lab(p[0], 1, p[1]);
    const c = o.po ? P.filter(x => norm(x[0]).split(/[ (]/).some(w => w.startsWith(o.po))) : [];
    p = null;
    if (o.halb) { const h = P.find(x => /^halbe/.test(x[0]) && (!o.po || norm(x[0]).includes(o.po))); if (h) return lab(h[0], 1, h[1]); }
    if (o.po) p = c.find(x => zahl1(x[0]) === 1) || c[0];
    if (!p && o.gr) {
      if (it.ml) { const s = P.filter(x => x[1] <= 500).sort((a, b) => a[1] - b[1]); p = o.gr === 'gross' ? s[s.length - 1] : s.find(x => x[1] >= 100 && x[1] >= P[0][1] * .55) || s[0]; }
      else p = P.find(x => norm(x[0]).includes(o.gr));
    }
    if (!p && it.cm && o.gr) { const d = o.gr === 'gross' ? 36 : 26; return lab(d + ' cm', n, r5(it.cm[1] * (d / it.cm[0]) ** 2) * n); }
    if (!p && o.n != null && zahl1(P[0][0]) > 1) p = P.find(x => zahl1(x[0]) === 1) || null;
    const f = !p && o.gr ? (o.gr === 'gross' ? 1.3 : .7) : 1; p = p || P[0];
    if (f !== 1) return lab((o.gr === 'gross' ? 'große Portion' : 'kleine Portion'), n, p[1] * f * n);
    return lab(p[0], n, p[1] * n);
  }
  let TAB = null;
  const POR = { P: 200, N: 200, X: 300, Y: 300, D: 100, T: 150, U: 150, V: 150, G: 150, K: 200, F: 150, W: 40, M: 100, Q: 10, R: 15, S: 30, B: 50, E: 150, C: 60, H: 60 };
  function tabelle(txt) { TAB = txt.split('\n').map(l => { const a = l.split('|'), g = POR[a[0][0]] || 100; return { c: a[0], n: a[1], v: a.slice(2).map(Number), p: g === 100 ? [['100 g', 100], ['200 g', 200]] : [['1 Portion', g], ['100 g', 100]], ml: /^[PN]/.test(a[0]) ? 1 : 0, tab: 1, q: ' ' + norm(a[1]), ab: (/^[TUV]/.test(a[0]) && / roh\b|, roh/.test(a[1]) ? 2 : 0) + (/tiefgefroren|Konserve|Trocken|pulver|getrocknet/i.test(a[1]) ? 1.5 : 0) }; }); }
  const sucheTab = (q, max = 15) => {
    if (!TAB) return []; const ts = tok(q); if (!ts.length) return [];
    return TAB.filter(it => ts.every(t => it.q.includes(stamm(t)))).map(it => punkte(it, ts, false)).filter(x => x.d >= .99).sort((a, b) => b.p - a.p || a.it.n.length - b.it.n.length).slice(0, max);
  };
  function deute(text, list, nurListe) {
    const o = lies(text); o.t = tok(text); let l = suche(text, list, 12, .5), s = l[0];
    if (s && o.po === 'teller') s = l.find(x => x.d >= s.d && /teller/.test(norm(x.it.n))) || s;
    const gk = (/ (klein|mittel|mittlere|gross)/.exec(' ' + norm(text)) || [])[1]; if (s && gk && /mcdonalds|mces|bkking|\bbk\b/.test(norm(text))) s = l.find(x => x.d >= s.d && x.p >= s.p - 1.5 && norm(x.it.n).includes(gk.slice(0, 5))) || s;
    if (!nurListe && (!s || s.d < .99 || s.x < .99)) { const u = sucheTab(text, 1)[0]; if (u && (!s || s.d < .99 || u.x > s.x)) s = u; }
    return s && s.d >= .5 ? { t: text.trim(), it: s.it, d: s.d, x: s.x, ...menge(s.it, o) } : { t: text.trim(), it: null, d: 0, x: 0 };
  }
  /* Ganzer Satz -> Liste erkannter Lebensmittel mit Menge */
  function parse(text, list = L) {
    const roh = String(text).replace(/\s+/g, ' ').trim(), T = roh.replace(/(^|[\s-])(?:mc)?men(?:ü|ue|u)(?![a-zäöüß])/i, ' und ' + (/big mac|mc|royal|tasty|nugget/i.test(roh) ? 'McDonalds Pommes mittel' : /whopper|king|long chicken/i.test(roh) ? 'Burger King Pommes mittel' : 'Pommes') + ' und Cola 0.4 l').replace(/^ und /, ''); if (!tok(T).length) return [];
    const out = [], voll = g => g.d >= .99, UND = / (?:und|dazu|danach|sowie|plus|&) /i;
    /* ein Stück ohne „und“: erst im Ganzen, dann an „mit“ getrennt, dann in der großen Tabelle */
    const kette = /big mac|\bmc|royal (cheese|ts)|tasty/i.test(T) ? ' McDonalds' : /whopper|burger ?king|big king|long chicken/i.test(T) ? ' Burger King' : '';
    const stueck = s => {
      if (kette && !/mcdon|king/i.test(s)) {
        if (/pommes/i.test(s) && !/ketchup|mayo|weiß/i.test(s)) s = s.replace(/((?:klein|mitt|gro)\S*\s+)?pommes(\s+(?:klein|mittel|groß|gross))?/i, m => m + (/klein|mitt|gro/i.test(m) ? '' : ' mittel') + kette);
        else if (/cheeseburger|hamburger|chickenburger|nuggets|apfeltasche|milchshake|crispy chicken/i.test(s) && !/ mit /i.test(s)) s += kette;
      }
      if (/ mit (\d|zwei |drei |vier |einem |einer |einen |ein )/i.test(s)) { const r = s.split(/ mit /i).filter(x => tok(x).length).map(x => deute(x, list, true)); if (r.length > 1 && r.every(voll)) return r; }
      const g = deute(s, list, true); if (voll(g) && g.x >= .99) return [g];
      const q = s.split(/ mit /i).filter(x => tok(x).length);
      if (q.length > 1) { const r = q.map(x => deute(x, list, true)); if (r.every(voll)) return r; }
      const h = deute(s, list); if (voll(h)) return [h];
      if (q.length > 1) { const r = q.map(x => deute(x, list)); if (r.filter(voll).length >= q.length - 1) return r; }
      return [h];
    };
    for (const satz of T.replace(/(\d),(?=\d)/g, '$1.').split(/[;\n+,]/)) {
      const w = satz.split(UND).map(x => x.trim()).filter(x => tok(x).length);
      for (let i = 0; i < w.length;) {
        let k = w.length - 1, g = null;
        for (; k > i; k--) {
          const s = w.slice(i, k + 1).join(' und '), frei = w.slice(i + 1, k + 1).every(x => !/^(\d|½|ein |eine |einen |zwei |drei |vier |halbe)/i.test(x));
          if (!frei) continue;
          if (/\d ?(g|gr|gramm|ml|l|liter)\b/i.test(s)) continue;
          const c = deute(s, list, true); if (voll(c) && (/ (und|oder) /.test(c.it.n) || / mit /i.test(w[i]))) { g = c; break; }
        }
        if (g) { out.push(g); i = k + 1; } else {
          const s = w[i]; if (/\d ?(g|gr|gramm)\b.* mit /i.test(s)) { const r = s.split(/ mit /i).filter(x => tok(x).length).map(x => deute(x, list)); if (r.length > 1 && r.every(voll)) { out.push(...r); i++; continue; } }
          out.push(...stueck(s)); i++;
        }
      }
    }
    return out;
  }
  return { L, tabelle, sucheTab, tok, norm, suche, lies, menge, parse, werte, einheit, z, rund };
})(typeof NAHRUNG !== 'undefined' ? NAHRUNG : require('./nahrung.js'));
if (typeof module !== 'undefined') module.exports = RECHNER;
