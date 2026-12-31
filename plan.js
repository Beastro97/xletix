/* Trainingsplan 1.1.–12.9.2027. Reine Daten und Logik, kein DOM. */
var PLAN = (function () {
  'use strict';

  /* ---------- Datum (immer lokal, als 'JJJJ-MM-TT') ---------- */
  const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const K = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const add = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return K(d); };
  const diff = (a, b) => Math.round((D(b) - D(a)) / 864e5);
  const wd = s => (D(s).getDay() + 6) % 7;            // 0 = Montag
  const monday = s => add(s, -wd(s));
  const START = '2027-01-01', GYM = '2027-02-01', RACE = '2027-09-11', END = '2027-09-12';

  /* ---------- Phasen ---------- */
  const PHASES = [
    { n: 0, name: 'Ankommen', from: '2027-01-01', to: '2027-01-31', goal: 'Gesund werden, Schritte aufbauen, Arztcheck erledigen. Kein Studio.' },
    { n: 1, name: 'Fundament', from: '2027-02-01', to: '2027-03-28', goal: 'Technik lernen, Rücken stabil machen, zügig gehen. Noch kein Joggen, damit Knie und Schienbeine mitkommen.' },
    { n: 2, name: 'Aufbau', from: '2027-03-29', to: '2027-05-23', goal: 'Mehr Gewicht an den Geräten. Die ersten Trabminuten im Park. Hängen und Tragen beginnt.' },
    { n: 3, name: 'Kraft und Laufen', from: '2027-05-24', to: '2027-07-25', goal: 'Kreuzheben vom Boden, 30 Minuten am Stück traben, freitags Hindernis-Zirkel.' },
    { n: 4, name: 'XLETIX-Training', from: '2027-07-26', to: '2027-08-22', goal: 'Sand, Treppen, Griffkraft, 15 Burpees am Stück. Am Ende steht die Generalprobe über 17 km.' },
    { n: 5, name: 'Frisch werden', from: '2027-08-23', to: '2027-09-12', goal: 'Weniger Umfang, Form halten, ausgeruht an den Start gehen.' }
  ];
  const phaseOf = s => PHASES.find(p => s >= p.from && s <= p.to);

  /* ---------- Übungen: Name, Ausführung, Gewicht notieren? ---------- */
  const EX = {
    brust:   ['Brustpresse', 'Griffe auf Brusthöhe, Schulterblätter nach hinten unten, Rücken bleibt am Polster. Beim Drücken ausatmen.', 1],
    fly:     ['Flys am Kabelzug', 'Kleiner Ausfallschritt, Ellbogen leicht gebeugt, Rippen unten, kein Hohlkreuz. Kabel besetzt? Dann Butterfly-Maschine.', 1],
    rudern:  ['Rudern mit Brustpolster', 'Brust bleibt am Polster, Ellbogen nah am Körper nach hinten, eine Sekunde halten. Das Polster nimmt dem unteren Rücken die Last ab.', 1],
    lat:     ['Latzug zur Brust', 'Stange zum oberen Brustbein ziehen, nicht in den Nacken. Oberkörper bleibt ruhig, kein Schwung.', 1],
    klimm:   ['Klimmzug mit Hilfe', 'Maschine oder starkes Band. Reicht die Unterstützung noch nicht, mach Latzug mit engem Griff.', 1],
    beinp:   ['Beinpresse', 'Nur so tief, dass Becken und unterer Rücken am Polster bleiben. Rollt das Becken ein, war es zu tief.', 1],
    beinb:   ['Beinbeuger', 'Langsam zurücklassen, etwa drei Sekunden. Hüfte bleibt auf der Bank.', 1],
    goblet:  ['Kniebeuge auf Box', 'Hantel vor der Brust, Po zur Box schieben, kurz berühren, aufstehen. Rücken lang.', 1],
    step:    ['Step-ups', 'Ganzer Fuß auf der Kiste, oben gerade stehen, langsam und kontrolliert ab. Nicht abspringen. Start mit etwa 20 cm Höhe.', 1],
    ausfall: ['Ausfallschritte rückwärts', 'Großer Schritt nach hinten, vorderes Knie über dem Fuß, Oberkörper aufrecht.', 1],
    hinge:   ['Rumänisches Kreuzheben', 'Knie leicht gebeugt, Po weit nach hinten, Rücken bleibt gerade wie ein Brett. Nur bis knapp unter das Knie.', 1],
    khhoch:  ['Kreuzheben erhöht', 'Bauch fest, Rücken lang, Stange dicht am Bein. Mit den Beinen wegdrücken statt mit dem Rücken ziehen. Vor jeder Wiederholung neu aufbauen.', 1],
    khmitte: ['Kreuzheben halbhoch', 'Gleiche Technik, etwas tiefer. Wird der Rücken rund, geh zurück auf Kniehöhe.', 1],
    kh:      ['Kreuzheben vom Boden', 'Nur wenn halbhoch sauber und schmerzfrei läuft, sonst halbhoch bleiben. Trapezstange ist die rückenfreundlichere Wahl, falls vorhanden.', 1],
    hip:     ['Beckenheben', 'Schultern auf Matte oder Bank, oben Po fest anspannen, nicht ins Hohlkreuz drücken.', 1],
    ruecken: ['Rückenstrecker', 'Hoch bis zur geraden Linie und nicht weiter. Langsam, ohne Schwung.', 0],
    bird:    ['Bird Dog', 'Vierfüßler, Arm und Gegenbein strecken, fünf Sekunden halten, Becken bleibt ruhig.', 0],
    dead:    ['Dead Bug', 'Rückenlage, unterer Rücken bleibt am Boden, Arm und Gegenbein langsam absenken.', 0],
    plank:   ['Unterarmstütz', 'Bei Bedarf auf den Knien oder an einer Bank. Weiteratmen, nie die Luft anhalten.', 0],
    seit:    ['Seitstütz', 'Erst auf den Knien, später auf den Füßen. Hüfte hoch, Körper gerade.', 0],
    pallof:  ['Pallof Press am Kabel', 'Seitlich zum Kabel stehen, Griff vor der Brust ausstrecken, nicht verdrehen lassen.', 1],
    farmer:  ['Farmers Walk', 'Schwere Kurzhanteln, aufrecht gehen, kleine Schritte. Trainiert Griff und Rumpf zugleich.', 1],
    hangs:   ['Hängen mit Fußstütze', 'Klimmzugstange, Zehen auf Kiste oder Boden. Nur so viel Gewicht in die Hände, wie du sauber hältst.', 0],
    hang:    ['Freies Hängen', 'Schultern aktiv nach unten ziehen. Danach abstellen, nicht abspringen.', 0],
    burp1:   ['Burpee an der Bank', 'Hände auf die Bank, Füße einzeln zurück und vor, aufstehen. Kein Sprung.', 0],
    burp2:   ['Burpee am Boden', 'Füße einzeln nach hinten, ablegen, hochdrücken, Füße einzeln vor. Ohne Sprung.', 0],
    baer:    ['Bärengang', 'Knie knapp über dem Boden, Rücken flach, kleine Schritte. Das ist dein Krabbeln unter Netzen.', 0],
    medball: ['Medizinball tragen', 'Vor der Brust, aufrecht. Ersetzt den Sandsack.', 0]
  };

  /* ---------- Bänder am Morgen ---------- */
  // je Übung: [id in moves.js, Dosis]
  const BAND = [
    ['Rücken und Rumpf', [['brudern', '2 × 15'], ['apart', '2 × 15'], ['bpallof', '2 × 20 s je Seite'], ['katze', '8 ×'], ['hueft', '2 × 30 s je Seite']]],
    ['Schulter und Brust', [['apart', '2 × 15'], ['aussen', '2 × 15'], ['kopf', '10 ×'], ['tuer', '2 × 30 s je Seite']]],
    ['Hüfte und Beine', [['seitschritt', '2 × 12 je Seite'], ['bhip', '2 × 15'], ['beinr', '2 × 30 s je Seite'], ['wadenh', '2 × 15'], ['wadend', '2 × 30 s je Seite']]]
  ];
  const BANDDAY = [0, 1, 2, 0, 1, 2, null];
  const STRETCH = [['hueft', '2 × 45 s je Seite'], ['beinr', '2 × 45 s je Seite'], ['po', '2 × 45 s je Seite'], ['wadend', '2 × 45 s je Seite'], ['tuer', '2 × 45 s je Seite'], ['bws', '8 × je Seite']];

  /* ---------- Wochen 1–32: Steigerung ---------- */
  const DELOAD = [4, 8, 12, 16, 20, 25];
  // Kreuzheben: Obergrenze in kg inkl. Stange
  const DLMAX = [0, 40, 40, 45, 40, 50, 55, 60, 45, 50, 55, 60, 50, 65, 70, 75, 60, 60, 65, 70, 60, 75, 80, 85, 85, 65, 75, 85, 90, 80, 70, 60, 0];
  // Cardio nach dem Krafttraining (Mo/Mi) in Minuten
  const CARDIO = [0, 20, 25, 30, 20, 35, 40, 45, 30, 45, 45, 50, 35, 50, 55, 60, 40, 45, 45, 45, 30, 45, 45, 45, 45, 30, 30, 40, 40, 30, 25, 20, 15];
  // Samstag in km
  const LONG = [0, 5, 6, 7, 5, 8, 9, 10, 7, 10, 11, 12, 8, 9, 10, 11, 8, 10, 11, 12, 9, 12, 13, 14, 12, 9, 11, 15, 13, 17, 11, 6, 18];
  const LONGHOW = w =>
    w <= 4 ? 'zügig gehen, am Stück' :
    w <= 8 ? 'zügig gehen, mit Treppen oder kleinen Hügeln' :
    w <= 12 ? 'zügig gehen auf wechselndem Untergrund: Wald, Wiese, Hügel' :
    w === 13 ? 'im Wechsel 1 min traben, 4 min gehen' :
    w === 14 ? 'im Wechsel 2 min traben, 4 min gehen' :
    w <= 16 ? 'im Wechsel 2 min traben, 3 min gehen' :
    w <= 18 ? 'im Wechsel 3 min traben, 2 min gehen' :
    w <= 20 ? 'im Wechsel 4 min traben, 2 min gehen' :
    w <= 24 ? 'im Wechsel 5 min traben, 2 min gehen' :
    w === 25 ? 'locker, 5 min traben, 2 min gehen' :
    w === 27 ? '5 min traben, 2 min gehen. Alle 3 km eine Station: 8 Burpees und 20 s hängen am Spielplatz' :
    w === 26 ? 'locker wieder reinkommen: 5 min traben, 2 min gehen' :
    w === 28 ? 'am Strand oder im Sand, alle 2 km 10 Burpees' :
    w === 29 ? 'Generalprobe in Wettkampfkleidung, alle 3 km eine Station' :
    w === 30 ? '5 min traben, 2 min gehen, entspannt' : 'ganz locker';
  // Dienstag: [Text, Minuten gesamt]
  const RUN = [null,
    ['Zügig gehen im Park', 35], ['Zügig gehen im Park', 40], ['Zügig gehen im Park', 40], ['Gehen, entspannt', 30],
    ['Zügig gehen, mit 5 Treppen oder Hügeln', 45], ['Zügig gehen, mit 6 Treppen oder Hügeln', 45], ['Zügig gehen, mit 8 Treppen oder Hügeln', 50], ['Gehen, entspannt', 35],
    ['8 × 1 min traben, 2 min gehen', 34], ['10 × 1 min traben, 2 min gehen', 40], ['8 × 2 min traben, 2 min gehen', 42], ['6 × 2 min traben, 2 min gehen', 34],
    ['8 × 3 min traben, 2 min gehen', 50], ['7 × 4 min traben, 2 min gehen', 52], ['6 × 5 min traben, 2 min gehen', 52], ['4 × 4 min traben, 2 min gehen', 34],
    ['5 × 6 min traben, 2 min gehen', 50], ['4 × 8 min traben, 2 min gehen', 50], ['3 × 10 min traben, 2 min gehen', 46], ['3 × 7 min traben, 2 min gehen', 37],
    ['2 × 15 min traben, 3 min gehen', 46], ['20 min traben, 3 min gehen, 10 min traben', 43], ['30 min am Stück traben', 40], ['30 min am Stück traben', 40],
    ['20 min locker traben', 30], ['25 min locker traben', 35], ['8 × 1 min Treppe oder Hügel zügig hoch, runter gehen', 40], ['5 × 4 min zügig, 2 min gehen', 40], ['40 min locker traben', 50],
    ['4 × 3 min zügig, 2 min gehen', 30], ['20 min locker traben', 30], ['15 min locker traben, 3 kurze zügige Abschnitte', 25]
  ];

  /* ---------- Krafttraining je Phase ---------- */
  // Aufbau: Übung → Dosis (Text) abhängig von Woche
  function gym(w, slot) {
    const light = DELOAD.includes(w), P = phaseOf(add(GYM, (w - 1) * 7)).n;
    const S = n => light ? n - 1 : n;           // Entlastung: ein Satz weniger
    const dl = DLMAX[w] ? ', höchstens ' + DLMAX[w] + ' kg' : '';
    const e = (id, dose) => ({ id, dose });
    let title, list, circuit = 0;
    if (P === 1) {
      const n = w <= 2 ? 2 : S(3), sec = w <= 4 ? 20 : 30;
      if (slot === 'A') { title = 'Kraft A: Drücken und Beine'; list = [e('hinge', n + ' × 10, leicht'), e('brust', n + ' × 12–15'), e('rudern', n + ' × 12–15'), e('beinp', n + ' × 12–15'), e('dead', n + ' × 8 je Seite'), e('plank', n + ' × ' + sec + ' s')]; }
      if (slot === 'B') { title = 'Kraft B: Ziehen und Hüfte'; list = [e('lat', n + ' × 12–15'), e('fly', n + ' × 12–15'), e('beinb', n + ' × 12–15'), e('hip', n + ' × 15'), e('pallof', n + ' × 10 je Seite'), e('bird', n + ' × 8 je Seite')]; }
      if (slot === 'C') { title = 'Kraft C: Kreuzheben und Rücken'; list = [e('khhoch', n + ' × 8' + dl), e('brust', n + ' × 12'), e('rudern', n + ' × 12'), e('step', n + ' × 8 je Bein, ohne Gewicht'), e('ruecken', n + ' × 10'), e('farmer', n + ' × 30 m')]; }
    } else if (P === 2) {
      const n = S(3), h = 10 + Math.min(10, (w - 9) * 2);
      if (slot === 'A') { title = 'Kraft A: Kreuzheben und Drücken'; list = [e('khmitte', n + ' × 8' + dl), e('brust', n + ' × 10–12'), e('rudern', n + ' × 10–12'), e('seit', n + ' × 20–30 s je Seite'), e('hangs', n + ' × ' + h + ' s')]; }
      if (slot === 'B') { title = 'Kraft B: Beine und Ziehen'; list = [e('goblet', n + ' × 10'), e('lat', n + ' × 10–12'), e('fly', n + ' × 12'), e('hip', n + ' × 12'), e('pallof', n + ' × 12 je Seite')]; }
      if (slot === 'C') { title = 'Kraft C: Rücken und Griff'; list = [e('hinge', n + ' × 10'), e('step', n + ' × 10 je Bein'), e('brust', n + ' × 10'), e('ruecken', n + ' × 12'), e('farmer', n + ' × 40 m')]; if (w >= 13) list.push(e('burp1', n + ' × ' + (w === 13 ? 5 : w === 14 ? 6 : w === 15 ? 8 : 6))); }
    } else if (P === 3) {
      const n = S(4), m = S(3), b = { 17: 5, 18: 6, 19: 7, 20: 5, 21: 8, 22: 9, 23: 10, 24: 10, 25: 6 }[w], h = { 17: 10, 18: 12, 19: 15, 20: 10, 21: 18, 22: 20, 23: 25, 24: 25, 25: 15 }[w];
      if (slot === 'A') { title = 'Kraft A: Kreuzheben und Oberkörper'; list = [e('kh', n + ' × 6' + dl), e('brust', n + ' × 8–10'), e('rudern', m + ' × 8–10'), e('klimm', m + ' × 6–8'), e('seit', m + ' × 30–40 s je Seite')]; }
      if (slot === 'B') { title = 'Kraft B: Beine, Brust, Griff'; list = [e('ausfall', m + ' × 10 je Bein'), e('lat', n + ' × 8–10'), e('fly', m + ' × 12'), e('hip', m + ' × 10'), e('pallof', m + ' × 12 je Seite'), e('hang', m + ' × ' + h + ' s')]; }
      if (slot === 'C') { circuit = S(w <= 19 ? 3 : 4); title = 'Hindernis-Zirkel'; list = [e('step', '10 je Bein'), e('farmer', '40 m'), e('burp2', b + ' Wiederholungen'), e('baer', '10 m'), e('medball', '40 m'), e('hangs', h + ' s')]; }
    } else if (P === 4) {
      const n = S(3), b = { 26: 8, 27: 12, 28: 15, 29: 8 }[w], h = { 26: 25, 27: 30, 28: 30, 29: 35 }[w];
      if (slot === 'A') { title = 'Kraft A: Kreuzheben halten'; list = [e('kh', n + ' × 5' + dl), e('brust', n + ' × 8'), e('klimm', n + ' × 6–8'), e('rudern', n + ' × 8–10'), e('seit', n + ' × 40 s je Seite')]; }
      if (slot === 'B') { title = 'Kraft B: Beine, Rücken, Griff'; list = [e('ausfall', n + ' × 10 je Bein'), e('lat', n + ' × 8'), e('fly', n + ' × 12'), e('ruecken', n + ' × 12'), e('pallof', n + ' × 12 je Seite'), e('hang', n + ' × ' + h + ' s')]; }
      if (slot === 'C') { circuit = w === 29 ? 2 : light ? 3 : 4; title = 'XLETIX-Zirkel'; list = [e('step', '12 je Bein'), e('farmer', '50 m'), e('burp2', w === 28 ? 'Runde 1: 15 am Stück, danach je 8' : b + ' Wiederholungen'), e('baer', '15 m'), e('medball', '60 m'), e('hang', h + ' s')]; }
    } else {
      if (w === 30) {
        if (slot === 'A') { title = 'Kraft A, reduziert'; list = [e('kh', '2 × 5' + dl), e('brust', '2 × 8'), e('klimm', '2 × 6'), e('rudern', '2 × 8'), e('seit', '2 × 30 s je Seite')]; }
        if (slot === 'B') { title = 'Kraft B, reduziert'; list = [e('ausfall', '2 × 8 je Bein'), e('lat', '2 × 8'), e('fly', '2 × 12'), e('ruecken', '2 × 10'), e('hang', '2 × 30 s')]; }
        if (slot === 'C') { circuit = 2; title = 'XLETIX-Zirkel, reduziert'; list = [e('step', '10 je Bein'), e('farmer', '40 m'), e('burp2', '10 Wiederholungen'), e('baer', '10 m'), e('hang', '25 s')]; }
      } else if (w === 31) {
        if (slot === 'A') { title = 'Kraft A, leicht'; list = [e('khmitte', '2 × 5' + dl), e('brust', '2 × 8, leicht'), e('rudern', '2 × 10, leicht'), e('bird', '2 × 8 je Seite')]; }
        if (slot === 'B') { title = 'Kraft B, leicht'; list = [e('goblet', '2 × 8, leicht'), e('lat', '2 × 10, leicht'), e('fly', '2 × 12, leicht'), e('hang', '2 × 20 s')]; }
        if (slot === 'C') { title = 'Letzter kurzer Zirkel'; circuit = 2; list = [e('step', '8 je Bein'), e('burp2', '5 Wiederholungen'), e('baer', '10 m'), e('hang', '15 s')]; }
      } else if (slot === 'A') { title = 'Letzte Einheit im Studio, sehr leicht'; list = [e('brust', '2 × 10, leicht'), e('rudern', '2 × 10, leicht'), e('fly', '2 × 12, leicht'), e('bird', '2 × 8 je Seite')]; }
    }
    const cardio = slot === 'C' && P >= 3 ? (light || P === 5 ? 15 : 20) : CARDIO[w];
    // Dauer: Aufwärmen 10, je Übung etwa 7–9 min, Zirkelrunde 8 min
    const setCount = l => l.reduce((a, x) => a + (parseInt(x.dose, 10) || 2), 0);
    const work = circuit ? circuit * 10 : Math.round(setCount(list) * 2.6 / 5) * 5;
    return { title, list, circuit, cardio, light, dur: 10 + work + cardio };
  }

  /* ---------- Einmalige Aufgaben ---------- */
  const EXTRA = {
    '2027-01-01': ['XLETIX-Ticket prüfen: Norddeutschland, Samstag 11.9., Distanz X-Treme (18 km)'],
    '2027-01-04': ['Arzttermin ausmachen: Freigabe für Training, Belastungs-EKG ansprechen, Bandscheibe L4/L5','Im selben Anruf vor dem Start klären: Passen die Blutdrucktabletten zur Diät, passen die Nierenwerte zu 200 g Eiweiß?'],
    '2027-01-08': ['Tattoo-Termin. Danach nur ruhig gehen, nicht schwitzen'],
    '2027-01-22': ['Bis heute: Arztgespräch erledigt?'],
    '2027-01-23': ['Laufschuhe im Fachgeschäft kaufen, Gewicht und Bandscheibe ansagen'],
    '2027-01-29': ['Im Studio eine Geräte-Einweisung für Montag, 1.2. ausmachen'],
    '2027-01-30': ['Prüfen: Ist das Tattoo komplett abgeheilt? Sonst Studio-Start verschieben'],
    '2027-01-31': ['Sporttasche packen, Startfoto machen'],
    '2027-02-05': ['Kreuzheben heute von einem Trainer im Studio ansehen lassen'],
    '2027-02-15': ['Neuen Essensplan ab 1.3. mit Claude planen'],
    '2027-04-12': ['Neuen Essensplan ab 26.4. mit Claude planen'],
    '2027-06-07': ['Neuen Essensplan ab 21.6. mit Claude planen'],
    '2027-08-02': ['Essensplan für die Wettkampfwochen ab 16.8. mit Claude planen'],
    '2027-03-22': ['Arzt: Blutdruckwerte zeigen, Tabletten prüfen lassen'],
    '2027-03-27': ['Vergleichsfoto machen'],
    '2027-05-17': ['Arzt: Blutdruckwerte zeigen, Tabletten prüfen lassen'],
    '2027-05-24': ['Kreuzheben vom Boden beim ersten Mal von einem Trainer ansehen lassen'],
    '2027-06-05': ['Trailschuhe mit grobem Profil kaufen und ab jetzt samstags einlaufen'],
    '2027-07-05': ['Arzt: Blutdruckwerte zeigen, Start bei XLETIX und kaltes Wasser ansprechen'],
    '2027-08-14': ['Wenn möglich direkt in Grömitz oder an der Ostsee trainieren'],
    '2027-08-21': ['Kleidung, Schuhe, Frühstück und Verpflegung genau wie am Wettkampftag testen'],
    '2027-08-24': ['Startest du im Team? Laut Veranstalter bis 18 Tage vorher anlegen, also bis heute'],
    '2027-09-09': ['Tasche packen: Startunterlagen, Ausweis, Wechselkleidung, Handtuch, Tabletten'],
    '2027-09-10': ['Anreise nach Grömitz, früh essen, früh schlafen']
  };
  const HOLIDAY = { '2027-01-01': 'Neujahr', '2027-03-26': 'Karfreitag', '2027-03-28': 'Ostersonntag', '2027-03-29': 'Ostermontag', '2027-05-01': 'Tag der Arbeit', '2027-05-06': 'Christi Himmelfahrt', '2027-05-16': 'Pfingstsonntag', '2027-05-17': 'Pfingstmontag' };

  /* ---------- Meilensteine ---------- */
  const MILES = [
    ['2027-01-31', '15.000 Schritte am Tag geschafft'],
    ['2027-02-01', 'Erster Tag im Studio'],
    ['2027-03-20', '10 km zügig gehen am Stück'],
    ['2027-03-29', 'Ab heute neue Übungen, dienstags wird getrabt'],
    ['2027-04-17', '12 km gehen, so lang wie die mittlere XLETIX-Distanz'],
    ['2027-05-24', 'Ab heute Kreuzheben vom Boden, freitags Hindernis-Zirkel'],
    ['2027-07-06', '30 Minuten am Stück traben'],
    ['2027-07-10', '14 km im Wechsel aus Traben und Gehen'],
    ['2027-07-26', 'Ab heute XLETIX-Zirkel, Treppen und Sand'],
    ['2027-08-13', '15 Burpees am Stück'],
    ['2027-08-21', 'Generalprobe, 17 km mit Stationen'],
    ['2027-08-23', 'Ab heute weniger Umfang, mehr Erholung'],
    ['2027-09-11', 'XLETIX Grömitz, 18 km und 35 Hindernisse']
  ];

  /* ---------- Schritte ---------- */
  function steps(s) {
    if (s <= '2027-01-03') return 4000;
    if (s <= '2027-01-07') return 8000;
    if (s <= '2027-01-10') return 6000;
    if (s <= '2027-01-17') return 10000;
    if (s <= '2027-01-24') return 12500;
    if (s <= '2027-01-31') return 15000;
    const d = wd(s);
    if (s <= '2027-02-28') return d === 6 ? 8000 : [0, 2, 4].includes(d) ? 10000 : 15000;
    if (s === RACE) return 0;
    if (s >= '2027-09-06') return 6000;
    if (s >= '2027-08-23') return 8000;
    return d === 6 ? 8000 : 10000;
  }

  /* ---------- Ein Tag ---------- */
  // wedding: 'JJJJ-MM-TT' oder ''
  function day(s, wedding) {
    if (s < START || s > END) return null;
    const ph = phaseOf(s), d = wd(s), w = s >= GYM ? Math.floor(diff(GYM, s) / 7) + 1 : 0;
    const o = { date: s, phase: ph, week: w, wd: d, type: 'ruhe', title: 'Ruhetag', dur: 0, note: '', morning: null, warm: null, ex: [], circuit: 0, cardio: '', run: '', list: [], extra: (EXTRA[s] || []).slice(), steps: steps(s), measure: d === 0 && s >= '2027-01-04', rr: s >= '2027-01-04' && (d === 0 || s <= '2027-01-17'), light: DELOAD.includes(w), holiday: HOLIDAY[s] || '' };
    const band = () => { const b = BANDDAY[d]; if (b !== null) o.morning = { title: 'Bänder: ' + BAND[b][0], items: BAND[b][1] }; };

    if (s === RACE) {
      o.type = 'event'; o.title = 'XLETIX Grömitz'; o.dur = 300;
      o.note = 'Dein Ziel ist ankommen, nicht die Zeit. Die ersten 3 km bewusst langsam.';
      o.list = ['Frühstück etwa 3 Stunden vor dem Start, nur Erprobtes', 'Blutdrucktablette so nehmen, wie mit dem Arzt besprochen', '10 min warm gehen, Hüfte und Schultern mobilisieren', 'Rhythmus: 5 min traben, 2 min gehen. Im tiefen Sand gehen', 'Nie von oben abspringen: hinsetzen, umdrehen, herunterlassen', 'Hindernis unsicher? Auslassen und 15 Burpees Schritt für Schritt', 'An jeder Station trinken'];
      return o;
    }
    if (s === END) { o.title = 'Geschafft. Erholen'; o.note = '30 min locker spazieren, viel trinken, gut essen. Danach eine Woche nur Bewegung nach Gefühl.'; return o; }

    /* Januar */
    if (!w) {
      o.type = 'schritte'; o.title = 'Schritte sammeln';
      if (s <= '2027-01-03') { o.type = 'ruhe'; o.title = 'Auskurieren'; o.note = 'Nur kurze Spaziergänge und nur ohne Fieber. Erst gesund werden, dann steigern.'; }
      else if (s <= '2027-01-07') o.note = 'Aufteilen: morgens, Mittagspause, abends. Noch erkältet? Dann bei 4.000 bleiben.';
      else if (s === '2027-01-08') { o.type = 'event'; o.title = 'Tattoo-Termin'; o.note = 'Vorher normal essen und trinken. Danach ruhig bleiben.'; }
      else if (s <= '2027-01-10') { o.title = 'Ruhig gehen'; o.note = 'Frisches Tattoo: nicht schwitzen, nichts Enges darüber, keine Dehnung auf der Stelle.'; }
      else if (s <= '2027-01-17') o.note = 'Gemütliches Tempo, damit du kaum schwitzt. Walkingpad geht nur, wenn dir darauf nicht schwindelig wird.';
      else if (s <= '2027-01-24') o.note = 'Zwei bis drei Runden über den Tag verteilt. Schmerzen Schienbein oder Ferse, eine Woche auf dieser Stufe bleiben.';
      else { o.note = 'Zielwoche: 15.000 Schritte, verteilt auf drei Runden.'; band(); if (o.morning) o.morning.title += ', sanft und ohne Zug auf das Tattoo'; }
      return o;
    }

    /* Hochzeitswoche */
    if (wedding && monday(wedding) === monday(s)) {
      o.light = true; o.extra = o.extra.filter(x => !/Kreuzheben/.test(x));
      if (s === wedding) { o.type = 'event'; o.title = 'Eure Hochzeit'; o.note = 'Heute nur feiern. Kein Training, kein schlechtes Gewissen.'; o.steps = 0; o.measure = o.rr = false; return o; }
      if (s > wedding || s === add(wedding, -1) || ![0, 1, 2].includes(d)) { o.title = 'Frei, Hochzeitswoche'; o.steps = 6000; o.note = 'Kein Pflichtprogramm. Spazieren, wenn es guttut.'; o.measure = o.rr = false; return o; }
      band();
      if (d === 1) { o.type = 'lauf'; o.title = 'Locker traben und gehen'; o.run = '25 min, ganz entspannt'; o.dur = 25; o.move = 'traben'; o.note = 'Hochzeitswoche: nichts Neues ausprobieren, nichts Schweres.'; return o; }
      o.type = 'gym'; o.title = 'Hochzeitswoche: kurz und leicht'; o.dur = 55; o.warm = '10 min Crosstrainer'; o.cardio = '20 min Crosstrainer oder Rad, locker';
      o.ex = (d === 0 ? [['brust', '2 × 12, leicht'], ['rudern', '2 × 12, leicht'], ['bird', '2 × 8 je Seite']] : [['lat', '2 × 12, leicht'], ['fly', '2 × 12, leicht'], ['pallof', '2 × 10 je Seite']]).map(([id, dose]) => ({ id, dose }));
      o.note = 'Kein Kreuzheben, kein Muskelkater vor dem großen Tag.'; return o;
    }

    band();
    if (d === 0 || d === 2 || d === 4) {
      if (w === 32 && d === 2) { o.title = 'Ruhetag'; o.note = 'Beine hochlegen, viel trinken.'; o.steps = 6000; return o; }
      if (w === 32 && d === 4) { o.title = 'Anreise und Ruhe'; o.morning = null; o.note = '20 min spazieren am Strand, Strecke ansehen.'; return o; }
      const g = gym(w, d === 0 ? 'A' : d === 2 ? 'B' : 'C');
      o.type = 'gym'; o.title = g.title; o.ex = g.list; o.circuit = g.circuit; o.dur = g.dur;
      o.warm = '10 min Crosstrainer' + (o.ex.some(x => /^kh/.test(x.id)) ? ', dann 2 leichte Sätze Kreuzheben' : '');
      const dev = w <= 8 ? 'Crosstrainer oder Rad' : 'Crosstrainer, Rad oder Stepper';
      o.cardio = g.cardio + ' min ' + dev;
      o.note = g.light ? 'Entlastungswoche: ein Satz weniger und rund 10 bis 20 % leichter. Das gehört zum Plan, hier wirst du stärker.' :
        w <= 2 ? 'Gewicht so wählen, dass du am Satzende noch 4 Wiederholungen schaffen würdest.' :
        ph.n <= 2 ? 'Gewicht so wählen, dass noch 3 Wiederholungen möglich wären. Klappt alles sauber, nächstes Mal eine kleine Stufe mehr.' :
        w === 26 ? 'Erste Woche nach der Hochzeit: bewusst eine Stufe leichter einsteigen.' : ph.n <= 4 ? 'Hör 2 Wiederholungen vor dem Limit auf. Kreuzheben nie bis zum Anschlag.' : 'Form halten, nicht mehr aufbauen. Du sollst frischer rausgehen, als du reinkommst.';
      if (g.circuit) o.note = g.circuit + ' Runden, zwischen den Übungen kurz durchatmen, nach jeder Runde 2 min Pause. ' + (g.light ? 'Entlastungswoche: locker bleiben.' : w === 29 ? 'Morgen ist Generalprobe, heute nur locker.' : 'Sauber geht vor schnell.');
      if (o.holiday) o.note += ' Feiertag: Öffnungszeiten vom Studio vorher prüfen.';
    } else if (d === 1) {
      o.type = 'lauf'; o.title = w <= 8 ? 'Gehen im Park' : w === 27 ? 'Treppen und Hügel' : 'Traben im Park';
      o.run = RUN[w][0]; o.dur = RUN[w][1]; o.move = w <= 8 || w === 27 ? 'gehen' : 'traben';
      o.note = w <= 8 ? 'Etwas außer Atem, aber reden geht noch.' : 'Mit 5 min Gehen beginnen und enden. So langsam traben, dass du dich unterhalten könntest. Knie oder Schienbein melden sich? Dann gleiche Dauer auf dem Crosstrainer.';
    } else if (d === 5) {
      o.type = 'lang'; const km = LONG[w]; const kmh = w <= 12 ? 5.3 : w <= 24 ? 5.8 : 5.5;
      o.title = km + ' km ' + (w <= 12 ? 'zügig gehen' : w === 29 ? 'Generalprobe' : 'lang und langsam'); o.km = km;
      o.run = km + ' km, ' + LONGHOW(w); o.move = w <= 12 ? 'gehen' : 'traben'; if (km >= 8 && s > '2027-02-28') o.steps = 0; o.dur = Math.round(km / kmh * 12) * 5;
      o.note = km >= 10 ? 'Wasser mitnehmen und unterwegs trinken. Tempo ist egal, Zeit auf den Beinen zählt.' : 'Die Schritte unterwegs zählen auf dein Tagesziel.';
    } else if (d === 6) {
      o.title = 'Ruhetag mit Dehnen'; o.dur = 20; o.evening = { title: 'Langes Dehnen, 15–20 min', items: STRETCH }; o.note = 'Spaziergang, Schlaf, Essen vorbereiten.';
    } else {
      o.title = w <= 4 ? 'Nur Schritte, sonst Pause' : 'Ruhetag'; o.note = 'Kein Studio. Heute werden Muskeln, Sehnen und Bandscheibe fester.';
      if (s === '2027-09-09') o.note = '15 min dehnen, dann packen.';
    }
    return o;
  }

  const all = wedding => { const r = []; for (let s = START; s <= END; s = add(s, 1)) r.push(day(s, wedding)); return r; };
  return { D, K, add, diff, wd, monday, START, GYM, RACE, END, PHASES, phaseOf, EX, LONG, DELOAD, MILES, HOLIDAY, day, all };
})();
if (typeof module !== 'undefined') module.exports = PLAN;
