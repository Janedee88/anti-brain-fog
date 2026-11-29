import { esc } from '../../shared/training/ansichten.js';
import { TagesraetselService } from '../application/tagesraetsel-service.js';
import { fehlerAlsKarten } from '../infrastructure/karteikarten-ablage.js';
import { aufgabeAnsicht, aufgabeHtml } from './aufgabe-ansicht.js';

// Das Rätsel des Tages auf der Startseite von Anti Brain Fog: eine Kachel und die Ansicht zum Lösen.
const SCHLUESSEL = 'anti-brain-fog.tagesraetsel.v1';
const speicher = {
  lesen() { try { return JSON.parse(localStorage.getItem(SCHLUESSEL)) ?? {}; } catch (e) { return {}; } },
  schreiben(stand) { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(stand)); } catch (e) { /* nicht schlimm */ } }
};
const schoenesDatum = datum => new Date(`${datum}T12:00:00`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
const serieText = n => (n ? `🔥 ${n} ${n === 1 ? 'Tag' : 'Tage'} in Folge` : '');

export function erzeugeTagesraetsel({ ergebnisse }) {
  const dienst = new TagesraetselService({ ergebnisse, speicher, fehlerAblage: fehlerAlsKarten });

  return {
    /** Die Kachel für die Startseite: offen, gelöst oder daneben, dazu die Serie. */
    kachelHtml() {
      const r = dienst.heute();
      const stand = !r.versuch ? 'Neu' : r.versuch.richtig ? '✓ Gelöst' : 'Versucht';
      return `
        <button class="grad tagesraetsel ${r.versuch ? 'erledigt' : 'offen'}" data-aktion="tagesraetsel">
          <span class="grad-zeichen" aria-hidden="true">♞</span>
          <span class="grad-text"><b>Rätsel des Tages</b><small>${esc(r.titel)}</small></span>
          <span class="grad-best"><b>${stand}</b>${r.serie ? `<br>${serieText(r.serie)}` : ''}</span>
        </button>`;
    },

    /** fertig(): zurück zur Startseite (und den Nebel neu berechnen). */
    zeige(ansicht, { fertig }) {
      const r = dienst.heute();
      ansicht.innerHTML = `
        <div class="runde-kopf"><button class="link" data-aktion="front">‹ Zurück</button><span class="spiel-titel">♞ Rätsel des Tages</span></div>
        <p class="aufgabe-nr">${esc(schoenesDatum(r.datum))} · ${esc(r.titel)}${r.versuch ? ' · heute schon gespielt, zählt nicht mehr' : ''}</p>
        ${aufgabeHtml()}`;
      const sicht = aufgabeAnsicht(ansicht, {
        beiAntwort: antwort => {
          const e = dienst.antworten(antwort);
          if (e.gezaehlt) {
            const serie = dienst.heute().serie;
            const zusatz = [serieText(serie), e.neueKarten ? '📇 Als Karteikarte gespeichert.' : ''].filter(Boolean).join(' · ');
            if (zusatz) setTimeout(() => ansicht.querySelector('#tipp')?.insertAdjacentHTML('beforeend', `<span class="raetsel-serie">${esc(zusatz)}</span>`));
          }
          return e;
        },
        beiWeiter: fertig
      });
      sicht.weiterText = 'Fertig';
      sicht.zeige(r.aufgabe);
      return { stoppe: () => sicht.stoppe(), klick: el => sicht.klick(el), taste: e => sicht.taste(e) };
    }
  };
}
