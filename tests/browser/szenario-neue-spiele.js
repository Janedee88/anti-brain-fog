// Blitz-Brett und Feldfarben-Sprint (anti-brain-fog.html): je eine Runde mit einem bewussten Fehler, Ergebnis gespeichert.
const warte = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const bericht = [];
const pruefe = (name, bedingung, info) => bericht.push((bedingung ? 'OK      ' : 'FEHLER  ') + name + (bedingung ? '' : '  →  ' + (info ?? '')));
const klick = ziel => { const el = typeof ziel === 'string' ? $(ziel) : ziel; if (!el) throw new Error('nicht gefunden: ' + ziel); el.click(); };
const bis = async (bedingung, name, maxMs = 8000) => { const start = Date.now(); while (!bedingung()) { if (Date.now() - start > maxMs) throw new Error('Zeit abgelaufen: ' + name); await warte(20); } };
const ergebnisse = () => JSON.parse(localStorage.getItem('anti-brain-fog.ergebnisse.v1') || '[]');
const bild = name => webkit.messageHandlers.bild.postMessage(name);
const prefix = innerWidth < 600 ? 'm' : 'd';

try {
  localStorage.clear();
  await warte(800);
  const { Figur } = await import('/src/schach-lernen/domain/figur.js');
  const { farbeVon } = await import('/src/feldfarben/domain/feldfarben-runde.js');
  const NAME_ZU_ZEICHEN = Object.fromEntries(Figur.ALLE.map(f => [f.name, f.zeichen]));

  klick('[data-aktion=etappe][data-stufe=leicht]'); await warte(300);
  pruefe('Etappe zeigt die zwei neuen Spiele', !!$('[data-spiel=blitz-brett]') && !!$('[data-spiel=feldfarben]'));

  // --- Blitz-Brett: Stellung merken, Figur wiederfinden
  klick('[data-spiel=blitz-brett]');
  for (let i = 1; i <= 8; i++) {
    await bis(() => $('#nummer')?.textContent === `Bild ${i} von 8` && $$('#brett .figur').length === 3, 'Blitz-Brett Bild ' + i);
    const gemerkt = Object.fromEntries($$('#brett .feld').filter(f => f.querySelector('.figur')).map(f => [f.querySelector('.figur').textContent, f.dataset.feld]));
    if (i === 1) await bild(prefix + 'N1-blitzbrett-merken');
    await bis(() => $('#frage b'), 'Frage ' + i);
    pruefe(`Blitz-Brett ${i}: Brett ist leer, solange gefragt wird`, $$('#brett .figur').length === 0);
    const ziel = gemerkt[NAME_ZU_ZEICHEN[$('#frage b').textContent]];
    const antwort = i === 4 ? $$('#brett .feld').find(f => f.dataset.feld !== ziel).dataset.feld : ziel;
    klick(`#brett [data-feld=${antwort}]`); await warte(100);
    pruefe(`Blitz-Brett ${i}: ${i === 4 ? 'Fehler erkannt' : 'richtig'}`, $('#hinweis').classList.contains(i === 4 ? 'falsch' : 'gut'), $('#hinweis').textContent);
    if (i === 4) await bild(prefix + 'N2-blitzbrett-falsch');
  }
  await bis(() => $('.ergebnis'), 'Ergebnis Blitz-Brett');
  let e = ergebnisse().at(-1);
  pruefe('Blitz-Brett: 7 von 8 gespeichert', e.spiel === 'blitz-brett' && e.wert === 7, JSON.stringify(e));
  klick('[data-aktion=spiele]'); await warte(300);

  // --- Feldfarben-Sprint: hell oder dunkel
  klick('[data-spiel=feldfarben]'); await warte(200);
  await bild(prefix + 'N3-feldfarben');
  for (let i = 1; i <= 20; i++) {
    await bis(() => $('#nummer')?.textContent.startsWith(`Feld ${i} von 20`), 'Feld ' + i);
    const feld = $('#aufgabe').textContent;
    const farbe = farbeVon(feld);
    const antwort = i === 7 ? (farbe === 'hell' ? 'dunkel' : 'hell') : farbe;
    klick(`[data-aktion=ff][data-wert=${antwort}]`);
    if (i === 7) { await warte(100); pruefe('Feldfarben: Fehler zeigt die richtige Farbe', $('#aufgabe').textContent.includes(`ist ${farbe}`), $('#aufgabe').textContent); await bild(prefix + 'N4-feldfarben-falsch'); }
    await warte(i === 7 ? 950 : 160);
  }
  await bis(() => $('.ergebnis'), 'Ergebnis Feldfarben');
  e = ergebnisse().at(-1);
  pruefe('Feldfarben: Zeit mit 1 Fehler gespeichert', e.spiel === 'feldfarben' && e.fehler === 1 && e.strafMs === 3000 && e.wert > 3000, JSON.stringify(e));

  // --- Feldfarben Stufe 4 (blind, Paare): eine Aufgabe per Tastatur
  klick('[data-aktion=stufen]'); await warte(200);
  klick('[data-aktion=etappe][data-stufe=profi]'); await warte(200);
  klick('[data-spiel=feldfarben]'); await warte(200);
  pruefe('Feldfarben Stufe 4: kein Brett, zwei Felder', !$('.ff-brett') && $('#aufgabe').textContent.includes(' und '), $('#aufgabe').textContent);
  await bild(prefix + 'N5-feldfarben-paare');
  const [a, b] = $('#aufgabe').textContent.split(' und ');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: farbeVon(a) === farbeVon(b) ? 'ArrowLeft' : 'ArrowRight', bubbles: true }));
  await warte(250);
  pruefe('Feldfarben Stufe 4: Pfeiltaste beantwortet richtig', $('#nummer').textContent.startsWith('Feld 2 von 20') && !$('#nummer').textContent.includes('Fehler'), $('#nummer').textContent);
  pruefe('Keine Fehler in der Konsole', window.__fehler.length === 0, window.__fehler.join('; '));
} catch (e) {
  bericht.push('ABBRUCH ' + e.message + '\n' + e.stack);
}
return bericht.join('\n');
