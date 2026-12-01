import { SCHLUESSEL, paket, pruefePaket, zusammenfuehren } from '../domain/zusammenfuehren.js';

// Sichern und Laden auf beiden Seiten (Karteikarten und Anti Brain Fog). Beide Seiten teilen denselben Speicher im Browser.
// Sichern: auf dem iPhone das Teilen-Menü (AirDrop, „In Dateien sichern“), am Mac ein Download.
// Laden: Datei wählen, mit diesem Gerät zusammenführen, Seite neu laden. Vorher wird der alte Stand als Notfallkopie behalten.
const NOTFALL = 'sicherung.vor-dem-laden';
const esc = s => String(s).replace(/[&<>"']/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));

function lesen() {
  const daten = {};
  for (const schluessel of Object.values(SCHLUESSEL)) {
    try {
      const roh = localStorage.getItem(schluessel);
      if (roh !== null) daten[schluessel] = JSON.parse(roh);
    } catch (e) { /* Unlesbares lassen wir weg, statt es mitzuschicken */ }
  }
  return daten;
}

/** Schreibt alle Werte. Klappt einer nicht (Speicher voll), kommt der alte Stand vollständig zurück. */
function schreiben(daten) {
  const vorher = Object.fromEntries(Object.keys(daten).map(k => [k, localStorage.getItem(k)]));
  try {
    for (const [k, v] of Object.entries(daten)) localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {
    for (const [k, v] of Object.entries(vorher)) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (x) { /* mehr geht nicht */ } }
    throw new Error('Der Speicher dieses Geräts ist voll. Nichts wurde geändert.');
  }
}

const dateiname = () => `karteikarten-sicherung-${new Date().toLocaleDateString('sv-SE')}.json`;
const zahlText = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

export const sicherungHtml = () => `
  <section class="sicherung" aria-label="Sichern und Laden">
    <h3 class="abschnitt">Mac und iPhone abgleichen</h3>
    <p class="hinweis-klein">Karten, Ergebnisse und Notizen mitnehmen: Auf dem einen Gerät sichern, die Datei per AirDrop oder iCloud Drive schicken, auf dem anderen laden. Beim Laden kommt beides zusammen, nichts geht verloren.</p>
    <div class="row-knoepfe">
      <button class="btn" data-sicherung="sichern">⬇︎ Sichern</button>
      <button class="btn" data-sicherung="laden">⬆︎ Laden</button>
    </div>
    <input type="file" accept="application/json,.json" hidden data-sicherung-datei>
    <p class="sicherung-status" aria-live="polite"></p>
  </section>`;

async function sichern(status) {
  const datei = new File([JSON.stringify(paket(lesen()))], dateiname(), { type: 'application/json' });
  // Auf dem Handy direkt ins Teilen-Menü, dort gibt es AirDrop und „In Dateien sichern“
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [datei] })) {
    try {
      await navigator.share({ files: [datei], title: 'Karteikarten-Sicherung' });
      status('Gesichert. Öffne die Datei auf dem anderen Gerät mit „Laden“.');
      return;
    } catch (e) {
      if (e.name === 'AbortError') return status('');
    }
  }
  const url = URL.createObjectURL(datei);
  const a = Object.assign(document.createElement('a'), { href: url, download: datei.name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  status(`Gesichert als „${datei.name}“ (im Ordner Downloads). Schick die Datei per AirDrop oder iCloud Drive auf das andere Gerät.`);
}

async function laden(datei, status) {
  let daten;
  try {
    daten = pruefePaket(JSON.parse(await datei.text()));
  } catch (e) {
    return status(e instanceof SyntaxError ? 'Diese Datei lässt sich nicht lesen. Ist es die richtige?' : e.message, true);
  }
  const hier = lesen();
  const { daten: neu, zaehler } = zusammenfuehren(hier, daten);
  try { localStorage.setItem(NOTFALL, JSON.stringify(paket(hier))); } catch (e) { /* ohne Notfallkopie geht es auch, das Zusammenführen löscht nichts */ }
  try {
    schreiben(neu);
  } catch (e) {
    return status(e.message, true);
  }
  const teile = [zahlText(zaehler.karten, 'neue Karte', 'neue Karten'), zahlText(zaehler.runden, 'neue Runde', 'neue Runden')];
  if (zaehler.kategorien) teile.push(zahlText(zaehler.kategorien, 'neue Kategorie', 'neue Kategorien'));
  status(`Geladen: ${teile.join(', ')}. Die Seite lädt gleich neu …`);
  setTimeout(() => location.reload(), 1600);
}

/** Einmal pro Seite: bedient alle Knöpfe aus sicherungHtml(), auch wenn sie später neu gezeichnet werden. */
export function bindeSicherung() {
  const statusIn = el => (text, fehler = false) => {
    const p = el.closest('.sicherung')?.querySelector('.sicherung-status');
    if (!p) return;
    p.innerHTML = esc(text);
    p.classList.toggle('falsch', fehler);
  };
  document.addEventListener('click', e => {
    const knopf = e.target.closest('[data-sicherung]');
    if (!knopf) return;
    const status = statusIn(knopf);
    if (knopf.dataset.sicherung === 'sichern') sichern(status).catch(x => status(`Sichern hat nicht geklappt: ${x.message}`, true));
    else knopf.closest('.sicherung').querySelector('[data-sicherung-datei]').click();
  });
  document.addEventListener('change', e => {
    const feld = e.target.closest?.('[data-sicherung-datei]');
    if (!feld?.files?.[0]) return;
    laden(feld.files[0], statusIn(feld)).finally(() => { feld.value = ''; });
  });
}
