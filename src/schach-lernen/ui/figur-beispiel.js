import { esc } from '../../shared/training/ansichten.js';
import { Figur } from '../domain/figur.js';
import { BEISPIELE } from '../domain/beispiele.js';
import { LEKTIONEN } from '../domain/lektionen.js';
import { alsFen, stellung } from '../domain/regeln.js';
import { feldVon, zuege } from '../domain/zuege.js';
import { zeigeFilm } from './brett-film.js';

// Beispiele der Figuren („So zieht …“) und Regel-Lektionen, beide im selben Fenster (brett-film.js).
const artikel = f => (f.pronomen === 'sie' ? 'die' : 'der');
const zumZur = f => (f.pronomen === 'sie' ? 'zur' : 'zum');

/** Das Beispiel einer Figur: Punkte zeigen ihre Felder, Ringe die Figuren, die sie schlagen kann. */
export function oeffneBeispiel(schluessel, beiEnde) {
  const figur = Figur.von(schluessel);
  const szenen = BEISPIELE[schluessel].map(b => {
    const brett = new Map(Object.entries(b.andere).map(([feld, [art, farbe]]) => [feld, { figur: art, farbe }]));
    const ziele = zuege(schluessel, b.von, brett);
    brett.set(b.von, { figur: schluessel, farbe: 'weiss' });
    return {
      fen: alsFen(stellung(brett)), text: b.text, start: b.von,
      punkte: ziele.filter(f => !brett.has(f)), ringe: ziele.filter(f => brett.has(f)),
      zuege: b.zuege.map(weg => ({ weg: [b.von, ...weg], ...(schluessel === 'bauer' && feldVon(weg.at(-1)).reihe === 7 ? { wird: 'dame' } : {}) }))
    };
  });
  return zeigeFilm({
    titel: `So zieht ${artikel(figur)} ${figur.name}`, zeichen: figur.zeichen, kurz: figur.kurz, szenen, beiEnde,
    mehr: { titel: `Mehr ${zumZur(figur)} ${figur.name}`, text: figur.erklaerung, liste: figur.tipps }
  });
}

/** Eine Regel-Lektion (siehe domain/lektionen.js). */
export function oeffneLektion(schluessel, beiEnde) {
  const l = LEKTIONEN[schluessel];
  return zeigeFilm({ titel: l.titel, kurz: l.kurz, szenen: l.szenen, beiEnde });
}

/** Sechs Knöpfe, einer pro Figur, und darunter einer pro Regel. Antippen öffnet Beispiel oder Lektion. */
export const figurenKnoepfeHtml = () => `
  <h3 class="abschnitt">So ziehen die Figuren</h3>
  <div class="figuren-raster">${Figur.ALLE.map(f => `
    <button class="figur-knopf" data-figur-beispiel="${f.schluessel}" aria-label="Beispiel: So zieht ${artikel(f)} ${esc(f.name)}">
      <span class="fk-zeichen" aria-hidden="true">${f.zeichen}</span>
      <b>${esc(f.name)}</b>
      <small>▶ Beispiel</small>
    </button>`).join('')}</div>
  <h3 class="abschnitt">Die Regeln zum Nachschlagen</h3>
  <div class="regel-liste">${Object.entries(LEKTIONEN).map(([k, l]) => `
    <button class="regel-knopf" data-lektion="${k}"><b>${esc(l.titel)}</b><small>${esc(l.kurz)}</small></button>`).join('')}</div>`;

/** Einmal pro Seite: Knöpfe mit data-figur-beispiel oder data-lektion öffnen das passende Fenster. */
export function bindeBeispielKnoepfe() {
  document.addEventListener('click', e => {
    const knopf = e.target.closest('[data-figur-beispiel], [data-lektion]');
    if (!knopf) return;
    if (knopf.dataset.figurBeispiel) oeffneBeispiel(knopf.dataset.figurBeispiel);
    else if (knopf.dataset.lektion) oeffneLektion(knopf.dataset.lektion);
  });
}
