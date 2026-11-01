import { MAX_BILDER, MODI, begrenze, drehe, hoehe, mitModus, neuesBild, rasteEin, seite, skaliere, verschiebe } from '../domain/bildelement.js';
import { verkleinere } from '../infrastructure/bild-verkleinerer.js';
import { bildHtml } from './bild-anzeige.js';

/**
 * Macht die untere Kartenhälfte bearbeitbar: Bilder und Sticker hinzufügen, mit dem Finger oder der Maus verschieben,
 * an der Ecke skalieren, am oberen Griff drehen und zwischen „über dem Text“ und „Text umfließt“ umschalten.
 *
 * flaeche      das Element .antwort-flaeche (enthält .bilderschicht und das Textelement mit data-antwort-text)
 * bilder       die Liste der Bildelemente, wird direkt verändert
 * beiAenderung wird nach jeder abgeschlossenen Änderung mit der Liste aufgerufen
 * meldung      zeigt eine kurze Nachricht, zum Beispiel einen Fehler
 */
export function bindeBildEditor({ flaeche, bilder, beiAenderung = () => {}, meldung = () => {} }) {
  const text = flaeche.querySelector('[data-antwort-text]');
  const schicht = flaeche.querySelector('.bilderschicht');
  const leiste = flaeche.parentElement.querySelector('.bild-leiste');
  let gewaehlt = null;

  const finde = id => bilder.find(b => b.id === id);
  const ersetze = neu => { bilder[bilder.findIndex(b => b.id === neu.id)] = neu; };
  const elementVon = id => flaeche.querySelector(`[data-bild="${CSS.escape(id)}"]`);

  function zeichne() {
    flaeche.querySelectorAll(':scope > .bild').forEach(el => el.remove());
    const html = b => bildHtml(b, { gewaehlt: b.id === gewaehlt });
    text.insertAdjacentHTML('beforebegin', bilder.filter(b => b.modus === MODI.UMFLUSS).map(html).join(''));
    schicht.innerHTML = bilder.filter(b => b.modus !== MODI.UMFLUSS).map(html).join('');
    const auswahl = leiste.querySelector('.bild-auswahl');
    auswahl.hidden = !gewaehlt;
    const modus = finde(gewaehlt)?.modus;
    leiste.querySelector('[data-bild-aktion="ueber"]').classList.toggle('aktiv', modus === MODI.UEBER);
    leiste.querySelector('[data-bild-aktion="umfluss"]').classList.toggle('aktiv', modus === MODI.UMFLUSS);
  }

  // Während des Ziehens nur die Maße des Elements nachführen, damit der Griff unter dem Finger bleibt
  function anwenden(b) {
    const el = elementVon(b.id);
    if (!el) return;
    el.style.cssText = `--x:${b.x};--y:${b.y};--b:${b.b};--h:${hoehe(b)};--d:${b.drehung}deg`;
    el.classList.toggle('links', b.modus === MODI.UMFLUSS && seite(b) === 'links');
    el.classList.toggle('rechts', b.modus === MODI.UMFLUSS && seite(b) === 'rechts');
  }

  function fuegeHinzu(bild) {
    if (bilder.length >= MAX_BILDER) return meldung(`Mehr als ${MAX_BILDER} Bilder pro Karte sind zu viel.`);
    bilder.push(bild);
    gewaehlt = bild.id;
    zeichne();
    beiAenderung(bilder);
  }

  // ---------- Verschieben, Skalieren, Drehen ----------
  flaeche.addEventListener('pointerdown', e => {
    const el = e.target.closest('.bild');
    if (!el || !flaeche.contains(el)) {
      if (gewaehlt) { gewaehlt = null; zeichne(); }
      return;
    }
    e.preventDefault();
    const id = el.dataset.bild;
    const art = e.target.closest('[data-griff]')?.dataset.griff ?? 'bewegen';
    const rechteck = flaeche.getBoundingClientRect();
    const breite = rechteck.width;
    const r = el.getBoundingClientRect();
    const mitteX = r.left + r.width / 2;
    const mitteY = r.top + r.height / 2;
    const abstand0 = Math.hypot(e.clientX - mitteX, e.clientY - mitteY) || 1;
    const start = { x: e.clientX, y: e.clientY };
    const b0 = { ...finde(id) };
    if (gewaehlt !== id) { gewaehlt = id; zeichne(); }

    const bewege = ev => {
      ev.preventDefault();
      let neu;
      if (art === 'groesse') neu = skaliere(b0, Math.hypot(ev.clientX - mitteX, ev.clientY - mitteY) / abstand0);
      else if (art === 'drehen') neu = drehe(b0, rasteEin((Math.atan2(ev.clientY - mitteY, ev.clientX - mitteX) * 180) / Math.PI + 90));
      else if (b0.modus === MODI.UMFLUSS) neu = begrenze({ ...b0, x: (ev.clientX - rechteck.left) / breite, y: b0.y + (ev.clientY - start.y) / breite });
      else neu = verschiebe(b0, (ev.clientX - start.x) / breite, (ev.clientY - start.y) / breite);
      ersetze(neu);
      anwenden(neu);
    };
    const ende = () => {
      window.removeEventListener('pointermove', bewege);
      window.removeEventListener('pointerup', ende);
      window.removeEventListener('pointercancel', ende);
      beiAenderung(bilder);
    };
    window.addEventListener('pointermove', bewege, { passive: false });
    window.addEventListener('pointerup', ende);
    window.addEventListener('pointercancel', ende);
  });

  // ---------- Knopfleiste ----------
  leiste.addEventListener('click', async e => {
    const sticker = e.target.closest('[data-sticker]');
    if (sticker) return fuegeHinzu(neuesBild({ art: 'sticker', quelle: sticker.dataset.sticker, verhaeltnis: 1, breite: 0.2 }));
    const aktion = e.target.closest('[data-bild-aktion]')?.dataset.bildAktion;
    if (aktion === 'datei') leiste.querySelector('[data-bild-datei]').click();
    else if (aktion === 'sticker') {
      const feld = leiste.querySelector('.sticker-feld');
      feld.hidden = !feld.hidden;
      e.target.closest('[data-bild-aktion]').setAttribute('aria-expanded', String(!feld.hidden));
    } else if ((aktion === 'ueber' || aktion === 'umfluss') && gewaehlt) {
      ersetze(mitModus(finde(gewaehlt), aktion === 'ueber' ? MODI.UEBER : MODI.UMFLUSS));
      zeichne();
      beiAenderung(bilder);
    } else if (aktion === 'loeschen' && gewaehlt) {
      bilder.splice(bilder.findIndex(b => b.id === gewaehlt), 1);
      gewaehlt = null;
      zeichne();
      beiAenderung(bilder);
    }
  });

  leiste.querySelector('[data-bild-datei]').addEventListener('change', async e => {
    const datei = e.target.files[0];
    e.target.value = '';
    if (!datei) return;
    try {
      const { quelle, verhaeltnis } = await verkleinere(datei);
      fuegeHinzu(neuesBild({ art: 'bild', quelle, verhaeltnis, breite: verhaeltnis > 1.4 ? 0.28 : 0.4 }));
    } catch (fehler) { meldung(fehler.message); }
  });

  // Der Text darf nur Text enthalten (Einfügen aus Webseiten bringt sonst Formatierung mit)
  if (text.isContentEditable !== undefined) {
    text.contentEditable = 'plaintext-only';
    if (text.contentEditable !== 'plaintext-only') text.contentEditable = 'true';
  }

  zeichne();
  return { zeichne };
}
