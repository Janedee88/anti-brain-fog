// Durchlauf der Karteikarten-Seite (index.html): Kategorie und Karten anlegen, lernen, Got it, Training, Übersicht, Werkzeuge.
// Wird vom Prüfwerkzeug (harness.swift) als Rumpf einer async-Funktion ausgeführt und gibt einen Bericht zurück.
const warte = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const bericht = [];
const pruefe = (name, bedingung, info) => bericht.push((bedingung ? 'OK      ' : 'FEHLER  ') + name + (bedingung ? '' : '  →  ' + (info ?? '')));
const klick = ziel => { const el = typeof ziel === 'string' ? $(ziel) : ziel; if (!el) throw new Error('nicht gefunden: ' + ziel); el.click(); };
const tippe = (el, text) => { el.value = text; el.dispatchEvent(new Event('input', { bubbles: true })); };
const daten = () => JSON.parse(localStorage.getItem('karteikarten.entwurf') || 'null');
const bild = name => webkit.messageHandlers.bild.postMessage(name);
window.confirm = () => true; // Rückfragen beim Löschen automatisch bestätigen
const prefix = innerWidth < 600 ? 'm' : 'd';

try {
  await warte(1500);
  pruefe('Start ohne Fehler', window.__fehler.length === 0, window.__fehler.join('; '));
  pruefe('Schreibkarte und Leiste da', !!$('#schreibkarte') && !!$('#leiste'));

  // --- Kategorie anlegen
  klick('[data-aktion=neue-kategorie]'); await warte(300);
  pruefe('Kategorie-Fenster offen', $('#dlg').open);
  $('#dlg input[name=name]').value = 'Energie';
  $('#dlg form').requestSubmit($('#dlg button[value=ok]')); await warte(400);
  pruefe('Kategorie gespeichert', daten()?.kategorien?.length === 1 && daten().kategorien[0].name === 'Energie', JSON.stringify(daten()));
  pruefe('Verwaltung geöffnet nach Anlegen', !$('#verwaltung').hidden);

  // --- Drei Karten direkt in der offenen Schreibkarte schreiben
  for (const [f, a] of [['Regelenergie', 'Gleicht Abweichungen im Netz aus.'], ['Redispatch', 'Eingriff in die Fahrweise von Kraftwerken.'], ['Bilanzkreis', 'Virtuelles Energiemengenkonto.']]) {
    tippe($('#schreibkarte textarea[name=frage]'), f);
    const antwortFeld = $('#schreibkarte [data-feld=antwort]'); antwortFeld.innerText = a; antwortFeld.dispatchEvent(new Event('input', { bubbles: true }));
    $('#schreibkarte').requestSubmit(); await warte(250);
  }
  const d1 = daten();
  pruefe('Drei Karten gespeichert, in Kategorie Energie', d1.karten.length === 3 && d1.karten.every(k => k.kategorieId === d1.kategorien[0].id), JSON.stringify(d1.karten.map(k => k.kategorieId)));
  pruefe('Schreibkarte nach dem Speichern leer', $('#schreibkarte textarea[name=frage]').value === '');
  pruefe('Leere Karte wird nicht gespeichert', (() => { $('#schreibkarte').requestSubmit(); return daten().karten.length === 3; })());
  await bild(prefix + '1-schreiben');

  // --- Lernen: Random, Karte aufdecken
  klick('[data-aktion=ziehen]'); await warte(1200);
  pruefe('Karte offen', !!$('#karte'));
  pruefe('Kategorien-Leiste ausgeblendet, solange die Karte offen ist', $('#leiste').hidden === true);
  pruefe('Antwort ist anfangs unsichtbar', getComputedStyle($('#karte .antwort-flaeche')).opacity === '0');
  pruefe('Keine Bewertungsknöpfe vor dem Aufdecken', $$('.aktion button').length === 0);
  await bild(prefix + '2-karte-zu');
  klick('#karte'); await warte(900);
  pruefe('Antwort nach dem Antippen sichtbar', getComputedStyle($('#karte .antwort-flaeche')).opacity === '1');
  pruefe('Drei Knöpfe (Wiederholen, Hin und wieder, Got it)', $$('.aktion button').length === 3 && $('.b-ok').textContent.includes('Got it'));
  pruefe('Keine Random- oder Training-Knöpfe unter der offenen Karte', !$('#buehne [data-aktion=ziehen]') && !$('#buehne [data-aktion=training]'));
  await bild(prefix + '3-karte-offen');
  const erste = $('#karte .frage').textContent;
  klick('.b-hin'); await warte(900);
  pruefe('„Hin und wieder“ gespeichert', daten().karten.find(k => k.frage === erste)?.stand === 'hin', erste);

  // --- Got it → Archiv + Feuerwerk
  klick('#karte'); await warte(800);
  const zweite = $('#karte .frage').textContent;
  klick('.b-ok'); await warte(300);
  pruefe('Feuerwerk-Leinwand vorhanden', !!$('#feuerwerk'));
  await bild(prefix + '4-got-it');
  await warte(1200);
  pruefe('Got it archiviert die Karte', daten().karten.find(k => k.frage === zweite)?.stand === 'verstanden');
  const archivReiter = $$('.kat').find(k => k.textContent.includes('Archiv'));
  pruefe('Archiv-Reiter zeigt 1', archivReiter?.querySelector('.kat-zahl')?.textContent === '1', archivReiter?.textContent);

  // --- Tastatur: Leertaste dreht die Karte
  if ($('#karte')) {
    const vorher = $('#karte').classList.contains('aufgedeckt');
    $('#karte').focus(); $('#karte').dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    pruefe('Leertaste dreht die Karte', $('#karte').classList.contains('aufgedeckt') !== vorher);
  }

  // --- Zurück zum Kasten, Training
  klick('[data-aktion=schliessen]'); await warte(300);
  pruefe('Leiste nach „Zurück“ wieder da', $('#leiste').hidden === false);
  klick('[data-aktion=training]'); await warte(1200);
  pruefe('Training startet mit offener Karte', !!$('#karte') && !!$('.kartenkopf')?.textContent.includes('Training'), $('.kartenkopf')?.textContent);
  let schritte = 0, wiederholt = false;
  while (!$('#buehne .leer h2')?.textContent.includes('Training geschafft') && schritte++ < 8) {
    klick('#karte'); await warte(700);
    if (!wiederholt) { wiederholt = true; klick('.b-wieder'); await warte(900); } else { klick('.b-ok'); await warte(1300); }
  }
  pruefe('Training endet mit Zusammenfassung', !!$('#buehne .leer h2')?.textContent.includes('Training geschafft'), $('#buehne')?.textContent.slice(0, 120));
  await bild(prefix + '5-training-fertig');
  klick('[data-aktion=schliessen]'); await warte(300);

  // --- Archiv: zurück in den Stapel
  klick($$('.kat').find(k => k.textContent.includes('Archiv'))); await warte(300);
  pruefe('Archiv-Ansicht', !$('#archiv').hidden && $('#buehne').hidden);
  await bild(prefix + '6-archiv');
  while ($('[data-aktion=zurueck-in-stapel]')) { klick('[data-aktion=zurueck-in-stapel]'); await warte(200); }
  pruefe('Alles zurück im Stapel', daten().karten.every(k => k.stand === 'neu'), JSON.stringify(daten().karten.map(k => k.stand)));

  // --- Alle ansehen: kleine Karten und Werkzeuge
  pruefe('Kategorie heißt „Random“ statt „Alle“', !!$$('.kat').find(k => k.textContent.startsWith('R') && k.textContent.includes('Random')) && !$$('.kat').some(k => k.textContent.includes('Alle')));
  klick($$('.kat').find(k => k.textContent.startsWith('R') && k.textContent.includes('Random'))); await warte(200);
  klick('[data-aktion=alle-ansehen]'); await warte(400);
  pruefe('Übersicht zeigt 3 kleine Karten', $$('#uebersicht .mini').length === 3, $$('#uebersicht .mini').length);
  pruefe('Kein zweiter „Neue Karte“-Knopf in der Übersicht', $$('#uebersicht [data-aktion=neue-karte]').length === 0);
  await bild(prefix + '7-uebersicht');
  klick('#uebersicht [data-aktion=karte-bearbeiten]'); await warte(500);
  pruefe('Bearbeiten-Fenster mit Kartenhälften', $('#dlg').open && !!$('#dlg .oben') && !!$('#dlg .unten'));
  await bild(prefix + '8-bearbeiten');
  tippe($('#dlg textarea[name=frage]'), 'Geändert');
  $('#dlg form').requestSubmit($('#dlg button[value=ok]')); await warte(400);
  pruefe('Änderung gespeichert', daten().karten.some(k => k.frage === 'Geändert'));
  klick('#uebersicht [data-aktion=karte-verschieben]'); await warte(300);
  pruefe('Verschieben-Fenster bietet „Random“', !!$$('#dlg .ziel').find(z => z.textContent.trim() === 'Random'));
  klick($$('#dlg .ziel').find(z => z.textContent.trim() === 'Random')); await warte(300);
  pruefe('Karte nach „Random“ verschoben', daten().karten.some(k => k.kategorieId === 'alle'), JSON.stringify(daten().karten.map(k => k.kategorieId)));
  klick('#uebersicht [data-aktion=karte-loeschen]'); await warte(300);
  pruefe('Karte gelöscht', daten().karten.length === 2);
  klick('[data-aktion=uebersicht-schliessen]'); await warte(300);

  // --- Leiste ein- und ausklappen
  const klappe = () => $('#leiste').classList.contains('zu');
  const zuVorher = klappe(); klick('.leiste-knopf'); await warte(400);
  pruefe('Leiste klappt um', klappe() !== zuVorher);
  await bild(prefix + '9-leiste');
  pruefe('Hinweis-Zeile „Kleiner Hack“ ist nicht auf der Karteikarten-Seite', !$('.hack'));
  await warte(4000);
  pruefe('Zitat am Rand erscheint mit Ort', !!$('.zitat-rand')?.dataset.ort && $('.zitat-rand').textContent.length > 5, $('.zitat-rand')?.textContent);
  await bild(prefix + '10-zitat');
} catch (e) {
  bericht.push('ABBRUCH: ' + e.message);
}
pruefe('Während des ganzen Durchlaufs keine Fehler im Browser', window.__fehler.length === 0, window.__fehler.join(' | '));
return bericht.join('\n');
