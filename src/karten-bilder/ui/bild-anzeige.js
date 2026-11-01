import { MODI, hoehe, seite } from '../domain/bildelement.js';
import { STICKER, stickerSvg } from '../domain/sticker.js';

const esc = s => String(s).replace(/[&<>"']/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));

/** Ein Bild oder Sticker. Mit `gewaehlt` kommen die Griffe zum Drehen und Skalieren dazu. */
export function bildHtml(bild, { gewaehlt = false } = {}) {
  const inhalt = bild.art === 'sticker' ? stickerSvg(bild.quelle) : `<img src="${esc(bild.quelle)}" alt="" draggable="false">`;
  // Nur Zahlen ins style-Attribut, auch wenn die Daten später aus einer importierten Datei stammen
  const stil = `--x:${Number(bild.x)};--y:${Number(bild.y)};--b:${Number(bild.b)};--h:${Number(hoehe(bild))};--d:${Number(bild.drehung)}deg`;
  const lage = bild.modus === MODI.UMFLUSS ? `umfluss ${seite(bild)}` : 'ueber';
  return `<div class="bild ${lage} ${gewaehlt ? 'gewaehlt' : ''}" data-bild="${esc(bild.id)}" style="${stil}">`
    + `<span class="bild-inhalt">${inhalt}</span>`
    + (gewaehlt ? '<span class="griff g-drehen" data-griff="drehen" title="Drehen"></span><span class="griff g-groesse" data-griff="groesse" title="Größe ändern"></span>' : '')
    + '</div>';
}

/**
 * Die Fläche der unteren Kartenhälfte: erst die Bilder, um die der Text herumfließt (sie stehen im Textfluss),
 * dann die Ebene für freie Bilder, dann der Text. `textHtml` muss ein Element mit data-antwort-text sein.
 */
export function antwortFlaeche(bilder, textHtml, { bearbeiten = false } = {}) {
  const fluss = bilder.filter(b => b.modus === MODI.UMFLUSS).map(b => bildHtml(b)).join('');
  const frei = bilder.filter(b => b.modus !== MODI.UMFLUSS).map(b => bildHtml(b)).join('');
  return `<div class="antwort-flaeche ${bearbeiten ? 'bearbeiten' : ''}">${fluss}<div class="bilderschicht">${frei}</div>${textHtml}</div>`;
}

/** Die Knopfleiste unter dem Text: Bild hinzufügen, Sticker wählen, gewähltes Bild anpassen. */
export function bildLeisteHtml() {
  return `
    <div class="bild-leiste">
      <button type="button" class="bild-knopf" data-bild-aktion="datei">Bild</button>
      <button type="button" class="bild-knopf" data-bild-aktion="sticker" aria-expanded="false">Sticker</button>
      <span class="bild-auswahl" hidden>
        <button type="button" class="bild-knopf" data-bild-aktion="ueber">Über dem Text</button>
        <button type="button" class="bild-knopf" data-bild-aktion="umfluss">Text umfließt</button>
        <button type="button" class="bild-knopf warn" data-bild-aktion="loeschen">Entfernen</button>
      </span>
      <input type="file" accept="image/*" hidden data-bild-datei>
      <div class="sticker-feld" hidden>${STICKER.map(s => `<button type="button" class="sticker-knopf" data-sticker="${s.id}" aria-label="${s.name}">${stickerSvg(s.id)}</button>`).join('')}</div>
    </div>`;
}
