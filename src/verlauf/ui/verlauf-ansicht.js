import { esc, formatDelta, formatWert, sekunden, symbolHtml } from '../../shared/training/ansichten.js';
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

// Zettel: für jedes Spiel und jede Stufe ein eigener Zettel mit Bestwert, kleinem Diagramm und allen Runden samt Notizfeld
export function erzeugeVerlauf({ ergebnisse, spiele }) {
  const dienst = new VerlaufService({ ergebnisse, notizen: new LocalStorageNotizRepository() });
  const zustand = { spiel: null, stufe: null, art: 'punkte' };
  const bestName = spiel => (spiel.einheit === 'sekunden' ? 'Bestzeit' : 'Bestwert');

  return {
    zeige(ansicht) {
      const kopf = (zurueck, titel) => `<div class="runde-kopf"><button class="link" data-aktion="${zurueck}">${zurueck === 'spiele' ? '‹ Alle Spiele' : '‹ Alle Zettel'}</button><span class="spiel-titel">${titel}</span></div>`;

      // Übersicht: alle Zettel, nach Spiel geordnet
      const zeichneUebersicht = () => {
        ansicht.innerHTML = `
          ${kopf('spiele', '📊 Verlauf')}
          <p class="einleitung">Jedes Spiel hat auf jeder Stufe einen eigenen Zettel. Tippe einen an.</p>
          ${spiele.map(spiel => `
            <h3 class="abschnitt">${esc(spiel.zeichen)} ${esc(spiel.name)}</h3>
            <div class="zettel-raster">${Stufe.ALLE.map(stufe => {
              const { zusammenfassung: z } = dienst.verlauf(spiel.schluessel, stufe.schluessel);
              return `<button class="zettel-mini ${z ? '' : 'leer'}" data-aktion="v-zettel" data-spiel="${spiel.schluessel}" data-stufe="${stufe.schluessel}">
                <span class="zettel-sterne" aria-hidden="true">${stufe.sterne}</span>
                <b>${esc(stufe.name)}</b>
                <small>${z ? `${z.anzahl} ${z.anzahl === 1 ? 'Runde' : 'Runden'} · ${bestName(spiel)} ${esc(formatWert(spiel.einheit, z.bester))}` : 'noch nicht gespielt'}</small>
              </button>`;
            }).join('')}</div>`).join('')}`;
      };

      // Ein Zettel: Bestwert ganz oben, darunter das kleine Diagramm, dann alle Runden, die neueste zuerst
      const zeichneZettel = () => {
        const spiel = spiele.find(s => s.schluessel === zustand.spiel);
        const stufe = Stufe.von(zustand.stufe);
        const { eintraege, zusammenfassung: z } = dienst.verlauf(spiel.schluessel, stufe.schluessel);
        const format = { formatWert: w => formatWert(spiel.einheit, w), formatDelta: d => formatDelta(spiel.einheit, d), kleinerIstBesser: spiel.kleinerIstBesser };
        const titel = `${esc(spiel.zeichen)} ${esc(spiel.name)} · ${stufe.sterne} ${esc(stufe.name)}`;
        if (!z) {
          ansicht.innerHTML = `${kopf('v-zurueck', titel)}<article class="zettel"><p class="hinweis-klein">Auf diesem Zettel steht noch nichts. Spiele eine Runde, dann erscheint sie hier mit Tag, Uhrzeit und Veränderung.</p></article>`;
          return;
        }
        const besterEintrag = eintraege.find(e => e.wert === z.bester);
        const gesamt = z.anzahl < 2 ? '' : ` · seit der ersten Runde <b class="${z.besser === true ? 'gut' : z.besser === false ? 'schlecht' : ''}">${formatDelta(spiel.einheit, z.seitErster)}</b>`;
        ansicht.innerHTML = `
          ${kopf('v-zurueck', titel)}
          <article class="zettel">
            <header class="zettel-best">
              <small>${symbolHtml('👑')} ${bestName(spiel)}</small>
              <b>${formatWert(spiel.einheit, z.bester)}</b>
              ${besterEintrag.name ? `<span class="zettel-halter">von ${esc(besterEintrag.name)}</span>` : ''}
              <span>${datum(besterEintrag.zeitpunkt)}</span>
            </header>
            <p class="v-zusammen"><b>${z.anzahl}</b> ${z.anzahl === 1 ? 'Runde' : 'Runden'} · zuletzt <b>${formatWert(spiel.einheit, z.letzter)}</b>${gesamt}</p>
            <div class="v-diagramm">
              <div class="v-art" role="group" aria-label="Anzeige">${ARTEN.map(([schluessel, name]) => `<button class="${zustand.art === schluessel ? 'aktiv' : ''}" data-aktion="v-art" data-art="${schluessel}">${name}</button>`).join('')}</div>
              ${diagrammSvg({ eintraege, art: zustand.art, hoehe: 120, ...format })}
            </div>
            <ol class="zettel-liste">${[...eintraege].reverse().map(e => `
              <li class="zettel-zeile">
                <span class="zz-wann">${e.rekord ? `<span class="zz-krone" title="Neuer Rekord">${symbolHtml('👑')}</span> ` : ''}${datum(e.zeitpunkt)}${e.name ? ` · ${esc(e.name)}` : ''}</span>
                <span class="zz-wert">${formatWert(spiel.einheit, e.wert)}</span>
                ${deltaHtml(spiel, e)}
                <input class="v-notiz" data-notiz="${esc(e.id)}" value="${esc(e.notiz)}" maxlength="300" placeholder="Notiz …" aria-label="Notiz zu dieser Runde">
                <span class="zz-details">${esc(details(e))}</span>
              </li>`).join('')}</ol>
          </article>`;
      };
      const zeichne = () => (zustand.spiel ? zeichneZettel() : zeichneUebersicht());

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
          if (aktion === 'v-zettel') { zustand.spiel = el.dataset.spiel; zustand.stufe = el.dataset.stufe; }
          else if (aktion === 'v-zurueck') { zustand.spiel = null; zustand.stufe = null; }
          else if (aktion === 'v-art') zustand.art = el.dataset.art;
          else return;
          zeichne();
          if (aktion !== 'v-art') window.scrollTo({ top: 0 });
        },
        taste() {}
      };
    }
  };
}
