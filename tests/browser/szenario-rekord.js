// Rekord: Krone, Feier, Namensfeld, Name im Verlauf. Spielt Zahlen merken (Stufe 1) mit drei Fehlern.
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

// Drei falsche Eingaben (nur Nullen: eine Ziffer wiederholt sich in der Folge nie, also ist die Eingabe immer falsch)
async function verlierenBeiZahlenMerken() {
  for (let i = 0; i < 3; i++) {
    await bis(() => $('#tasten')?.classList.contains('aus'), 'Folge beginnt', 6000);
    await bis(() => !$('#tasten').classList.contains('aus'), 'Eingabe beginnt', 20000);
    const n = $$('#slots span').length;
    for (let k = 0; k < n; k++) klick('.taste[data-z="0"]');
    klick('[data-aktion=pruefen]');
    await warte(i < 2 ? 2300 : 600);
  }
  await bis(() => $('.ergebnis'), 'Ergebnis', 8000);
  await warte(300);
}

try {
  await warte(1200);
  klick('[data-aktion=etappe][data-stufe=leicht]'); await warte(200);
  klick('[data-spiel=zahlen-merken]');
  await verlierenBeiZahlenMerken();
  pruefe('Erste Runde ist ein Rekord', ergebnisse().at(-1)?.rekord === true, JSON.stringify(ergebnisse().at(-1)));
  pruefe('„Neuer Rekord!“ mit Krone und Namensfeld', $('#rekord-neu')?.textContent.includes('Neuer Rekord!') && !!$('.rekord-name-feld') && !!$('#rekord-neu svg'));
  pruefe('Rekord-Zeile mit Krone', !!$('.rekord-zeile svg') && $('.rekord-zeile').textContent.includes('Rekord'), $('.rekord-zeile')?.textContent);
  pruefe('Feier läuft (Leinwand über der Seite)', !!document.querySelector('body > canvas'));
  $('.rekord-name-feld').value = 'Jana';
  klick('[data-aktion=rekord-name]'); await warte(200);
  pruefe('Name gespeichert', ergebnisse().at(-1)?.name === 'Jana', JSON.stringify(ergebnisse().at(-1)));
  pruefe('Name steht unter dem Rekord', $('.rekord-name')?.textContent === 'von Jana' && !$('.rekord-name-feld'), $('.rekord-name')?.textContent);
  await bis(() => !document.querySelector('body > canvas'), 'Feier vorbei', 20000);
  pruefe('Leinwand entfernt sich nach der Feier', true);
  const unten = el => el.getBoundingClientRect().bottom + scrollY;
  const oben = el => el.getBoundingClientRect().top + scrollY;
  pruefe('Layout: Ergebnis, Info-Karten und Knöpfe überlappen sich nicht', unten($('.ergebnis')) <= oben($('.info')) + 1 && unten($('.info')) <= oben($('.row-knoepfe')) + 1, [unten($('.ergebnis')), oben($('.info')), unten($('.info')), oben($('.row-knoepfe')), scrollY, innerHeight, document.documentElement.scrollHeight].join(' '));
  await bild(prefix + 'R2-rekord-name');

  // Zweite Runde mit gleichem Ergebnis: kein neuer Rekord, aber die Rekord-Zeile mit Name bleibt
  klick('[data-aktion=nochmal]');
  await verlierenBeiZahlenMerken();
  pruefe('Gleicher Wert ist kein Rekord: kein Namensfeld', !$('#rekord-neu') && !$('.rekord-name-feld'));
  pruefe('Rekord-Zeile zeigt weiter den Namen', $('.rekord-name')?.textContent === 'von Jana', $('.rekord-name')?.textContent);

  klick('[data-aktion=spiele]'); await warte(300);
  klick('[data-aktion=front]'); await warte(300);
  klick('[data-aktion=verlauf]'); await warte(300);
  klick('.zettel-mini[data-spiel=zahlen-merken][data-stufe=leicht]'); await warte(250);
  pruefe('Zettel: Rekord mit Krone und Name', !!$('.zettel-best svg') && $('.zettel-halter')?.textContent === 'von Jana', $('.zettel-best')?.textContent);
  pruefe('Zettel: Runde mit Krone und Name in der Liste', $$('.zettel-zeile .zz-krone').length === 1 && $$('.zz-wann').some(e => e.textContent.includes('Jana')));
  await bild(prefix + 'R3-zettel');
} catch (fehler) {
  bericht.push('ABBRUCH: ' + fehler.message + '  [' + (fehler.stack || '').split('\n')[0] + ']');
}
pruefe('Keine Fehler im Browser', window.__fehler.length === 0, window.__fehler.join(' | '));
return bericht.join('\n');
