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

  // Pfeiltasten: erste Taste springt in die Etappen
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); await warte(100);
  pruefe('Pfeiltaste bewegt den Fokus auf eine Etappe', document.activeElement?.classList.contains('etappe'), document.activeElement?.className);

  // Alle vier Etappen zeigen vier Spiele
  for (const s of ['leicht', 'mittel', 'schwer', 'profi']) {
    klick(`[data-stufe=${s}]`); await warte(200);
    pruefe(`Etappe ${s}: vier Spiele und Info-Karten`, $$('[data-aktion=spielstart]').length === 4 && !!$('.info-spur'), $$('[data-aktion=spielstart]').length);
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
  await eingeben(folge.join('')); await warte(1200);
  pruefe('Zahlen merken: richtige Eingabe wird erkannt', !$('#info')?.textContent.includes('wäre gewesen') && $('#leben').textContent.startsWith('●●●'), $('#leben')?.textContent);
  for (let versuch = 1; versuch <= 3; versuch++) {
    folge = await lesen();
    await eingeben(folge.map(z => (Number(z) + 1) % 10).join('')); await warte(versuch < 3 ? 2300 : 600);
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
  klick('[data-stufe=leicht]'); await warte(500);
  const { zuege } = await import('/src/schach-lernen/domain/zuege.js');
  const NAMEN = { 'Turm': 'turm', 'Läufer': 'laeufer', 'Dame': 'dame', 'König': 'koenig', 'Springer': 'springer', 'Bauer': 'bauer' };
  for (let i = 1; i <= 8; i++) {
    await bis(() => $('#nummer')?.textContent.includes(`Aufgabe ${i} von`), 'Schach ' + i);
    const figur = NAMEN[$('#frage b').textContent];
    const von = $('.feld.start').dataset.feld;
    const brett = new Map();
    $$('.feld').forEach(f => { const fig = f.querySelector('.figur'); if (fig && f.dataset.feld !== von) brett.set(f.dataset.feld, { figur: NAMEN[f.getAttribute('aria-label').split(' ')[1]], farbe: fig.classList.contains('weiss') ? 'weiss' : 'schwarz' }); });
    const ziele = zuege(figur, von, brett);
    if (i === 1) {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await warte(100);
      pruefe('Schach: Pfeiltaste zeigt den Cursor', !!$('.feld.cursor'));
      klick('#lampe'); pruefe('Schach: Tipp-Knopf zeigt Text', $('#tipp').textContent.length > 10);
      await bild(prefix + 'F1-schach');
    }
    ziele.forEach(z => klick(`[data-feld=${z}]`));
    if (i === 2) { const falsch = $$('.feld').find(f => !ziele.includes(f.dataset.feld) && f.dataset.feld !== von); klick(falsch); }
    klick('#weiter'); await warte(250);
    if (i === 2) { pruefe('Schach: falsche Antwort wird markiert', !!$('.feld.falsch') && $('#tipp').classList.contains('falsch')); await bild(prefix + 'F2-schach-falsch'); }
    else pruefe('Schach ' + i + ': richtig erkannt (' + figur + ')', $('#tipp').textContent.includes('Richtig'), $('#tipp').textContent);
    klick('#weiter'); await warte(200);
  }
  await bis(() => $('.ergebnis'), 'Ergebnis Schach');
  e = ergebnisse().at(-1);
  pruefe('Schach: Ergebnis 7 von 8', e?.spiel === 'schach-lernen' && e.wert === 7 && e.anzahl === 8, JSON.stringify(e));
  klick('[data-aktion=spiele]'); await warte(300);

  // --- Verlauf
  klick('[data-aktion=verlauf]'); await warte(400);
  pruefe('Verlauf: Chips für alle fünf gespielten Spiele', $$('.v-chips')[0]?.querySelectorAll('.v-chip').length === 5, $$('.v-chips')[0]?.textContent);
  klick('[data-spiel=kopfrechnen]'); await warte(200);
  pruefe('Verlauf: zwei Runden Kopfrechnen mit Veränderung', $$('.v-eintrag').length === 2 && $$('.v-delta').some(d => /[▲▼]/.test(d.textContent)) && $$('.v-delta').some(d => d.textContent.includes('erste Runde')), $$('.v-delta').map(d => d.textContent).join(' | '));
  const delta = $$('.v-delta')[0].textContent;
  pruefe('Verlauf: Veränderung hat Vorzeichen und Einheit (zum Beispiel „▼ −8,5 s“)', /[+−]\d+,\d s/.test(delta), delta);
  pruefe('Verlauf: Diagramm (Linie)', !!$('svg.diagramm circle') && !!$('svg.diagramm path'));
  klick('[data-art=balken]'); await warte(150); pruefe('Verlauf: Diagramm (Balken)', $$('svg.diagramm rect').length >= 2);
  klick('[data-art=punkte]'); await warte(150); pruefe('Verlauf: Diagramm (Punkte + Trend)', !!$('svg.diagramm line[stroke-dasharray]') && $$('svg.diagramm circle').length === 2);
  await bild(prefix + 'G1-verlauf');
  const notiz = $('.v-notiz'); notiz.value = 'Mit Kaffee'; notiz.dispatchEvent(new Event('change', { bubbles: true })); await warte(200);
  pruefe('Verlauf: Notiz gespeichert', Object.values(JSON.parse(localStorage.getItem('anti-brain-fog.notizen.v1') || '{}')).includes('Mit Kaffee'));
  klick('[data-spiel=zahlen-merken]'); await warte(200);
  pruefe('Verlauf: Zahlen merken zeigt „3 Ziffern“', $('.v-wert')?.textContent.includes('3 Ziffern'), $('.v-wert')?.textContent);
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
