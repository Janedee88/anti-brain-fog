import { esc } from '../../shared/training/ansichten.js';
import { trendlinie } from '../domain/verlaufsberechnung.js';

const BREITE = 320;
const HOEHE = 190;
const LINKS = 48;
const RECHTS = 12;
const OBEN = 14;
const UNTEN = 26;
const GOLD = '#c18a00';
const FARBE = { besser: '#2e9e6b', schlechter: '#d4533f', gleich: GOLD };

const farbeVon = e => (e.besser === true ? FARBE.besser : e.besser === false ? FARBE.schlechter : FARBE.gleich);
const tag = t => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' });
const tagUndZeit = t => `${tag(t)} ${new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`;

/**
 * Zeichnet den Verlauf als SVG. art: 'linie', 'balken' oder 'punkte' (Punkte mit Trendgerade).
 * „Oben ist besser“: bei Zeiten steht der kleinste Wert oben, so zeigt jede Verbesserung nach oben.
 */
export function diagrammSvg({ eintraege, art, formatWert, formatDelta, kleinerIstBesser, hoehe = HOEHE }) {
  const daten = eintraege.slice(-30);
  const n = daten.length;
  if (n < 2) return '<p class="hinweis-klein">Ab zwei Runden zeigt sich hier die Entwicklung.</p>';

  const werte = daten.map(e => e.wert);
  let min = Math.min(...werte);
  let max = Math.max(...werte);
  if (min === max) { min -= 1; max += 1; }
  const luft = (max - min) * 0.12;
  min -= luft;
  max += luft;

  const h = hoehe - OBEN - UNTEN;
  const b = BREITE - LINKS - RECHTS;
  const boden = OBEN + h;
  const x = i => LINKS + (b * (i + 0.5)) / n;
  const anteil = w => (w - min) / (max - min);
  const y = w => OBEN + (kleinerIstBesser ? anteil(w) : 1 - anteil(w)) * h;
  const wertBei = f => (kleinerIstBesser ? min + f * (max - min) : max - f * (max - min));
  const hinweis = (e, i) => `${tagUndZeit(e.zeitpunkt)} · ${formatWert(e.wert)}${e.delta == null ? '' : ` (${formatDelta(e.delta)})`}`;

  const gitter = [0, 0.5, 1].map(f => `
    <line class="gitter" x1="${LINKS}" x2="${BREITE - RECHTS}" y1="${OBEN + f * h}" y2="${OBEN + f * h}"/>
    <text x="${LINKS - 6}" y="${OBEN + f * h + 3}" text-anchor="end">${esc(formatWert(wertBei(f)))}</text>`).join('');

  let figur = '';
  if (art === 'balken') {
    const bw = Math.min(26, (b / n) * 0.62);
    figur = daten.map((e, i) => `
      <rect x="${x(i) - bw / 2}" y="${y(e.wert)}" width="${bw}" height="${Math.max(2, boden - y(e.wert))}" rx="3" fill="${farbeVon(e)}" opacity=".85">
        <title>${esc(hinweis(e, i))}</title></rect>`).join('');
  } else {
    const pfad = daten.map((e, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(e.wert).toFixed(1)}`).join(' ');
    if (art === 'linie') {
      figur += `<path d="${pfad} L${x(n - 1).toFixed(1)} ${boden} L${x(0).toFixed(1)} ${boden} Z" fill="rgba(193,138,0,.12)"/>
        <path d="${pfad}" fill="none" stroke="${GOLD}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    } else {
      const trend = trendlinie(werte);
      if (trend) {
        figur += `<line x1="${x(0)}" y1="${y(trend.start)}" x2="${x(n - 1)}" y2="${y(trend.start + trend.steigung * (n - 1))}" stroke="${GOLD}" stroke-width="2" stroke-dasharray="5 4" opacity=".8"/>`;
      }
    }
    figur += daten.map((e, i) => `
      <circle cx="${x(i)}" cy="${y(e.wert)}" r="${art === 'punkte' ? 5 : 4}" fill="${farbeVon(e)}" stroke="#fff" stroke-width="1.5">
        <title>${esc(hinweis(e, i))}</title></circle>`).join('');
  }

  return `
    <svg class="diagramm" viewBox="0 0 ${BREITE} ${hoehe}" role="img" aria-label="Verlauf, oben ist besser">
      ${gitter}${figur}
      <text x="${x(0)}" y="${hoehe - 8}" text-anchor="start">${tag(daten[0].zeitpunkt)}</text>
      <text x="${x(n - 1)}" y="${hoehe - 8}" text-anchor="end">${tag(daten[n - 1].zeitpunkt)}</text>
    </svg>`;
}
