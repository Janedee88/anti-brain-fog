// Zehn-Finger-Schreiben (anti-brain-fog.html): Texte je Stufe, eine Runde mit zwei Fehlern, Ergebnis und Schwächen.
const warte = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const bericht = [];
const pruefe = (name, bedingung, info) => bericht.push((bedingung ? 'OK      ' : 'FEHLER  ') + name + (bedingung ? '' : '  →  ' + (info ?? '')));
const klick = ziel => { const el = typeof ziel === 'string' ? $(ziel) : ziel; if (!el) throw new Error('nicht gefunden: ' + ziel); el.click(); };
const bis = async (bedingung, name, maxMs = 8000) => { const start = Date.now(); while (!bedingung()) { if (Date.now() - start > maxMs) throw new Error('Zeit abgelaufen: ' + name); await warte(20); } };
const bild = name => webkit.messageHandlers.bild.postMessage(name);
const prefix = innerWidth < 600 ? 'm' : 'd';
const taste = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

try {
  localStorage.clear();
  await warte(800);
  const { QUELLEN, uebungstext } = await import('/src/zehn-finger/domain/texte.js');
  const { anschlag } = await import('/src/zehn-finger/domain/tastatur.js');

  // Jede Stufe nutzt nur ihre Zeichen, und jedes Zeichen hat einen Finger
  const erlaubt = {
    leicht: /^[asdfghjklö ]+$/,
    mittel: /^[a-z ]+$/,
    schwer: /^[a-zA-ZäöüÄÖÜß ]+$/,
    profi: /^[a-zA-ZäöüÄÖÜß0-9 ,.?!:]+$/
  };
  for (const [stufe, muster] of Object.entries(erlaubt)) {
    const falsch = QUELLEN[stufe].filter(t => !muster.test(t));
    pruefe(`Texte ${stufe}: nur erlaubte Zeichen`, falsch.length === 0, falsch.join(' | '));
    const text = uebungstext(stufe);
    pruefe(`Texte ${stufe}: jedes Zeichen hat einen Finger`, [...text].every(z => anschlag(z)), [...text].filter(z => !anschlag(z)).join(''));
  }
  pruefe('Großes A: Umschalttaste rechts, kleiner Finger links', anschlag('A').umschaltSeite === 'rechts' && anschlag('A').finger === 'lk');
  pruefe('Fragezeichen: ß-Taste mit Umschalt links', anschlag('?').taste === 'ß' && anschlag('?').umschaltSeite === 'links');

  // --- Menü
  klick('[data-spiel=zehn-finger]'); await warte(300);
  pruefe('Menü: vier Stufen und die Finger-Tastatur', $$('[data-aktion=stufe]').length === 4 && !!$('.zf-tastatur') && $$('.zf-legende span').length === 6);
  await bild(prefix + 'Z1-menue');

  // --- Eine Runde Stufe 1 mit zwei Fehlern
  klick('[data-stufe=leicht]'); await warte(300);
  const text = $$('#text span').map(s => s.textContent).join('').replace(/ /g, ' ');
  pruefe('Runde: Text und nächste Taste sichtbar', text.length >= 70 && !!$('.zf-taste.an') && $('#finger').textContent.includes('finger'), $('#finger').textContent);
  await bild(prefix + 'Z2-runde');
  for (let i = 0; i < text.length; i++) {
    if (i === 3 || i === 10) { taste(text[i] === 'q' ? 'w' : 'q'); }
    if (i === 3) pruefe('Fehler: Cursor bleibt stehen', $('#text .jetzt')?.dataset.i === '3');
    if (i === 20) await bild(prefix + 'Z3-mitten');
    taste(text[i]);
    if (i % 10 === 0) await warte(10);
  }
  await bis(() => $('.ergebnis'), 'Ergebnis');
  const e = JSON.parse(localStorage.getItem('anti-brain-fog.ergebnisse.v1')).at(-1);
  pruefe('Ergebnis: Tempo, 2 Fehler, Genauigkeit gespeichert', e.spiel === 'zehn-finger' && e.fehler === 2 && e.wert > 0 && e.genauigkeit < 100, JSON.stringify(e));
  pruefe('Ergebnis zeigt Anschläge pro Minute', $('.ergebnis').textContent.includes('Anschläge'));
  const schw = JSON.parse(localStorage.getItem('zehn-finger.schwaechen'));
  pruefe('Schwächen gemerkt', Object.values(schw).reduce((a, b) => a + b, 0) === 2, JSON.stringify(schw));
  await bild(prefix + 'Z4-ergebnis');

  // --- Startseite: Zehn-Finger unter „Zum Lernen“, Seite „Was im Gehirn passiert“
  location.hash = '';
  klick('[data-aktion=stufen]'); await warte(200);
  klick('[data-aktion=front]'); await warte(300);
  pruefe('Startseite: Zehn-Finger unter „Zum Lernen“', !!$('[data-aktion=menue][data-spiel=zehn-finger]'));
  klick('[data-aktion=gehirn]'); await warte(300);
  pruefe('Wissen: eine Karte für jedes der 9 Spiele und 5 allgemeine', $$('.wissen-karte').length === 14, $$('.wissen-karte').length);
  pruefe('Wissen: Zehn-Finger erklärt Basalganglien und Kleinhirn', $('.wissen-liste').textContent.includes('Kleinhirn'));
  await bild(prefix + 'Z5-wissen');
  const { FesteTippsammlung } = await import('/src/tipps/infrastructure/feste-tippsammlung.js');
  pruefe('Hacks: mindestens 40', new FesteTippsammlung().alle().length >= 40, new FesteTippsammlung().alle().length);
  pruefe('Keine Fehler in der Konsole', window.__fehler.length === 0, window.__fehler.join('; '));
} catch (e) {
  bericht.push('ABBRUCH ' + e.message + '\n' + e.stack);
}
return bericht.join('\n');
