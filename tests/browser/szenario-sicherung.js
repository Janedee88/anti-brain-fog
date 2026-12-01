// Sichern und Laden (Zusammenführen zweier Geräte) und antippbare Schach-Karteikarten. Läuft auf index.html.
const warte = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const bericht = [];
const pruefe = (name, bedingung, info) => bericht.push((bedingung ? 'OK      ' : 'FEHLER  ') + name + (bedingung ? '' : '  →  ' + (info ?? '')));
const bis = async (bedingung, name, maxMs = 5000) => { const start = Date.now(); while (!bedingung()) { if (Date.now() - start > maxMs) throw new Error('Zeit abgelaufen: ' + name); await warte(30); } };
const bild = name => webkit.messageHandlers.bild.postMessage(name);
const tippe = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));

try {
  await warte(800);
  const Z = await import('/src/sicherung/domain/zusammenfuehren.js');
  const K = Z.SCHLUESSEL.karten, E = Z.SCHLUESSEL.ergebnisse, R = Z.SCHLUESSEL.raetsel;

  // --- Zusammenführen: Mac (hier) und iPhone (dort)
  const mac = {
    [K]: { kategorien: [{ id: 'k1', name: 'Englisch' }], karten: [{ id: 'a', kategorieId: 'k1', frage: 'cat', antwort: 'Katze', stand: 'neu' }], beispieleEntfernt: true },
    [E]: [{ spiel: 'kopfrechnen', stufe: 'leicht', wert: 9000, zeitpunkt: 1 }],
    [R]: { '2026-12-01': { richtig: true } }
  };
  const handy = {
    [K]: { kategorien: [{ id: 'schach', name: 'Schach' }], karten: [{ id: 'a', kategorieId: 'k1', frage: 'cat', antwort: 'Katze', stand: 'verstanden' }, { id: 'b', kategorieId: 'schach', frage: 'Matt?', antwort: 'Ta8', stand: 'neu' }] },
    [E]: [{ spiel: 'kopfrechnen', stufe: 'leicht', wert: 9000, zeitpunkt: 1, name: 'Jane' }, { spiel: 'schach-lernen', stufe: 'mittel', wert: 7, zeitpunkt: 2 }],
    [R]: { '2026-12-01': { richtig: false }, '2026-11-30': { richtig: true } }
  };
  const { daten, zaehler } = Z.zusammenfuehren(mac, handy);
  pruefe('Zusammenführen: Karten und Kategorien vereint', daten[K].karten.length === 2 && daten[K].kategorien.length === 2 && zaehler.karten === 1 && zaehler.kategorien === 1, JSON.stringify(zaehler));
  pruefe('Zusammenführen: Lernstand aus der Datei gilt', daten[K].karten.find(k => k.id === 'a').stand === 'verstanden');
  pruefe('Zusammenführen: Runden ohne doppelte, Rekordname bleibt', daten[E].length === 2 && daten[E][0].name === 'Jane' && zaehler.runden === 1);
  pruefe('Zusammenführen: beim Rätsel zählt der erste Versuch', daten[R]['2026-12-01'].richtig === true && daten[R]['2026-11-30'].richtig === true);
  let fehler = '';
  try { Z.pruefePaket({ format: 'etwas anderes' }); } catch (e) { fehler = e.message; }
  pruefe('Fremde Datei wird abgelehnt', fehler.includes('keine Sicherung'));

  // --- Antippbare Schach-Karte
  const A = await import('/src/schach-lernen/domain/aufgaben.js');
  const { fehlerAlsKarten } = await import('/src/schach-lernen/infrastructure/karteikarten-ablage.js');
  localStorage.setItem(K, JSON.stringify({ kategorien: [], karten: [] }));
  const aufgabe = A.bewegen('turm', 0, Math.random);
  fehlerAlsKarten([aufgabe]);
  window.dispatchEvent(new StorageEvent('storage', { key: K, newValue: localStorage.getItem(K) }));
  await warte(200);
  $('[data-aktion=ziehen]').click(); await warte(500);
  const loesung = aufgabe.loesung;
  const falschesFeld = $$('#karte rect[data-feld]').map(r => r.dataset.feld).find(f => !loesung.includes(f) && f !== aufgabe.start);
  tippe($(`#karte rect[data-feld=${loesung[0]}]`)); await warte(100);
  tippe($(`#karte rect[data-feld=${falschesFeld}]`)); await warte(100);
  pruefe('Schach-Karte: Antippen dreht die Karte nicht um', !$('#karte').classList.contains('aufgedeckt'));
  pruefe('Schach-Karte: zwei Felder markiert', $$('#karte [data-schach-frage] circle[stroke="#3a78d8"]').length === 2);
  await bild('m-karte-markiert');
  $('#karte').click(); await warte(700);
  pruefe('Schach-Karte: Antippen der Karte deckt auf', $('#karte').classList.contains('aufgedeckt'));
  pruefe('Schach-Karte: grün, rot und gelb bewertet',
    $$('#karte [data-schach-frage] circle[stroke="#2e9e6b"]').length === 1 && $$('#karte [data-schach-frage] circle[stroke="#d4533f"]').length === 1
    && $$('#karte [data-schach-frage] circle[stroke="#d9a400"]').length === loesung.length - 1);
  await bild('m-karte-bewertet');
  $('[data-aktion=schliessen]')?.click(); await warte(200);

  pruefe('Keine Fehler in der Konsole', (window.__fehler ?? []).length === 0, (window.__fehler ?? []).join('; '));

  // --- Laden über die Seite (zum Schluss, danach lädt die Seite neu): dieses Gerät hat eine Karte, die Datei bringt eine zweite
  localStorage.setItem(K, JSON.stringify(mac[K]));
  localStorage.setItem(E, JSON.stringify(mac[E]));
  window.dispatchEvent(new StorageEvent('storage', { key: K, newValue: localStorage.getItem(K) }));
  await warte(200);
  $('[data-aktion=verwalten]').click(); await warte(300);
  pruefe('Verwalten zeigt „Mac und iPhone abgleichen“', !!$('.sicherung [data-sicherung=sichern]') && !!$('.sicherung [data-sicherung=laden]'));
  $('[data-sicherung=sichern]').click(); await warte(300);
  pruefe('Sichern meldet die Datei', $('.sicherung-status').textContent.includes('Gesichert'), $('.sicherung-status').textContent);
  await bild('m-sicherung');

  const feld = $('[data-sicherung-datei]');
  const gib = text => { const dt = new DataTransfer(); dt.items.add(new File([text], 'sicherung.json', { type: 'application/json' })); feld.files = dt.files; feld.dispatchEvent(new Event('change', { bubbles: true })); };
  gib('kein json');
  await bis(() => $('.sicherung-status').classList.contains('falsch'), 'Fehlermeldung');
  pruefe('Kaputte Datei: Meldung, nichts geändert', JSON.parse(localStorage.getItem(K)).karten.length === 1, $('.sicherung-status').textContent);

  gib(JSON.stringify(Z.paket(handy)));
  await bis(() => $('.sicherung-status').textContent.includes('Geladen'), 'Laden');
  pruefe('Laden: Meldung nennt das Neue', $('.sicherung-status').textContent.includes('1 neue Karte') && $('.sicherung-status').textContent.includes('1 neue Runde'), $('.sicherung-status').textContent);
  const jetzt = JSON.parse(localStorage.getItem(K));
  pruefe('Laden: beide Karten im Speicher', jetzt.karten.length === 2 && jetzt.kategorien.length === 2);
  pruefe('Laden: Notfallkopie des alten Stands', JSON.parse(localStorage.getItem('sicherung.vor-dem-laden')).daten[K].karten.length === 1);

} catch (e) {
  bericht.push('ABBRUCH ' + e.message + '\n' + e.stack);
}
return bericht.join('\n');
