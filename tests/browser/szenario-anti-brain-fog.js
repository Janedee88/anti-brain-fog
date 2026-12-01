// Durchlauf von Anti Brain Fog (anti-brain-fog.html): alle fünf Spiele spielen, Ergebnis, Info-Karten, Verlauf mit Diagramm und Notiz.
// Wird vom Prüfwerkzeug (harness.swift) als Rumpf einer async-Funktion ausgeführt und gibt einen Bericht zurück.
const warte = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const bericht = [];
const pruefe = (name, bedingung, info) => bericht.push((bedingung ? 'OK      ' : 'FEHLER  ') + name + (bedingung ? '' : '  →  ' + (info ?? '')));
const klick = ziel => { const el = typeof ziel === 'string' ? $(ziel) : ziel; if (!el) throw new Error('nicht gefunden: ' + ziel); el.click(); };
const bis = async (bedingung, name, maxMs = 8000) => { const start = Date.now(); while (!bedingung()) { if (Date.now() - start > maxMs) throw new Error('Zeit abgelaufen: ' + name); await warte(30); } };
const ergebnisse = () => JSON.parse(localStorage.getItem('anti-brain-fog.ergebnisse.v1') || '[]');
const bild = name => webkit.messageHandlers.bild.postMessage(name);
const prefix = innerWidth < 600 ? 'm' : 'd';
const wert = text => Function('return ' + text.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'))();

// Sprung vom Ergebnis zurück zu den Spielen einer Etappe
const zumSpiel = async (schluessel) => { await bis(() => $(`[data-spiel=${schluessel}]`), 'Spiel ' + schluessel); klick(`[data-spiel=${schluessel}]`); };

// Ziffern über das Zahlenfeld eingeben
const eingeben = async text => { for (const z of String(text)) klick(`.taste[data-z="${z}"]`); };

async function kopfrechnen(fehlerBeiNr = 0) {
  for (let i = 1; i <= 20; i++) {
    await bis(() => $('#nummer')?.textContent.includes(`Aufgabe ${i} von`), 'Aufgabe ' + i);
    const loesung = wert($('#aufgabe').textContent);
    await eingeben(i === fehlerBeiNr ? loesung + 1 : loesung);
    klick('.taste.ok');
    await warte(i === fehlerBeiNr ? 1050 : 220);
  }
  await bis(() => $('.ergebnis'), 'Ergebnis Kopfrechnen');
}

try {
  await warte(1500);
  pruefe('Start ohne Fehler', window.__fehler.length === 0, window.__fehler.join('; '));
  pruefe('Vier Stufen als Liste mit Sternen und Nummer', $$('.etappe b').map(b => b.textContent).join(',') === 'Stufe 1,Stufe 2,Stufe 3,Stufe 4' && $$('.etappe .grad-sterne').map(b => b.textContent).join(',') === '★,★★,★★★,★★★★', $$('.etappe b').map(b => b.textContent).join(','));
  pruefe('Schach lernen und Verlauf stehen unter den Etappen', !!$('[data-aktion=menue]') && !!$('[data-aktion=verlauf]'));
  pruefe('Kleiner Hack als leise Zeile', !!$('.hack') && $('.hack').textContent.length > 10);
  const hackAlt = $('.hack').textContent; klick('.hack'); pruefe('Antippen zeigt den nächsten Hack', $('.hack').textContent !== hackAlt);
  pruefe('Nebel-Landschaft mit vier Ebenen und Sonne', $$('.landschaft svg.ebene').length === 4 && !!$('.landschaft .sonne'));
  const sicht0 = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--klarheit'));
  pruefe('Zu Beginn des Tages liegt Nebel (Klarheit 0,12) und die Sicht steht auf der Startseite', sicht0 === 0.12 && $('.sicht')?.textContent.includes('12 %'), sicht0 + ' / ' + $('.sicht')?.textContent);
  await bild(prefix + 'A0-nebel');
  await bild(prefix + 'A1-front');

  // Pfeiltasten: erste Taste springt auf die erste Kachel, das Rätsel des Tages
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); await warte(100);
  pruefe('Pfeiltaste bewegt den Fokus auf das Rätsel des Tages', document.activeElement?.classList.contains('tagesraetsel'), document.activeElement?.className);

  // Alle vier Stufen zeigen sieben Spiele
  for (const s of ['leicht', 'mittel', 'schwer', 'profi']) {
    klick(`[data-stufe=${s}]`); await warte(200);
    pruefe(`Stufe ${s}: sieben Spiele und Info-Karten`, $$('[data-aktion=spielstart]').length === 7 && !!$('.info-spur'), $$('[data-aktion=spielstart]').length);
    klick('[data-aktion=front]'); await warte(150);
  }
  klick('[data-stufe=leicht]'); await warte(300);
  await bild(prefix + 'A2-etappe');
  const z0 = $('.info-zaehler').textContent;
  klick('.info-pfeil[data-richtung="1"]'); await warte(900);
  pruefe('Info-Karten: Pfeil blättert weiter, Zähler und Punkte folgen', $('.info-zaehler').textContent !== z0 && $$('.info-punkt.aktiv').length === 1 && $$('.info-punkt')[1].classList.contains('aktiv'), $('.info-zaehler').textContent);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await warte(900);
  pruefe('Info-Karten: Pfeiltaste → blättert weiter', $$('.info-punkt')[2].classList.contains('aktiv'), $('.info-zaehler').textContent);
  await bild(prefix + 'A3-info');

  // --- Kopfrechnen, eine bewusst falsche Antwort
  await zumSpiel('kopfrechnen'); await warte(300);
  await bild(prefix + 'B1-kopfrechnen');
  await kopfrechnen(3);
  let e = ergebnisse().at(-1);
  pruefe('Kopfrechnen: Ergebnis gespeichert (1 Fehler, 5 s Strafe)', e?.spiel === 'kopfrechnen' && e.fehler === 1 && e.strafMs === 5000 && e.gesamtMs === e.dauerMs + 5000 && e.stufe === 'leicht', JSON.stringify(e));
  pruefe('Kopfrechnen: Ergebnis-Seite mit Bewertung, Info und drei Knöpfen', !!$('.ergebnis .bewertung') && !!$('.info-spur') && $$('.row-knoepfe .btn').length === 3);
  await bild(prefix + 'B2-ergebnis');
  pruefe('Nach der ersten Runde ist die Sicht klarer', parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--klarheit')) > sicht0, getComputedStyle(document.documentElement).getPropertyValue('--klarheit'));
  klick('[data-aktion=spiele]'); await warte(300);

  // --- Farbwörter
  const FARBEN = { 'rgb(212, 83, 63)': 'rot', 'rgb(58, 120, 216)': 'blau', 'rgb(46, 158, 107)': 'gruen' };
  await zumSpiel('farbwoerter'); await warte(300);
  await bild(prefix + 'C1-farbwoerter');
  for (let i = 1; i <= 20; i++) {
    await bis(() => $('#nummer')?.textContent.includes(`Wort ${i} von`), 'Wort ' + i);
    const richtig = FARBEN[getComputedStyle($('#farbwort')).color];
    if (!richtig) throw new Error('Farbe nicht erkannt: ' + getComputedStyle($('#farbwort')).color);
    const waehle = i === 3 ? $$('.farb-knopf').find(k => k.dataset.farbe !== richtig).dataset.farbe : richtig;
    klick(`[data-farbe=${waehle}]`); await warte(i === 3 ? 950 : 180);
  }
  await bis(() => $('.ergebnis'), 'Ergebnis Farbwörter');
  e = ergebnisse().at(-1);
  pruefe('Farbwörter: Ergebnis (1 Fehler, 3 s Strafe)', e?.spiel === 'farbwoerter' && e.fehler === 1 && e.strafMs === 3000, JSON.stringify(e));
  klick('[data-aktion=spiele]'); await warte(300);

  // --- Zahlen merken: eine Folge richtig, dann dreimal falsch
  const lesen = async () => {
    const z = [];
    const beobachter = new MutationObserver(() => { const t = $('#zahl')?.textContent.trim(); if (t) z.push(t); });
    beobachter.observe($('#zahl'), { childList: true, characterData: true, subtree: true });
    await bis(() => $('#tasten').classList.contains('aus'), 'Folge beginnt', 6000);
    await bis(() => !$('#tasten').classList.contains('aus'), 'Eingabe beginnt', 20000);
    beobachter.disconnect();
    return z;
  };
  await zumSpiel('zahlen-merken'); await warte(100);
  let folge = await lesen();
  pruefe('Zahlen merken: Folge mit 3 Ziffern gezeigt', folge.length === 3, folge.join(''));
  await bild(prefix + 'D1-zahlen-eingabe');
  // Vertippt bei der letzten Ziffer: nichts wird von selbst geprüft, ⌫ löscht, dann ✓
  await eingeben(folge.slice(0, -1).join('') + ((Number(folge.at(-1)) + 1) % 10)); await warte(400);
  pruefe('Zahlen merken: nach der letzten Ziffer wird nicht von selbst geprüft', !$('#slots').classList.contains('falsch') && !$('[data-aktion=pruefen]').disabled);
  klick('[data-aktion=loeschen]');
  pruefe('Zahlen merken: ⌫ löscht die letzte Ziffer, ✓ ist wieder aus', $$('#slots span').filter(s => s.textContent).length === 2 && $('[data-aktion=pruefen]').disabled);
  await eingeben(folge.at(-1)); klick('[data-aktion=pruefen]'); await warte(1200);
  pruefe('Zahlen merken: richtige Eingabe wird erkannt', !$('#info')?.textContent.includes('wäre gewesen') && $('#leben').textContent.startsWith('●●●'), $('#leben')?.textContent);
  for (let versuch = 1; versuch <= 3; versuch++) {
    folge = await lesen();
    await eingeben(folge.map(z => (Number(z) + 1) % 10).join('')); klick('[data-aktion=pruefen]'); await warte(versuch < 3 ? 2300 : 600);
  }
  await bis(() => $('.ergebnis'), 'Ergebnis Zahlen merken', 8000);
  e = ergebnisse().at(-1);
  pruefe('Zahlen merken: Ergebnis (längste Folge 3, 3 Fehler)', e?.spiel === 'zahlen-merken' && e.wert === 3 && e.fehler === 3, JSON.stringify(e));
  klick('[data-aktion=spiele]'); await warte(300);

  // --- Blitz-Erkennen: Symbol beim Aufblitzen merken und wählen
  // Jeder Blitz wird einzeln mitgezählt, damit der Test unabhängig vom Timing der Runde bleibt
  const blitze = [];
  let imBlitz = false;
  const beob = new MutationObserver(() => {
    const jetzt = !!$('#buehne')?.classList.contains('blitz');
    if (jetzt && !imBlitz) blitze.push($$('#buehne .belegt').map(s => s.textContent.trim()));
    imBlitz = jetzt;
  });
  beob.observe(document.body, { attributes: true, childList: true, subtree: true });
  await zumSpiel('blitz-erkennen'); await warte(200);
  for (let i = 1; i <= 20; i++) {
    await bis(() => blitze.length >= i && !$('#optionen').classList.contains('aus'), 'Blitz ' + i, 12000);
    if (i === 1) await bild(prefix + 'E1-blitz-auswahl');
    klick($$('.symbol-knopf').find(k => k.textContent.trim() === blitze[i - 1][0])); await warte(800);
  }
  beob.disconnect();
  await bis(() => $('.ergebnis'), 'Ergebnis Blitz');
  e = ergebnisse().at(-1);
  pruefe('Blitz-Erkennen: Ergebnis mit 20 Treffern und kurzer Schwelle', e?.spiel === 'blitz-erkennen' && e.treffer === 20 && e.wert >= 50 && e.wert < 700, JSON.stringify(e));
  klick('[data-aktion=spiele]'); await warte(300);

  // --- Kopfrechnen ein zweites Mal, ohne Fehler: Verlauf braucht zwei Runden
  await zumSpiel('kopfrechnen'); await warte(300);
  await kopfrechnen(0);
  pruefe('Zweite Runde Kopfrechnen ohne Fehler', ergebnisse().at(-1).fehler === 0 && ergebnisse().length === 5, ergebnisse().length);
  klick('[data-aktion=stufen]'); await warte(300);

  // --- Schach lernen: Zugfelder bestimmen
  klick('[data-spiel=schach-lernen]'); await warte(300);
  pruefe('Schach: eigenes Menü mit vier Stufen und Info-Karten', $$('[data-aktion=stufe]').length === 4 && !!$('.info-spur'));
  pruefe('Schach: ein Beispiel-Knopf pro Figur', $$('.figur-knopf').length === 6);
  klick('[data-figur-beispiel=dame]'); await warte(300);
  pruefe('Schach: Beispiel der Dame zeigt 27 Zielfelder', !!$('dialog.figur-beispiel[open]') && $$('.fb-feld.fb-ziel').length === 27, $$('.fb-feld.fb-ziel').length);
  klick('[data-fb=weiter]'); await warte(200);
  pruefe('Schach: zweites Beispiel mit zwei Figuren zum Schlagen', $$('.fb-feld.fb-schlag').length === 2);
  klick('[data-fb=weiter]'); await warte(200);
  pruefe('Schach: „Fertig“ schließt das Beispiel', !$('dialog'));
  klick('[data-stufe=leicht]'); await warte(500);
  const { zuege } = await import('/src/schach-lernen/domain/zuege.js');
  const NAMEN = { 'Turm': 'turm', 'Läufer': 'laeufer', 'Dame': 'dame', 'König': 'koenig', 'Springer': 'springer', 'Bauer': 'bauer' };
  // Liest das Brett und rechnet die Felder aus, auf die die Figur der Aufgabe ziehen darf
  const bewegenLoesung = () => {
    const figur = NAMEN[$('#frage b').textContent];
    const von = $('.feld.start').dataset.feld;
    const brett = new Map();
    $$('.feld').forEach(f => { const fig = f.querySelector('.figur'); if (fig && f.dataset.feld !== von) brett.set(f.dataset.feld, { figur: NAMEN[f.getAttribute('aria-label').split(' ').at(-1)], farbe: fig.classList.contains('weiss') ? 'weiss' : 'schwarz' }); });
    return { figur, von, ziele: zuege(figur, von, brett) };
  };
  for (let i = 1; i <= 8; i++) {
    await bis(() => $('#nummer')?.textContent.includes(`Aufgabe ${i} von`), 'Schach ' + i);
    const { figur, von, ziele } = bewegenLoesung();
    if (i === 1) {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await warte(100);
      pruefe('Schach: Pfeiltaste zeigt den Cursor', !!$('.feld.cursor'));
      klick('#lampe'); pruefe('Schach: Tipp-Knopf zeigt Text', $('#tipp').textContent.length > 10);
      klick('#regel'); await warte(200);
      pruefe('Schach: Beispiel-Knopf zeigt die Figur der Aufgabe', $$('dialog').length === 1 && $('dialog.figur-beispiel')?.getAttribute('aria-label').includes($('#frage b').textContent));
      $('dialog.figur-beispiel').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      pruefe('Schach: Enter im Beispiel prüft die Aufgabe nicht', $('#weiter').dataset.aktion === 'pruefen');
      $('dialog.figur-beispiel').close(); await warte(100);
      await bild(prefix + 'F1-schach');
    }
    ziele.forEach(z => klick(`[data-feld=${z}]`));
    if (i === 2) { const falsch = $$('.feld').find(f => !ziele.includes(f.dataset.feld) && f.dataset.feld !== von); klick(falsch); }
    klick('#weiter'); await warte(250);
    if (i === 2) { pruefe('Schach: falsche Antwort wird markiert', !!$('.feld.falsch') && $('#tipp').classList.contains('falsch')); await bild(prefix + 'F2-schach-falsch'); }
    else pruefe('Schach ' + i + ': richtig erkannt (' + figur + ')', $('#tipp').textContent.includes('Richtig'), $('#tipp').textContent);
    if (i === 8) pruefe('Schach: nach der letzten Aufgabe geht es zum Üben des Fehlers', $('#weiter').textContent.includes('Fehler'), $('#weiter').textContent);
    klick('#weiter'); await warte(200);
  }
  await bis(() => $('#nummer')?.textContent.includes('Nochmal 1 von 1'), 'Wiederholung des Fehlers');
  pruefe('Schach: der Fehler kommt am Ende noch einmal', true);
  bewegenLoesung().ziele.forEach(z => klick(`[data-feld=${z}]`));
  klick('#weiter'); await warte(200);
  klick('#weiter');
  await bis(() => $('.ergebnis'), 'Ergebnis Schach');
  e = ergebnisse().at(-1);
  pruefe('Schach: Ergebnis 7 von 8 (die Wiederholung zählt nicht)', e?.spiel === 'schach-lernen' && e.wert === 7 && e.anzahl === 8, JSON.stringify(e));
  const karten = JSON.parse(localStorage.getItem('karteikarten.entwurf') || '{}').karten ?? [];
  pruefe('Schach: der Fehler ist jetzt eine Karteikarte', karten.some(k => k.schach && k.kategorieId === 'schach') && !!$('.karten-hinweis'), JSON.stringify(karten.map(k => k.frage)));
  klick('[data-aktion=spiele]'); await warte(300);

  // --- Kassensturz: Geld-Rechnung, Einkäufe und eine Runde mit einem bewussten Fehler
  const geld = await import('/src/kassensturz/domain/geld.js');
  pruefe('Kassensturz: Eingabe wird zu Cent', geld.alsCent('12,2') === 1220 && geld.alsCent('12') === 1200 && geld.alsCent('0,05') === 5 && geld.alsCent('7.5') === 750 && geld.alsCent('1,234') === null && geld.alsCent('') === null);
  pruefe('Kassensturz: Beträge wie an der Kasse', geld.euro(249) === '2,49 €' && geld.euro(300) === '3 €' && geld.euro(5) === '0,05 €' && geld.euro(1220) === '12,20 €');
  const { erzeugeEinkaeufe } = await import('/src/kassensturz/domain/einkauf.js');
  const stimmig = ['leicht', 'mittel', 'schwer', 'profi'].every(st => erzeugeEinkaeufe(st, 400).every(a => {
    const summe = a.posten.reduce((x, p) => x + p.cent, 0);
    return a.art === 'summe' ? a.ergebnis === summe : a.schein > summe && a.ergebnis === a.schein - summe && a.frage.includes(`${a.schein / 100} €`);
  }));
  pruefe('Kassensturz: 1.600 zufällige Einkäufe rechnen richtig, Rückgeld immer positiv', stimmig);
  const leichtePreise = erzeugeEinkaeufe('leicht', 200).every(a => a.posten.length === 2 && a.posten.every(p => p.cent % 100 === 0));
  pruefe('Kassensturz: Stufe 1 hat zwei Artikel mit glatten Euro-Preisen', leichtePreise);

  klick('[data-stufe=leicht]'); await warte(300);
  await zumSpiel('kassensturz'); await warte(300);
  pruefe('Kassensturz Stufe 1: erst ein Fenster mit Tipps zum schnelleren Rechnen', !!$('.tipp-fenster') && $$('.tipp-fenster li').length === 4 && !$('.bon'), $$('.tipp-fenster li').length);
  await bild(prefix + 'K0-kasse-tipps');
  klick('[data-aktion=kasse-start]'); await warte(300);
  pruefe('Kassensturz: nach „Los geht’s“ erscheint der Kassenbon mit Zahlenfeld und Komma', !!$('.bon') && $$('.bon-zeile').length >= 2 && !!$('[data-aktion=komma]') && $('#nummer').textContent === 'Einkauf 1 von 10');
  pruefe('Kassensturz: alle 13 Tasten sind sichtbar, auch ✓', $$('.tastenfeld .taste').length === 13 && $$('.tastenfeld .taste').every(t => t.getBoundingClientRect().height > 40), $$('.tastenfeld .taste').filter(t => !t.getBoundingClientRect().height).map(t => t.textContent).join(' '));
  await bild(prefix + 'K1-kasse-bon');
  const centVon = t => geld.alsCent(t.replace(' €', '').trim());
  const tippeBetrag = cent => {
    const text = Math.floor(cent / 100) + (cent % 100 ? ',' + String(cent % 100).padStart(2, '0') : '');
    for (const z of text) klick(z === ',' ? '[data-aktion=komma]' : `[data-aktion=ziffer][data-z="${z}"]`);
  };
  for (let i = 1; i <= 10; i++) {
    await bis(() => $('#nummer')?.textContent === `Einkauf ${i} von 10`, 'Einkauf ' + i);
    const summe = $$('.bon-zeile:not(.summe) span:last-child').reduce((x, el) => x + centVon(el.textContent), 0);
    const schein = /Du gibst (\d+) €/.exec($('.bon-frage').textContent);
    const richtig = schein ? Number(schein[1]) * 100 - summe : summe;
    tippeBetrag(i === 4 ? richtig + 100 : richtig);
    if (i === 4) pruefe('Kassensturz: Eingabe zeigt den Betrag mit €', $('#antwortfeld').textContent.endsWith(' €'), $('#antwortfeld').textContent);
    klick('[data-aktion=pruefen]');
    await warte(i === 4 ? 1500 : 350);
  }
  await bis(() => $('.ergebnis'), 'Ergebnis Kassensturz');
  e = ergebnisse().at(-1);
  pruefe('Kassensturz: Ergebnis gespeichert (10 Einkäufe, 1 Fehler, 5 s Strafe)', e?.spiel === 'kassensturz' && e.anzahl === 10 && e.fehler === 1 && e.strafMs === 5000 && e.stufe === 'leicht', JSON.stringify(e));
  klick('[data-aktion=nochmal]'); await warte(300);
  pruefe('Kassensturz: bei „Nochmal“ kommt das Tipp-Fenster nicht erneut', !$('.tipp-fenster') && !!$('.bon'));
  klick('[data-aktion=abbrechen]'); await warte(300);
  klick('[data-aktion=front]'); await warte(300);

  // --- Verlauf: Zettel
  klick('[data-aktion=verlauf]'); await warte(400);
  pruefe('Verlauf: ein Zettel für jedes Spiel und jede Stufe (9 × 4)', $$('.zettel-mini').length === 36, $$('.zettel-mini').length);
  pruefe('Verlauf: gespielte Zettel zeigen Runden und Bestwert', $$('.zettel-mini:not(.leer)').length >= 6 && $('.zettel-mini[data-spiel=kopfrechnen][data-stufe=leicht] small').textContent.includes('2 Runden · Bestzeit'), $('.zettel-mini[data-spiel=kopfrechnen][data-stufe=leicht] small')?.textContent);
  await bild(prefix + 'G0-zettel');
  klick('.zettel-mini[data-spiel=kopfrechnen][data-stufe=leicht]'); await warte(250);
  pruefe('Zettel: Bestzeit ganz oben', $('.zettel > :first-child')?.classList.contains('zettel-best') && $('.zettel-best small').textContent.includes('Bestzeit') && /\d/.test($('.zettel-best b').textContent), $('.zettel-best')?.textContent);
  pruefe('Zettel: zwei Runden, die neueste oben, mit Veränderung', $$('.zettel-zeile').length === 2 && /[▲▼]/.test($$('.zettel-zeile .v-delta')[0].textContent) && $$('.zettel-zeile .v-delta')[1].textContent.includes('erste Runde'), $$('.zettel-zeile .v-delta').map(d => d.textContent).join(' | '));
  const delta = $$('.v-delta')[0].textContent;
  pruefe('Zettel: Veränderung hat Vorzeichen und Einheit (zum Beispiel „▼ −8,5 s“)', /[+−]\d+,\d s/.test(delta), delta);
  pruefe('Zettel: kleines Diagramm (Punkte + Trend)', !!$('svg.diagramm line[stroke-dasharray]') && $$('svg.diagramm circle').length === 2 && $('svg.diagramm').getAttribute('viewBox').endsWith(' 120'));
  klick('[data-art=balken]'); await warte(150); pruefe('Zettel: Diagramm als Balken', $$('svg.diagramm rect').length >= 2);
  klick('[data-art=punkte]'); await warte(150);
  await bild(prefix + 'G1-zettel-kopfrechnen');
  const notiz = $('.zettel-zeile .v-notiz'); notiz.value = 'Mit Kaffee'; notiz.dispatchEvent(new Event('change', { bubbles: true })); await warte(200);
  pruefe('Zettel: Notiz gespeichert', Object.values(JSON.parse(localStorage.getItem('anti-brain-fog.notizen.v1') || '{}')).includes('Mit Kaffee'));
  klick('[data-aktion=v-zurueck]'); await warte(250);
  pruefe('Zettel: zurück zur Übersicht', $$('.zettel-mini').length === 36);
  klick('.zettel-mini[data-spiel=zahlen-merken][data-stufe=leicht]'); await warte(250);
  pruefe('Zettel: Zahlen merken zeigt „Bestwert 3 Ziffern“', $('.zettel-best small')?.textContent.includes('Bestwert') && $('.zettel-best b')?.textContent.includes('3 Ziffern'), $('.zettel-best')?.textContent);
  klick('[data-aktion=v-zurueck]'); await warte(250);
  klick('.zettel-mini[data-spiel=kopfrechnen][data-stufe=profi]'); await warte(250);
  pruefe('Zettel: leerer Zettel sagt, dass noch nichts gespielt wurde', $$('.zettel-zeile').length === 0 && $('.zettel').textContent.includes('noch nichts'));
  klick('[data-aktion=v-zurueck]'); await warte(250);
  klick('[data-aktion=spiele]'); await warte(300);
  pruefe('Zurück zur Startseite', $$('.etappe').length === 4);
  const sichtEnde = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--klarheit'));
  pruefe('Nach fünf Runden ist die Sicht deutlich klarer (mindestens 0,7)', sichtEnde >= 0.7, sichtEnde);
  await warte(3000);
  await bild(prefix + 'A9-klar');
  await warte(3500);
  pruefe('Zitat oder Hack am Rand', !!$('.zitat-rand')?.dataset.ort && $('.zitat-rand').textContent.length > 5, $('.zitat-rand')?.textContent);
} catch (fehler) {
  bericht.push('ABBRUCH: ' + fehler.message + '  [' + (fehler.stack || '').split('\n')[0] + ']');
}
pruefe('Während des ganzen Durchlaufs keine Fehler im Browser', window.__fehler.length === 0, window.__fehler.join(' | '));
return bericht.join('\n');
