/* Ernährungsplan Block 1 (4.1.–28.2.2027). Reine Daten und Rechnung, kein DOM. */
var ESSEN = (function () {
  'use strict';
  /* ---------- Lebensmittel: kcal, Eiweiß, Kohlenhydrate, Fett je 100 g/ml; pack = Packung, Farbe für das Bild ---------- */
  const F = {
    pulver: { n: 'More Total Protein', v: [375, 74.2, 5.9, 5], c: '#e9d3b4', vor: 1 },
    mandelm: { n: 'Mandeldrink ungesüßt', v: [16, .7, 0, 1.4], pack: 1000, u: 'ml', p: '1 l', g: 'Trocken', c: '#f2ead9' },
    haehn: { n: 'Hähnchen-Innenbrustfilet', v: [106, 23, 0, 1.5], pack: 400, p: '400 g', g: 'Kühlregal', c: '#dca25f', w: 'Rewe ja! oder Penny Mühlenhof. Für Montag und Dienstag' },
    pute: { n: 'Puten-Geschnetzeltes', v: [111, 24, 0, 1.5], pack: 400, p: '400 g', g: 'Kühlregal', c: '#d99b6c', w: 'Rewe Regional. Penny hat oft 800 g: Hälfte einfrieren, nächste Woche nicht kaufen' },
    rind: { n: 'Rindergulasch, frisch', v: [125, 21.5, 0, 4.5], pack: 400, p: '400 g', g: 'Kühlregal', c: '#8a4b32', w: 'Andere Packungsgröße? An der Fleischtheke 400 g abwiegen lassen' },
    tofu: { n: 'Tofu natur', v: [146, 15, 1.8, 8.5], pack: 400, p: '400 g (2 × 200 g)', g: 'Kühlregal', c: '#f3e6c4', w: 'Rewe Bio oder Penny Food for Future' },
    ei: { n: 'Eier, Größe M', v: [142, 12.7, .9, 9.9], stk: 55, pack: 550, p: '10 Stück', g: 'Kühlregal', c: '#f7c948' },
    quark: { n: 'Magerquark', v: [67, 12.3, 4, .2], pack: 500, p: '500 g', g: 'Kühlregal', c: '#fbfaf4' },
    koernig: { n: 'Körniger Frischkäse', v: [103, 12.2, 2.7, 4.6], pack: 200, p: '200 g', g: 'Kühlregal', c: '#fffdf3' },
    hirten: { n: 'Hirtenkäse', v: [255, 18, 1, 19.8], pack: 250, p: '250 g', g: 'Kühlregal', c: '#fffef8' },
    brokk: { n: 'Broccoli-Röschen, TK', v: [35, 3, 2.7, .5], pack: 1000, p: '1 kg', g: 'Tiefkühlung', c: '#4f9b45' },
    spinat: { n: 'Blattspinat, TK', v: [25, 3, .8, .2], pack: 1000, p: '1 kg', g: 'Tiefkühlung', c: '#2f7a3f', w: 'Ohne Rahm' },
    wok: { n: 'Wok-Mix, TK', v: [45, 2.3, 6, .5], pack: 750, p: '750 g', g: 'Tiefkühlung', c: '#e2793a', w: 'Ohne Sauce, zum Beispiel Rewe Beste Wahl' },
    beeren: { n: 'Beerenmischung, TK', v: [49, 1, 7.3, .3], pack: 750, p: '750 g', g: 'Tiefkühlung', c: '#a3224c', w: 'Ohne Zucker' },
    paprika: { n: 'Paprika-Mix', v: [30, 1, 5, .3], stk: 165, pack: 495, p: '3 Stück (etwa 500 g)', g: 'Gemüse', c: '#e23b2e' },
    eisberg: { n: 'Eisbergsalat', v: [13, 1, 1.9, .2], pack: 390, p: '1 Kopf', g: 'Gemüse', c: '#a8cf6d', teil: 1 },
    tomate: { n: 'Cherrytomaten', v: [20, 1, 3, .3], pack: 500, p: '500 g', g: 'Gemüse', c: '#d8382b', teil: 1 },
    gurke: { n: 'Salatgurke', v: [12, .6, 1.8, .2], pack: 390, p: '1 Stück', g: 'Gemüse', c: '#7fb55a', teil: 1 },
    passata: { n: 'Passierte Tomaten', v: [32, 1.4, 5, .2], pack: 500, p: '500 g', g: 'Trocken', c: '#c5321f' },
    thun: { n: 'Thunfisch in eigenem Saft', v: [98, 23.5, 0, .7], pack: 150, p: '1 Dose (150 g Abtropfgewicht)', g: 'Trocken', c: '#d7b49b' },
    mandeln: { n: 'Mandeln, ganze Kerne', v: [618, 22, 5, 53], pack: 200, p: '200 g', g: 'Trocken', c: '#a8693a' },
    oel: { n: 'Olivenöl', v: [900, 0, 0, 100], vor: 1 },
    nudeln: { n: 'Nudeln oder Reis, trocken', v: [355, 12.5, 71, 1.5], vor: 1, c: '#f0cf7a' }
  };
  const sum = (list, div = 1) => list.reduce((a, [k, g]) => F[k].v.map((x, i) => a[i] + x * g / 100 / div), [0, 0, 0, 0]);

  /* ---------- Rezepte: Zutaten für alle Portionen ---------- */
  const R = {
    shake: { n: 'Protein-Shake', p: 1, t: 2, i: [['pulver', 50], ['mandelm', 500]], x: [], art: 'glas',
      s: ['Mandeldrink in den Shaker geben, dann das Pulver.', 'Kräftig schütteln und in Ruhe trinken.'], h: 'Frisch trinken.', b: 'Zwei Shakes am Tag brauchen 700 g Pulver pro Woche. Eine 600-g-Dose reicht also 6 Tage.' },
    quark: { n: 'Beerenquark', p: 1, t: 3, i: [['quark', 250], ['beeren', 125]], x: ['Süßstoff oder Zimt nach Geschmack'], art: 'schale',
      s: ['Beeren am Abend vorher in den Kühlschrank stellen oder kurz in der Mikrowelle antauen.', 'Quark mit einem Schluck Wasser cremig rühren.', 'Beeren dazu, fertig.'], h: 'Im Kühlschrank 2 Tage.', b: 'Halber Becher Quark pro Tag: Drei 500-g-Becher reichen genau von Montag bis Samstag.' },
    mandeln: { n: 'Mandeln', p: 1, t: 0, i: [['mandeln', 200 / 7]], x: [], art: 'schale', s: ['Eine kleine Handvoll, etwa 25 Stück.', 'Am besten sonntags sieben Portionen abpacken.'], h: 'Trocken lagern.', b: 'Gute Fette und Ballaststoffe, die lange satt halten.' },
    haehn: { n: 'Hähnchen mit Brokkoli vom Blech', p: 2, t: 35, i: [['haehn', 400], ['brokk', 500], ['oel', 20]], x: ['2 Knoblauchzehen', '2 TL Paprikapulver', 'Pfeffer, wenig Salz', 'etwas Zitronensaft'],
      s: ['Ofen auf 200 Grad Umluft vorheizen, Blech mit Backpapier auslegen.', 'Brokkoli gefroren auf dem Blech verteilen, mit der Hälfte von Öl und Gewürzen mischen, 10 Minuten backen.', 'Hähnchen mit dem restlichen Öl, Knoblauch und Paprikapulver mischen und dazulegen.', '15 bis 18 Minuten weiterbacken, bis das Fleisch innen nicht mehr rosa ist.', 'Mit Zitrone beträufeln und auf 2 Dosen aufteilen.'], h: 'Schnell abkühlen lassen, im Kühlschrank bis Dienstag. Warm oder kalt essen.', b: 'Kein Ofen? In der Pfanne: Hähnchen 8 Minuten braten, herausnehmen, Brokkoli mit etwas Wasser 8 Minuten dünsten, mischen.' },
    fritt: { n: 'Spinat-Frittata mit Hirtenkäse', p: 2, t: 30, i: [['ei', 330], ['spinat', 500], ['hirten', 100], ['oel', 8]], x: ['1 kleine Zwiebel', '1 Knoblauchzehe', 'Pfeffer, Muskat'],
      s: ['Spinat im Topf auftauen und gut ausdrücken, sonst wird es wässrig.', 'Zwiebel und Knoblauch würfeln und im Öl glasig braten, Spinat dazugeben.', '6 Eier verquirlen, mit Pfeffer und Muskat würzen, Spinat untermischen.', 'In eine Auflaufform geben, Hirtenkäse darüberbröseln.', '20 Minuten bei 180 Grad Umluft backen, bis die Mitte fest ist. In 2 Stücke teilen.'], h: 'Im Kühlschrank bis Dienstag. Schmeckt auch kalt.', b: 'Backt gleich nach dem Hähnchen im warmen Ofen.' },
    wok: { n: 'Puten-Wok', p: 2, t: 20, i: [['pute', 400], ['wok', 750], ['oel', 8]], x: ['2 EL salzreduzierte Sojasauce', '1 Knoblauchzehe', 'Ingwer oder Chili nach Geschmack'],
      s: ['Putenfleisch in heißem Öl 5 bis 6 Minuten rundum braten, bis es durch ist. Herausnehmen.', 'Wok-Mix gefroren in die Pfanne geben, bei starker Hitze 8 bis 10 Minuten braten.', 'Knoblauch, Sojasauce und Gewürze dazu, Fleisch untermischen.', 'Auf 2 Dosen aufteilen.'], h: 'Im Kühlschrank bis Donnerstag.', b: 'Sojasauce ist sehr salzig. Bei hohem Blutdruck die salzreduzierte nehmen und nicht nachsalzen.' },
    salatk: { n: 'Großer Salat mit Hirtenkäse und Ei', p: 2, t: 15, i: [['paprika', 330], ['eisberg', 260], ['tomate', 1000 / 3], ['gurke', 260], ['hirten', 150], ['ei', 110], ['oel', 20]], x: ['Essig oder Zitronensaft', '1 TL Senf', 'Pfeffer, Kräuter'],
      s: ['Am Dienstagabend Paprika, Eisberg, Tomaten und Gurke für drei Tage schneiden und auf 3 große Dosen verteilen. Noch kein Dressing.', '2 Eier 9 Minuten hart kochen, abkühlen lassen.', 'Vor dem Essen 75 g Hirtenkäse und 1 Ei darüber.', 'Mit 1 EL Öl, Essig und Senf anmachen.'], h: 'Ohne Dressing im Kühlschrank bis Freitag.', b: 'Die dritte Dose ist die Grundlage für den Thunfischsalat am Freitag.' },
    tofu: { n: 'Tofu-Spinat-Curry', p: 2, t: 25, i: [['tofu', 400], ['spinat', 500], ['passata', 500], ['oel', 8]], x: ['1 Zwiebel', '2 Knoblauchzehen', '1 EL Currypulver', '1 TL Kreuzkümmel, wenn vorhanden'],
      s: ['Tofu mit Küchenpapier trocken drücken, würfeln und in heißem Öl 8 Minuten knusprig braten. Herausnehmen.', 'Zwiebel und Knoblauch anbraten, Currypulver kurz mitrösten.', 'Passierte Tomaten und Spinat dazu, 10 Minuten köcheln lassen.', 'Tofu untermischen und auf 2 Dosen aufteilen.'], h: 'Im Kühlschrank bis Samstag.', b: 'Je trockener der Tofu, desto knuspriger wird er.' },
    salatt: { n: 'Thunfischsalat', p: 1, t: 5, i: [['paprika', 165], ['eisberg', 130], ['tomate', 500 / 3], ['gurke', 130], ['thun', 150], ['oel', 10]], x: ['Essig oder Zitronensaft', '1 TL Senf', 'Pfeffer, etwas Zwiebel'],
      s: ['Thunfisch abtropfen lassen.', 'Zur dritten Salatdose vom Dienstag geben.', 'Mit Öl, Essig und Senf anmachen.'], h: 'Sofort essen.', b: 'Lieber warm? Zwei TK-Pangasiusfilets (etwa 240 g) 10 Minuten braten und auf den Salat legen. Kalorien und Eiweiß bleiben fast gleich.' },
    omel: { n: 'Brokkoli-Omelett mit körnigem Frischkäse', p: 1, t: 15, i: [['ei', 110], ['brokk', 250], ['koernig', 200], ['oel', 4]], x: ['Pfeffer, Paprikapulver', 'Schnittlauch, wenn vorhanden'],
      s: ['Brokkoli mit 3 EL Wasser zugedeckt 7 Minuten dünsten, Wasser abgießen.', 'Öl dazu, 2 verquirlte Eier darübergeben und stocken lassen.', 'Körnigen Frischkäse daraufgeben und würzen.'], h: 'Frisch essen.', b: 'Damit ist der letzte Rest der Eier und des Frischkäses weg.' },
    gulaschn: { n: 'Rindergulasch mit Nudeln', p: 1, t: 100, i: [['rind', 200], ['passata', 250], ['nudeln', 100], ['oel', 4]], x: ['1 große Zwiebel für den ganzen Topf', '2 EL Tomatenmark', '1 EL Paprikapulver edelsüß', '200 ml Wasser, Pfeffer, Lorbeerblatt'],
      s: ['Für den ganzen Topf: 400 g Gulasch in 2 TL Öl kräftig anbraten.', 'Zwiebel, Tomatenmark und Paprikapulver kurz mitrösten.', '500 g passierte Tomaten und Wasser dazu, zugedeckt bei kleiner Hitze 80 bis 90 Minuten schmoren, bis das Fleisch zart ist.', '100 g Nudeln oder Reis (trocken gewogen) kochen.', 'Die Hälfte des Gulaschs dazu, der Rest ist fürs Abendessen.'], h: 'Zweite Hälfte im Kühlschrank bis zum Abend.', b: 'Dein Kohlenhydrat-Tag. Mit Reis statt Nudeln passen die Werte genauso.' },
    gulaschb: { n: 'Rindergulasch mit Brokkoli', p: 1, t: 10, i: [['rind', 200], ['passata', 250], ['brokk', 250], ['oel', 4]], x: ['Rest vom Mittag'],
      s: ['Gulasch vom Mittag erhitzen.', 'Brokkoli mit 3 EL Wasser zugedeckt 7 Minuten dünsten.', 'Zusammen anrichten.'], h: 'Frisch essen.', b: 'Der Brokkoli-Beutel ist damit genau leer.' }
  };
  for (const k in R) R[k].v = sum(R[k].i, R[k].p);
  const RIEGEL = { n: 'Proteinriegel', v: [190, 16, 15, 7] };

  /* ---------- Woche: Montag = 0 ---------- */
  const WEEK = [['haehn', 'fritt'], ['haehn', 'fritt'], ['wok', 'salatk'], ['wok', 'salatk'], ['tofu', 'salatt'], ['tofu', 'omel'], ['gulaschn', 'gulaschb']];
  const FROM = '2027-01-04', TO = '2027-02-28';
  function meals(wd, gym) {
    const m = [['10–11 Uhr', 'shake'], ['Mittag, ab 13 Uhr', WEEK[wd][0]]];
    if (wd < 6) m.push(['Nachmittag', 'quark']);
    m.push(['Zwischendurch', 'mandeln'], [gym ? 'Nach dem Training' : 'Abendessen', WEEK[wd][1]], ['20 Uhr', 'shake']);
    const l = m.map(([z, r], i) => ({ key: 'e' + i, zeit: z, r, n: R[r].n, v: R[r].v }));
    if (gym) l.splice(3, 0, { key: 'er', zeit: 'Vor dem Training', r: '', n: RIEGEL.n, v: RIEGEL.v });
    return l;
  }
  const total = l => l.reduce((a, x) => a.map((y, i) => y + x.v[i]), [0, 0, 0, 0]);

  /* ---------- Küche: was wann zu tun ist ---------- */
  const COOK = [
    [6, 'Sonntag, etwa 45 min', 'Für Montag und Dienstag', ['Hähnchen mit Brokkoli aufs Blech, 2 Portionen', 'Frittata in den Ofen, 2 Portionen', '7 kleine Portionen Mandeln abpacken'], ['haehn', 'fritt']],
    [1, 'Dienstag, etwa 35 min', 'Für Mittwoch bis Freitag', ['Puten-Wok, 2 Portionen', 'Salat für 3 Tage schneiden, ohne Dressing', '2 Eier hart kochen'], ['wok', 'salatk']],
    [3, 'Donnerstag, etwa 25 min', 'Für Freitag und Samstag', ['Tofu-Spinat-Curry, 2 Portionen'], ['tofu']]
  ];
  const DAYJOB = {
    0: ['Putenfleisch zum Auftauen in den Kühlschrank legen'],
    4: ['Gulasch zum Auftauen in den Kühlschrank legen']
  };
  const add = (s, n) => { const [y, m, d] = s.split('-').map(Number), x = new Date(y, m - 1, d + n, 12); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  function kitchen(s, wd) {
    const j = [], inside = s >= FROM && s <= TO;
    if (wd === 5 && s >= '2027-01-02' && s <= '2027-02-20') j.push(['Einkaufen für Montag bis Sonntag, Liste unter Einkauf', 'liste'], ['Putenfleisch und Gulasch gleich einfrieren', '']);
    if (wd === 6 && s >= '2027-01-03' && s <= '2027-02-21') j.push(['Vorkochen für Montag und Dienstag: Hähnchen-Blech und Frittata', 'haehn']);
    if (inside && wd === 1) j.push(['Vorkochen: Puten-Wok, Salat für 3 Tage, 2 Eier', 'wok']);
    if (inside && wd === 3) j.push(['Vorkochen: Tofu-Spinat-Curry', 'tofu']);
    if (inside && DAYJOB[wd]) DAYJOB[wd].forEach(x => j.push([x, '']));
    return j;
  }

  /* ---------- Einkaufsliste: aus den Rezepten gerechnet ---------- */
  function shopping(ohne = []) {
    const g = {};
    const use = (r, por) => R[r].i.forEach(([k, a]) => { g[k] = (g[k] || 0) + a * por / R[r].p; });
    for (let d = 0; d < 7; d++) if (!ohne.includes(d)) for (const m of meals(d, false)) use(m.r, 1);
    const items = Object.keys(g).filter(k => !F[k].vor).map(k => ({ k, n: F[k].n, p: F[k].p, g: F[k].g, w: F[k].w || '', packs: g[k] / F[k].pack, menge: g[k] }));
    return { items, vorrat: Object.keys(g).filter(k => F[k].vor).map(k => ({ k, n: F[k].n, menge: g[k] })) };
  }
  const GROUPS = ['Gemüse', 'Kühlregal', 'Tiefkühlung', 'Trocken'];
  const PANTRY = ['Olivenöl', 'Nudeln oder Reis, 100 g pro Woche', 'Zwiebeln und Knoblauch', 'Tomatenmark', 'Essig, Senf, salzreduzierte Sojasauce', 'Paprika- und Currypulver, Pfeffer, Muskat', 'More-Pulver, 700 g pro Woche', '3 Proteinriegel pro Woche ab Februar'];
  const BLOCKS = [['2027-01-04', '2027-02-28', 'WPF, kohlenhydratarm, sonntags Nudeln oder Reis'], ['2027-03-01', '2027-04-25', 'Mehr Energie fürs Traben und schwerere Gewichte'], ['2027-04-26', '2027-06-20', 'Kohlenhydrate rund ums Training'], ['2027-06-21', '2027-08-15', 'Hochzeit und lange Läufe'], ['2027-08-16', '2027-09-12', 'Wettkampfwochen, volle Speicher für Grömitz']];
  return { F, R, WEEK, FROM, TO, RIEGEL, meals, total, kitchen, shopping, COOK, GROUPS, PANTRY, BLOCKS, add };
})();
if (typeof module !== 'undefined') module.exports = ESSEN;
