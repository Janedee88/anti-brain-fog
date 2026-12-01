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

// Markierungen eines Feldes. Punkte: Lösung ('ziel') oder Fehler ('falsch'). Ringe: selbst angetippt ('gewaehlt'),
// dann nach dem Aufdecken bewertet ('richtig', 'daneben', 'fehlt' = übersehen).
const RING = { gewaehlt: '#3a78d8', richtig: '#2e9e6b', daneben: '#d4533f' };
function markierung(m, x, y) {
  switch (m) {
    case 'start': return `<rect x="${x + 0.05}" y="${y + 0.05}" width=".9" height=".9" fill="none" stroke="#c18a00" stroke-width=".08"/>`;
    case 'schach': return `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".46" fill="rgba(212,83,63,.35)"/>`;
    case 'ziel': return `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".16" fill="rgba(46,158,107,.85)"/>`;
    case 'falsch': return `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".16" fill="rgba(212,83,63,.85)"/>`;
    case 'fehlt': return `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".36" fill="rgba(217,164,0,.25)" stroke="#d9a400" stroke-width=".07" stroke-dasharray=".12 .08"/>`;
    default: return RING[m] ? `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".36" fill="${RING[m]}33" stroke="${RING[m]}" stroke-width=".08"/>` : '';
  }
}

/**
 * Ein ganzes Brett als eigenständiges SVG (ohne fremdes CSS), zum Beispiel für Karteikarten.
 * markiert: { feld: Markierung oder Liste von Markierungen } (siehe oben), pfeile wie oben.
 * antippbar: Jedes Feld trägt data-aktion="schach-feld" und data-feld, alles darüber lässt Klicks durch.
 */
export function brettSvg(fen, { markiert = {}, pfeile = [], antippbar = false } = {}) {
  const { brett } = ausFen(fen);
  let felder = '';
  let oben = '';
  for (let r = 7; r >= 0; r--) {
    for (let s = 0; s < 8; s++) {
      const name = feldName(s, r);
      const x = s, y = 7 - r;
      const tipp = antippbar ? ` data-aktion="schach-feld" data-feld="${name}"` : '';
      felder += `<rect x="${x}" y="${y}" width="1" height="1" fill="${(s + r) % 2 === 0 ? '#b7cbd9' : '#f4efe4'}"${tipp}/>`;
      for (const m of [].concat(markiert[name] ?? [])) oben += markierung(m, x, y);
      const stein = brett.get(name);
      if (stein) {
        const weiss = stein.farbe === 'weiss';
        oben += `<text x="${x + 0.5}" y="${y + 0.8}" text-anchor="middle" font-size=".82" font-family="Apple Symbols, Segoe UI Symbol, sans-serif" fill="${weiss ? '#fff' : '#2b2f3a'}" ${weiss ? 'stroke="#2b2f3a" stroke-width=".035" paint-order="stroke"' : ''}>${Figur.von(stein.figur).zeichen}</text>`;
      }
      if (r === 0) oben += `<text x="${x + 0.92}" y="${y + 0.95}" text-anchor="end" font-size=".2" font-family="sans-serif" fill="#2b2f3a" opacity=".6">${'abcdefgh'[s]}</text>`;
      if (s === 0) oben += `<text x="${x + 0.06}" y="${y + 0.24}" font-size=".2" font-family="sans-serif" fill="#2b2f3a" opacity=".6">${r + 1}</text>`;
    }
  }
  // Figuren, Markierungen und Pfeile liegen über den Feldern und dürfen Klicks nicht abfangen
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" class="schach-bild" role="img" aria-label="Schachbrett"><defs>${spitzen()}</defs>${felder}<g pointer-events="none">${oben}${pfeile.map(pfeil).join('')}</g></svg>`;
}
