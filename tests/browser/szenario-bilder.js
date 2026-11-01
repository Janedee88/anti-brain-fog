// Bilder und Sticker auf der unteren Kartenhälfte: setzen, ziehen, skalieren, drehen, Text umfließen lassen, Foto einfügen, speichern, lernen, bearbeiten.
const warte = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const bericht = [];
const pruefe = (name, bedingung, info) => bericht.push((bedingung ? 'OK      ' : 'FEHLER  ') + name + (bedingung ? '' : '  →  ' + (info ?? '')));
const klick = ziel => { const el = typeof ziel === 'string' ? $(ziel) : ziel; if (!el) throw new Error('nicht gefunden: ' + ziel); el.click(); };
const daten = () => JSON.parse(localStorage.getItem('karteikarten.entwurf') || 'null');
const bild = name => webkit.messageHandlers.bild.postMessage(name);
const prefix = innerWidth < 600 ? 'm' : 'd';
window.confirm = () => true;

const zeiger = (ziel, art, x, y) => ziel.dispatchEvent(new PointerEvent(art, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 }));
const mitte = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const ziehe = async (el, zielX, zielY) => { const [x, y] = mitte(el); zeiger(el, 'pointerdown', x, y); zeiger(window, 'pointermove', (x + zielX) / 2, (y + zielY) / 2); zeiger(window, 'pointermove', zielX, zielY); zeiger(window, 'pointerup', zielX, zielY); await warte(60); };
const maß = (el, name) => parseFloat(el.style.getPropertyValue(name));
const ersteBilder = () => $$('#schreibkarte .bild');
const TEXT = 'Rom liegt in Italien, am Fluss Tiber. Der Legende nach wurde die Stadt 753 v. Chr. gegründet und war das Zentrum des Römischen Reiches. Heute leben dort fast drei Millionen Menschen.';

try {
  await warte(1500);
  const frage = $('#schreibkarte textarea[name=frage]'), antwort = $('#schreibkarte [data-feld=antwort]');
  frage.value = 'Was weißt du über Rom?'; frage.dispatchEvent(new Event('input', { bubbles: true }));
  antwort.innerText = TEXT; antwort.dispatchEvent(new Event('input', { bubbles: true }));
  pruefe('Antwortfeld ist ein reines Textfeld', ['plaintext-only', 'true'].includes(antwort.contentEditable), antwort.contentEditable);
  pruefe('Bild-Leiste mit Bild und Sticker', !!$('#schreibkarte [data-bild-aktion=datei]') && !!$('#schreibkarte [data-bild-aktion=sticker]'));
  pruefe('Sticker-Feld anfangs zu', $('#schreibkarte .sticker-feld').hidden === true);

  // --- Sticker setzen
  klick('#schreibkarte [data-bild-aktion=sticker]'); await warte(100);
  pruefe('Sticker-Feld geöffnet mit 9 Stickern', !$('#schreibkarte .sticker-feld').hidden && $$('#schreibkarte [data-sticker]').length === 9);
  klick('#schreibkarte [data-sticker=stern]'); await warte(150);
  pruefe('Sticker erscheint, ist gewählt und hat Griffe', ersteBilder().length === 1 && ersteBilder()[0].classList.contains('gewaehlt') && !!$('#schreibkarte .g-drehen') && !!$('#schreibkarte .g-groesse'));
  pruefe('Auswahl-Knöpfe sichtbar', !$('#schreibkarte .bild-auswahl').hidden);
  $('#schreibkarte .antwort-flaeche').scrollIntoView({ block: 'center' }); await warte(300);
  await bild(prefix + 'I1-sticker');

  // --- Verschieben, Skalieren, Drehen
  let el = ersteBilder()[0];
  const x0 = maß(el, '--x'), y0 = maß(el, '--y'), b0 = maß(el, '--b');
  const [mx, my] = mitte(el);
  await ziehe(el, mx + 50, my + 30);
  el = ersteBilder()[0];
  pruefe('Verschieben: Sticker rutscht nach rechts unten', maß(el, '--x') > x0 && maß(el, '--y') > y0, `${x0}/${y0} → ${maß(el, '--x')}/${maß(el, '--y')}`);
  const [gx, gy] = mitte($('#schreibkarte .g-groesse'));
  await ziehe($('#schreibkarte .g-groesse'), gx + 40, gy + 40);
  pruefe('Skalieren: Sticker wird größer', maß(ersteBilder()[0], '--b') > b0, `${b0} → ${maß(ersteBilder()[0], '--b')}`);
  const [cx, cy] = mitte(ersteBilder()[0]);
  await ziehe($('#schreibkarte .g-drehen'), cx + 120, cy);
  pruefe('Drehen: Griff nach rechts ergibt 90°', Math.abs(parseFloat(ersteBilder()[0].style.getPropertyValue('--d')) - 90) < 1, ersteBilder()[0].style.getPropertyValue('--d'));
  await bild(prefix + 'I2-gedreht');

  // --- Text umfließt das Bild
  klick('#schreibkarte [data-bild-aktion=umfluss]'); await warte(200);
  const fluss = $('#schreibkarte .antwort-flaeche > .bild.umfluss');
  pruefe('Modus „Text umfließt“: Bild steht im Textfluss und schwebt', !!fluss && ['left', 'right'].includes(getComputedStyle(fluss).float), fluss && getComputedStyle(fluss).float);
  const f = $('#schreibkarte .antwort-flaeche').getBoundingClientRect();
  const box = { l: f.left + fluss.offsetLeft, t: f.top + fluss.offsetTop, r: f.left + fluss.offsetLeft + fluss.offsetWidth, b: f.top + fluss.offsetTop + fluss.offsetHeight };
  const bereich = document.createRange(); bereich.selectNodeContents($('#schreibkarte [data-feld=antwort]'));
  const zeilen = [...bereich.getClientRects()].filter(z => z.width > 2 && z.height > 2);
  const daneben = zeilen.filter(z => z.bottom > box.t + 1 && z.top < box.b - 1);
  const ueberlappt = daneben.filter(z => z.right > box.l + 1 && z.left < box.r - 1);
  pruefe('Text läuft neben dem Bild und überlappt es nicht', daneben.length > 0 && ueberlappt.length === 0, `Zeilen daneben ${daneben.length}, überlappend ${ueberlappt.length}`);
  await bild(prefix + 'I3-umfluss');
  klick('#schreibkarte [data-bild-aktion=ueber]'); await warte(150);
  pruefe('Zurück zu „Über dem Text“', !!$('#schreibkarte .bilderschicht .bild') && !$('#schreibkarte .antwort-flaeche > .bild'));
  klick('#schreibkarte [data-bild-aktion=umfluss]'); await warte(150);

  // --- Ein Foto einfügen (hier ein gezeichnetes Bild, 1600 × 1200 Punkte)
  const leinwand = document.createElement('canvas'); leinwand.width = 1600; leinwand.height = 1200;
  const c = leinwand.getContext('2d'); const verlauf = c.createLinearGradient(0, 0, 1600, 1200); verlauf.addColorStop(0, '#9bd9b9'); verlauf.addColorStop(1, '#bcaef0'); c.fillStyle = verlauf; c.fillRect(0, 0, 1600, 1200);
  c.fillStyle = '#fff'; c.font = '200px sans-serif'; c.fillText('ROM', 400, 700);
  const blob = await new Promise(r => leinwand.toBlob(r, 'image/jpeg', 0.95));
  const datei = new File([blob], 'rom.jpg', { type: 'image/jpeg' }), dt = new DataTransfer(); dt.items.add(datei);
  const eingabe = $('#schreibkarte [data-bild-datei]'); eingabe.files = dt.files; eingabe.dispatchEvent(new Event('change', { bubbles: true }));
  await warte(800);
  const foto = $$('#schreibkarte .bild img')[0];
  pruefe('Foto wird eingefügt und verkleinert (unter 450.000 Zeichen)', !!foto && foto.src.startsWith('data:image/jpeg') && foto.src.length < 450000, foto ? foto.src.length : 'kein Bild');
  pruefe('Foto behält das Seitenverhältnis 4:3', Math.abs(maß(ersteBilder().find(e => e.querySelector('img')), '--h') / maß(ersteBilder().find(e => e.querySelector('img')), '--b') - 0.75) < 0.01);
  const fehlerDatei = new DataTransfer(); fehlerDatei.items.add(new File(['kein bild'], 'text.txt', { type: 'text/plain' }));
  eingabe.files = fehlerDatei.files; eingabe.dispatchEvent(new Event('change', { bubbles: true })); await warte(300);
  pruefe('Eine Textdatei wird abgelehnt', ersteBilder().length === 2 && $('#hinweis').textContent.includes('kein Bild'), $('#hinweis').textContent);
  await bild(prefix + 'I4-foto');

  // --- Speichern
  $('#schreibkarte').requestSubmit(); await warte(400);
  const karte = daten().karten.at(-1);
  pruefe('Karte gespeichert mit zwei Bildern', karte?.bilder?.length === 2 && karte.antwort === TEXT, JSON.stringify(karte?.bilder?.map(b => [b.art, b.modus])));
  pruefe('Sticker gedreht gespeichert, Foto als Textadresse', karte.bilder.some(b => b.art === 'sticker' && Math.abs(b.drehung - 90) < 1 && b.modus === 'umfluss') && karte.bilder.some(b => b.art === 'bild' && b.quelle.startsWith('data:image/')), JSON.stringify(karte.bilder.map(b => [b.art, b.drehung, b.modus])));
  pruefe('Schreibkarte danach leer, ohne Bilder', ersteBilder().length === 0 && $('#schreibkarte [data-feld=antwort]').innerText.trim() === '');

  // --- Lernen
  klick('[data-aktion=ziehen]'); await warte(1200);
  pruefe('Offene Karte: Bilder da, aber vor dem Aufdecken unsichtbar', $$('#karte .bild').length === 2 && getComputedStyle($('#karte .antwort-flaeche')).opacity === '0');
  klick('#karte'); await warte(900);
  pruefe('Nach dem Aufdecken sichtbar', getComputedStyle($('#karte .antwort-flaeche')).opacity === '1');
  pruefe('Auf der Lernkarte nicht anfassbar', $$('#karte .bild').every(b => getComputedStyle(b).pointerEvents === 'none'));
  pruefe('Text umfließt auch auf der Lernkarte', !!$('#karte .antwort-flaeche > .bild.umfluss'));
  $('#karte').scrollIntoView({ block: 'center' }); await warte(300);
  await bild(prefix + 'I5-lernkarte');

  // --- Bearbeiten
  klick('#karte ~ .werkzeuge [data-aktion=karte-bearbeiten], .werkzeuge [data-aktion=karte-bearbeiten]'); await warte(600);
  pruefe('Bearbeiten-Fenster zeigt beide Bilder und den Text', $$('#dlg .bild').length === 2 && $('#dlg [data-feld=antwort]').innerText.trim() === TEXT);
  await bild(prefix + 'I6-dialog');
  zeiger($('#dlg .bild.umfluss'), 'pointerdown', ...mitte($('#dlg .bild.umfluss'))); zeiger(window, 'pointerup', 0, 0); await warte(100);
  klick('#dlg [data-bild-aktion=loeschen]'); await warte(100);
  pruefe('Bild im Fenster entfernt', $$('#dlg .bild').length === 1);
  $('#dlg form').requestSubmit($('#dlg button[value=ok]')); await warte(400);
  pruefe('Änderung gespeichert: nur noch ein Bild, Text unverändert', daten().karten.at(-1).bilder.length === 1 && daten().karten.at(-1).antwort === TEXT, JSON.stringify(daten().karten.at(-1).bilder?.length));

  // --- Alte Karten ohne Bilder funktionieren weiter
  // Karten aus der Zeit vor den Bildern haben kein Feld „bilder“. Eine zweite Seite im Rahmen lädt solche Daten frisch.
  localStorage.setItem('karteikarten.entwurf', JSON.stringify({ kategorien: [], karten: [{ id: 'alt1', kategorieId: 'alle', frage: 'Alte Frage', antwort: 'Alte Antwort', stand: 'neu' }], beispieleEntfernt: true }));
  const rahmen = document.createElement('iframe'); rahmen.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:800px;border:0;opacity:0'; rahmen.src = '/index.html'; document.body.append(rahmen);
  await new Promise(r => { rahmen.onload = r; }); await warte(1500);
  const d = rahmen.contentDocument;
  d.querySelector('[data-aktion=ziehen]').click(); await warte(1200);
  d.querySelector('#karte').click(); await warte(700);
  pruefe('Alte Karte ohne Bilder wird gelernt und zeigt ihren Text', d.querySelector('#karte .antwort')?.textContent === 'Alte Antwort' && d.querySelectorAll('#karte .bild').length === 0);
  d.querySelector('.werkzeuge [data-aktion=karte-bearbeiten]').click(); await warte(500);
  pruefe('Alte Karte lässt sich bearbeiten (mit Bild-Leiste, ohne Bilder)', d.querySelector('#dlg').open && !!d.querySelector('#dlg .bild-leiste') && d.querySelectorAll('#dlg .bild').length === 0 && d.querySelector('#dlg [data-feld=antwort]').innerText.trim() === 'Alte Antwort');
  rahmen.remove();
} catch (e) {
  bericht.push('ABBRUCH: ' + e.message + '  [' + (e.stack || '').split('\n')[0] + ']');
}
pruefe('Während des ganzen Durchlaufs keine Fehler im Browser', window.__fehler.length === 0, window.__fehler.join(' | '));
return bericht.join('\n');
