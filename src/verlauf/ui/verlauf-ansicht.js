import { esc, formatDelta, formatWert, sekunden } from '../../shared/training/ansichten.js';
import { Stufe } from '../../shared/training/stufe.js';
import { VerlaufService } from '../application/verlauf-service.js';
import { LocalStorageNotizRepository } from '../infrastructure/local-storage-notiz-repository.js';
import { diagrammSvg } from './diagramm.js';

const ARTEN = [['linie', 'Linie'], ['balken', 'Balken'], ['punkte', 'Punkte + Trend']];

const datum = t => {
  const d = new Date(t);
  return `${d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })} · ${d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr`;
};

// Einzelheiten je nach Art der Runde: Zeitspiele zeigen die Zeit pro Aufgabe, die anderen die Treffer
function details(e) {
  if (e.dauerMs !== undefined) return `Ø ${sekunden(e.gesamtMs / e.anzahl)} pro Aufgabe · ${e.fehler} Fehler`;
  if (e.treffer !== undefined && e.anzahl) return `${e.treffer} von ${e.anzahl} Treffern`;
  if (e.treffer !== undefined) return `${e.treffer} richtig · ${e.fehler} Fehler`;
  return '';
}

const deltaHtml = (spiel, e) => {
  if (e.delta === null) return '<span class="v-delta gleich">erste Runde</span>';
  const pfeil = e.delta > 0 ? '▲' : e.delta < 0 ? '▼' : '';
  const klasse = e.besser === true ? 'besser' : e.besser === false ? 'schlechter' : 'gleich';
  return `<span class="v-delta ${klasse}" title="Veränderung zur vorherigen Runde">${pfeil} ${formatDelta(spiel.einheit, e.delta)}</span>`;
};

// Verlauf aller Spiele: pro Spiel und Stufe die Runden mit Veränderung, Notizfeld und Diagramm
export function erzeugeVerlauf({ ergebnisse, spiele }) {
  const dienst = new VerlaufService({ ergebnisse, notizen: new LocalStorageNotizRepository() });
  const zustand = { spiel: null, stufe: null, art: 'linie' };

  return {
    zeige(ansicht) {
      const zeichne = () => {
        const uebersicht = dienst.uebersicht();
        const mitRunden = spiele.filter(s => uebersicht[s.schluessel]);
        const kopf = '<div class="runde-kopf"><button class="link" data-aktion="spiele">‹ Alle Spiele</button><span class="spiel-titel">📊 Verlauf</span></div>';
        if (!mitRunden.length) {
          ansicht.innerHTML = `${kopf}<p class="einleitung">Noch keine Runden gespielt. Spiele eine Runde, dann erscheint sie hier mit Tag, Uhrzeit und Veränderung.</p>`;
          return;
        }
        if (!mitRunden.some(s => s.schluessel === zustand.spiel)) zustand.spiel = mitRunden[0].schluessel;
        const spiel = mitRunden.find(s => s.schluessel === zustand.spiel);
        const stufenZahl = uebersicht[spiel.schluessel];
        const stufen = Stufe.ALLE.filter(s => stufenZahl[s.schluessel]);
        if (!stufen.some(s => s.schluessel === zustand.stufe)) zustand.stufe = stufen[0].schluessel;

        const { eintraege, zusammenfassung: z } = dienst.verlauf(spiel.schluessel, zustand.stufe);
        const kleiner = spiel.kleinerIstBesser;
        const format = { formatWert: w => formatWert(spiel.einheit, w), formatDelta: d => formatDelta(spiel.einheit, d), kleinerIstBesser: kleiner };
        const gesamt = z.anzahl < 2 ? '' : ` · seit der ersten Runde <b class="${z.besser === true ? 'gut' : z.besser === false ? 'schlecht' : ''}">${formatDelta(spiel.einheit, z.seitErster)}</b>`;

        ansicht.innerHTML = `
          ${kopf}
          <div class="v-chips" role="group" aria-label="Spiel">${mitRunden.map(s => `
            <button class="v-chip ${s.schluessel === spiel.schluessel ? 'aktiv' : ''}" data-aktion="v-spiel" data-spiel="${s.schluessel}">${esc(s.zeichen)} ${esc(s.name)} <small>${Object.values(uebersicht[s.schluessel]).reduce((a, c) => a + c, 0)}</small></button>`).join('')}</div>
          <div class="v-chips" role="group" aria-label="Stufe">${stufen.map(s => `
            <button class="v-chip ${s.schluessel === zustand.stufe ? 'aktiv' : ''}" data-aktion="v-stufe" data-stufe="${s.schluessel}">${s.sterne} ${esc(s.name)} <small>${stufenZahl[s.schluessel]}</small></button>`).join('')}</div>
          <p class="v-zusammen"><b>${z.anzahl}</b> ${z.anzahl === 1 ? 'Runde' : 'Runden'} · Bestwert <b>${formatWert(spiel.einheit, z.bester)}</b> · zuletzt <b>${formatWert(spiel.einheit, z.letzter)}</b>${gesamt}</p>
          <div class="v-diagramm">
            <div class="v-art" role="group" aria-label="Anzeige">${ARTEN.map(([schluessel, name]) => `<button class="${zustand.art === schluessel ? 'aktiv' : ''}" data-aktion="v-art" data-art="${schluessel}">${name}</button>`).join('')}</div>
            ${diagrammSvg({ eintraege, art: zustand.art, ...format })}
            <p class="hinweis-klein" style="margin:0">Oben ist besser. Grün = besser als die Runde davor, rot = schlechter.</p>
          </div>
          <ol class="v-liste">${[...eintraege].reverse().map(e => `
            <li class="v-eintrag">
              <div class="v-zeile"><span class="v-datum">${datum(e.zeitpunkt)}</span>${deltaHtml(spiel, e)}</div>
              <div class="v-zeile"><span class="v-wert">${formatWert(spiel.einheit, e.wert)}</span><span class="v-details">${esc(details(e))}</span></div>
              <input class="v-notiz" data-notiz="${esc(e.id)}" value="${esc(e.notiz)}" maxlength="300" placeholder="Notiz …" aria-label="Notiz zu dieser Runde">
            </li>`).join('')}</ol>`;
      };

      // Notizen werden gespeichert, sobald man das Feld verlässt
      const beiAenderung = e => {
        const feld = e.target.closest?.('.v-notiz');
        if (!feld) return;
        dienst.notizSpeichern(feld.dataset.notiz, feld.value);
        feld.classList.add('gespeichert');
        setTimeout(() => feld.classList.remove('gespeichert'), 1200);
      };
      ansicht.addEventListener('change', beiAenderung);
      zeichne();

      return {
        stoppe: () => ansicht.removeEventListener('change', beiAenderung),
        klick(el) {
          const aktion = el.dataset.aktion;
          if (aktion === 'v-spiel') { zustand.spiel = el.dataset.spiel; zustand.stufe = null; }
          else if (aktion === 'v-stufe') zustand.stufe = el.dataset.stufe;
          else if (aktion === 'v-art') zustand.art = el.dataset.art;
          else return;
          zeichne();
        },
        taste() {}
      };
    }
  };
}
