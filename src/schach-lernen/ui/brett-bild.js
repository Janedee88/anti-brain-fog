import { Figur } from '../domain/figur.js';
import { ausFen } from '../domain/regeln.js';
import { feldName, feldVon } from '../domain/zuege.js';

// Pfeile und ein ganzes Brett als SVG. Die Pfeile liegen als Ebene über einem 8 × 8-Brett (Koordinaten 0 bis 8).
// Das ganze Brett als Bild brauchen die Karteikarten (Fehler werden Karten), dort gibt es kein CSS von Anti Brain Fog.
const FARBE = { rot: '#d4533f', gruen: '#2e9e6b', blau: '#3a78d8' };
const mitte = feld => { const { spalte, reihe } = feldVon(feld); return [spalte + 0.5, 7 - reihe + 0.5]; };

function pfeil([von, nach, farbe = 'rot'], i) {
  const [x1, y1] = mitte(von);
  const [x2, y2] = mitte(nach);
  const laenge = Math.hypot(x2 - x1, y2 - y1) || 1;
  // Der Pfeil endet etwas vor der Mitte des Zielfeldes, damit die Spitze die Figur nicht verdeckt
  const kuerzer = 0.28 / laenge;
  const xe = x2 - (x2 - x1) * kuerzer;
  const ye = y2 - (y2 - y1) * kuerzer;
  return `<line x1="${x1}" y1="${y1}" x2="${xe}" y2="${ye}" stroke="${FARBE[farbe]}" stroke-width=".16" stroke-linecap="round" marker-end="url(#spitze-${farbe})" opacity=".85" data-pfeil="${i}"/>`;
}

const spitzen = () => Object.entries(FARBE).map(([n, f]) => `<marker id="spitze-${n}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${f}"/></marker>`).join('');

/** Pfeile als Ebene über dem Brett. pfeile: [[von, nach, 'rot' | 'gruen' | 'blau']] */
export const pfeileSvg = pfeile => (pfeile.length
  ? `<svg class="pfeil-ebene" viewBox="0 0 8 8" aria-hidden="true"><defs>${spitzen()}</defs>${pfeile.map(pfeil).join('')}</svg>`
  : '');

/**
 * Ein ganzes Brett als eigenständiges SVG (ohne fremdes CSS), zum Beispiel für Karteikarten.
 * markiert: { feld: 'ziel' | 'falsch' | 'start' | 'schach' }, pfeile wie oben.
 */
export function brettSvg(fen, { markiert = {}, pfeile = [] } = {}) {
  const { brett } = ausFen(fen);
  let felder = '';
  let steine = '';
  for (let r = 7; r >= 0; r--) {
    for (let s = 0; s < 8; s++) {
      const name = feldName(s, r);
      const x = s, y = 7 - r;
      felder += `<rect x="${x}" y="${y}" width="1" height="1" fill="${(s + r) % 2 === 0 ? '#b7cbd9' : '#f4efe4'}"/>`;
      const m = markiert[name];
      if (m === 'start') felder += `<rect x="${x + 0.05}" y="${y + 0.05}" width=".9" height=".9" fill="none" stroke="#c18a00" stroke-width=".08"/>`;
      if (m === 'schach') felder += `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".46" fill="rgba(212,83,63,.35)"/>`;
      if (m === 'ziel') felder += `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".16" fill="rgba(46,158,107,.85)"/>`;
      if (m === 'falsch') felder += `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".16" fill="rgba(212,83,63,.85)"/>`;
      const stein = brett.get(name);
      if (stein) {
        const weiss = stein.farbe === 'weiss';
        steine += `<text x="${x + 0.5}" y="${y + 0.8}" text-anchor="middle" font-size=".82" font-family="Apple Symbols, Segoe UI Symbol, sans-serif" fill="${weiss ? '#fff' : '#2b2f3a'}" ${weiss ? 'stroke="#2b2f3a" stroke-width=".035" paint-order="stroke"' : ''}>${Figur.von(stein.figur).zeichen}</text>`;
      }
      if (r === 0) felder += `<text x="${x + 0.92}" y="${y + 0.95}" text-anchor="end" font-size=".2" font-family="sans-serif" fill="#2b2f3a" opacity=".6">${'abcdefgh'[s]}</text>`;
      if (s === 0) felder += `<text x="${x + 0.06}" y="${y + 0.24}" font-size=".2" font-family="sans-serif" fill="#2b2f3a" opacity=".6">${r + 1}</text>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" class="schach-bild" role="img" aria-label="Schachbrett"><defs>${spitzen()}</defs>${felder}${steine}${pfeile.map(pfeil).join('')}</svg>`;
}
