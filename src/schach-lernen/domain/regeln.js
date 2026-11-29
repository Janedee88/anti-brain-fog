// Domain Service: die vollständigen Schachregeln für beide Farben.
// Schach, Fesselung, Rochade, en passant, Umwandlung, Matt und Patt. Grundlage für die Stufen 2 bis 4.
//
// Eine Stellung ist { brett, amZug, rochade, enPassant }:
//   brett: Map Feldname → { figur, farbe } (figur: koenig, dame, turm, laeufer, springer, bauer; farbe: weiss, schwarz)
//   amZug: 'weiss' oder 'schwarz'
//   rochade: { weiss: { kurz, lang }, schwarz: { kurz, lang } }, ob König und Turm noch nicht gezogen haben
//   enPassant: das Feld, auf dem gerade „im Vorbeigehen“ geschlagen werden darf, sonst null
// Ein Zug ist { von, nach, figur, farbe, geschlagen?, schlagFeld?, umwandlung?, rochade?, enPassant?, doppelschritt? }.
// Stellungen werden nie verändert: ziehe() liefert eine neue.
import { feldName, feldVon } from './zuege.js';

export const gegner = farbe => (farbe === 'weiss' ? 'schwarz' : 'weiss');
const vorwaerts = farbe => (farbe === 'weiss' ? 1 : -1);
const innen = (s, r) => s >= 0 && s < 8 && r >= 0 && r < 8;

const GERADE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const SCHRAEG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const SPRUENGE = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const UMWANDLUNGEN = ['dame', 'turm', 'laeufer', 'springer'];

/* ---------- Stellung lesen und schreiben (FEN, die übliche Kurzschrift für Schachstellungen) ---------- */
const BUCHSTABE = { k: 'koenig', q: 'dame', r: 'turm', b: 'laeufer', n: 'springer', p: 'bauer' };
const ZU_BUCHSTABE = Object.fromEntries(Object.entries(BUCHSTABE).map(([b, f]) => [f, b]));

/** „8/8/8/3k4/8/8/3Q4/4K3 w - -“ → Stellung. Fehlende Teile nach dem Brett bedeuten: Weiß am Zug, keine Rochade, kein en passant. */
export function ausFen(fen) {
  const [teile, zug = 'w', rechte = '-', ep = '-'] = fen.trim().split(/\s+/);
  const brett = new Map();
  teile.split('/').forEach((zeile, i) => {
    let s = 0;
    for (const z of zeile) {
      if (/\d/.test(z)) { s += Number(z); continue; }
      brett.set(feldName(s, 7 - i), { figur: BUCHSTABE[z.toLowerCase()], farbe: z === z.toUpperCase() ? 'weiss' : 'schwarz' });
      s++;
    }
  });
  return {
    brett,
    amZug: zug === 'b' ? 'schwarz' : 'weiss',
    rochade: { weiss: { kurz: rechte.includes('K'), lang: rechte.includes('Q') }, schwarz: { kurz: rechte.includes('k'), lang: rechte.includes('q') } },
    enPassant: ep === '-' ? null : ep
  };
}

export function alsFen(st) {
  const zeilen = [];
  for (let r = 7; r >= 0; r--) {
    let zeile = '';
    let leer = 0;
    for (let s = 0; s < 8; s++) {
      const stein = st.brett.get(feldName(s, r));
      if (!stein) { leer++; continue; }
      if (leer) { zeile += leer; leer = 0; }
      const b = ZU_BUCHSTABE[stein.figur];
      zeile += stein.farbe === 'weiss' ? b.toUpperCase() : b;
    }
    zeilen.push(zeile + (leer || ''));
  }
  const r = st.rochade;
  const rechte = `${r.weiss.kurz ? 'K' : ''}${r.weiss.lang ? 'Q' : ''}${r.schwarz.kurz ? 'k' : ''}${r.schwarz.lang ? 'q' : ''}` || '-';
  return `${zeilen.join('/')} ${st.amZug === 'weiss' ? 'w' : 'b'} ${rechte} ${st.enPassant ?? '-'}`;
}

export const KEINE_ROCHADE = Object.freeze({ weiss: { kurz: false, lang: false }, schwarz: { kurz: false, lang: false } });

/** Eine Stellung aus einem Brett. Ohne Angabe: Weiß am Zug, keine Rochade, kein en passant. */
export const stellung = (brett, { amZug = 'weiss', rochade = KEINE_ROCHADE, enPassant = null } = {}) => ({ brett, amZug, rochade, enPassant });

/* ---------- Angriffe ---------- */

/** Alle Felder mit Figuren der Farbe `vonFarbe`, die das Feld angreifen (unabhängig davon, was auf dem Feld steht). */
export function angreifer(brett, feld, vonFarbe) {
  const { spalte, reihe } = feldVon(feld);
  const treffer = [];
  const steht = (s, r, figuren) => {
    if (!innen(s, r)) return false;
    const stein = brett.get(feldName(s, r));
    return stein?.farbe === vonFarbe && figuren.includes(stein.figur);
  };
  // Bauern greifen schräg nach vorn an, also steht ein angreifender Bauer schräg „hinter“ dem Feld
  const zurueck = -vorwaerts(vonFarbe);
  for (const ds of [-1, 1]) if (steht(spalte + ds, reihe + zurueck, ['bauer'])) treffer.push(feldName(spalte + ds, reihe + zurueck));
  for (const [ds, dr] of SPRUENGE) if (steht(spalte + ds, reihe + dr, ['springer'])) treffer.push(feldName(spalte + ds, reihe + dr));
  for (const [ds, dr] of [...GERADE, ...SCHRAEG]) if (steht(spalte + ds, reihe + dr, ['koenig'])) treffer.push(feldName(spalte + ds, reihe + dr));
  for (const [richtungen, figuren] of [[GERADE, ['turm', 'dame']], [SCHRAEG, ['laeufer', 'dame']]]) {
    for (const [ds, dr] of richtungen) {
      let s = spalte + ds;
      let r = reihe + dr;
      while (innen(s, r)) {
        const stein = brett.get(feldName(s, r));
        if (stein) {
          if (stein.farbe === vonFarbe && figuren.includes(stein.figur)) treffer.push(feldName(s, r));
          break;
        }
        s += ds;
        r += dr;
      }
    }
  }
  return treffer;
}

export const angegriffen = (brett, feld, vonFarbe) => angreifer(brett, feld, vonFarbe).length > 0;

export function koenigsfeld(brett, farbe) {
  for (const [feld, stein] of brett) if (stein.figur === 'koenig' && stein.farbe === farbe) return feld;
  return null;
}

export function imSchach(brett, farbe) {
  const k = koenigsfeld(brett, farbe);
  return k !== null && angegriffen(brett, k, gegner(farbe));
}

/** Die Figuren, die den König der Farbe gerade angreifen (leer, wenn er nicht im Schach steht). */
export function schachgeber(brett, farbe) {
  const k = koenigsfeld(brett, farbe);
  return k === null ? [] : angreifer(brett, k, gegner(farbe));
}

/* ---------- Züge ---------- */

function zugMit(st, von, nach, extra = {}) {
  const stein = st.brett.get(von);
  const ziel = st.brett.get(nach);
  return { von, nach, figur: stein.figur, farbe: stein.farbe, ...(ziel ? { geschlagen: ziel.figur, schlagFeld: nach } : {}), ...extra };
}

/** Alle Züge einer Figur nach ihren Zugregeln, noch ohne Rücksicht auf das Schach des eigenen Königs. */
export function pseudoZuege(st, von) {
  const stein = st.brett.get(von);
  if (!stein) return [];
  const { farbe, figur } = stein;
  const { spalte, reihe } = feldVon(von);
  const zuege = [];
  const frei = (s, r) => innen(s, r) && !st.brett.has(feldName(s, r));
  const feind = (s, r) => innen(s, r) && st.brett.get(feldName(s, r))?.farbe === gegner(farbe);

  if (figur === 'bauer') {
    const dr = vorwaerts(farbe);
    const letzte = farbe === 'weiss' ? 7 : 0;
    const start = farbe === 'weiss' ? 1 : 6;
    const mitUmwandlung = (nach, extra = {}) => {
      if (feldVon(nach).reihe === letzte) UMWANDLUNGEN.forEach(u => zuege.push(zugMit(st, von, nach, { ...extra, umwandlung: u })));
      else zuege.push(zugMit(st, von, nach, extra));
    };
    if (frei(spalte, reihe + dr)) {
      mitUmwandlung(feldName(spalte, reihe + dr));
      if (reihe === start && frei(spalte, reihe + 2 * dr)) zuege.push(zugMit(st, von, feldName(spalte, reihe + 2 * dr), { doppelschritt: true }));
    }
    for (const ds of [-1, 1]) {
      const s = spalte + ds;
      const r = reihe + dr;
      if (!innen(s, r)) continue;
      const nach = feldName(s, r);
      if (feind(s, r)) mitUmwandlung(nach);
      else if (nach === st.enPassant) zuege.push(zugMit(st, von, nach, { enPassant: true, geschlagen: 'bauer', schlagFeld: feldName(s, reihe) }));
    }
    return zuege;
  }

  const schritt = richtungen => {
    for (const [ds, dr] of richtungen) {
      const s = spalte + ds;
      const r = reihe + dr;
      if (frei(s, r) || feind(s, r)) zuege.push(zugMit(st, von, feldName(s, r)));
    }
  };
  const gleiten = richtungen => {
    for (const [ds, dr] of richtungen) {
      let s = spalte + ds;
      let r = reihe + dr;
      while (innen(s, r)) {
        if (frei(s, r)) zuege.push(zugMit(st, von, feldName(s, r)));
        else { if (feind(s, r)) zuege.push(zugMit(st, von, feldName(s, r))); break; }
        s += ds;
        r += dr;
      }
    }
  };

  switch (figur) {
    case 'springer': schritt(SPRUENGE); break;
    case 'laeufer': gleiten(SCHRAEG); break;
    case 'turm': gleiten(GERADE); break;
    case 'dame': gleiten([...GERADE, ...SCHRAEG]); break;
    case 'koenig':
      schritt([...GERADE, ...SCHRAEG]);
      zuege.push(...rochaden(st, von, farbe));
      break;
    default: break;
  }
  return zuege;
}

// Rochade: König und Turm haben noch nicht gezogen, dazwischen ist alles frei,
// der König steht nicht im Schach und zieht weder über ein angegriffenes Feld noch auf eines.
function rochaden(st, von, farbe) {
  const reihe = farbe === 'weiss' ? 0 : 7;
  if (von !== feldName(4, reihe)) return [];
  const rechte = st.rochade[farbe];
  const zuege = [];
  const feind = gegner(farbe);
  const leer = spalten => spalten.every(s => !st.brett.has(feldName(s, reihe)));
  const sicher = spalten => spalten.every(s => !angegriffen(st.brett, feldName(s, reihe), feind));
  const turmDa = s => { const t = st.brett.get(feldName(s, reihe)); return t?.figur === 'turm' && t.farbe === farbe; };
  if (rechte.kurz && turmDa(7) && leer([5, 6]) && sicher([4, 5, 6])) zuege.push(zugMit(st, von, feldName(6, reihe), { rochade: 'kurz' }));
  if (rechte.lang && turmDa(0) && leer([1, 2, 3]) && sicher([4, 3, 2])) zuege.push(zugMit(st, von, feldName(2, reihe), { rochade: 'lang' }));
  return zuege;
}

/** Führt einen Zug aus und liefert die neue Stellung. */
export function ziehe(st, zug) {
  const brett = new Map(st.brett);
  const stein = brett.get(zug.von);
  brett.delete(zug.von);
  if (zug.enPassant) brett.delete(zug.schlagFeld);
  brett.set(zug.nach, zug.umwandlung ? { figur: zug.umwandlung, farbe: stein.farbe } : stein);
  if (zug.rochade) {
    const reihe = feldVon(zug.von).reihe;
    const [aus, ein] = zug.rochade === 'kurz' ? [7, 5] : [0, 3];
    brett.set(feldName(ein, reihe), brett.get(feldName(aus, reihe)));
    brett.delete(feldName(aus, reihe));
  }
  // Rochaderechte gehen verloren, wenn König oder Turm ziehen oder der Turm geschlagen wird
  const rochade = { weiss: { ...st.rochade.weiss }, schwarz: { ...st.rochade.schwarz } };
  if (stein.figur === 'koenig') rochade[stein.farbe] = { kurz: false, lang: false };
  for (const feld of [zug.von, zug.nach]) {
    if (feld === 'h1') rochade.weiss.kurz = false;
    if (feld === 'a1') rochade.weiss.lang = false;
    if (feld === 'h8') rochade.schwarz.kurz = false;
    if (feld === 'a8') rochade.schwarz.lang = false;
  }
  const { spalte, reihe } = feldVon(zug.von);
  const enPassant = zug.doppelschritt ? feldName(spalte, reihe + vorwaerts(stein.farbe)) : null;
  return { brett, amZug: gegner(st.amZug), rochade, enPassant };
}

/** Alle erlaubten Züge der Seite am Zug (oder einer einzelnen Figur): Danach darf der eigene König nicht im Schach stehen. */
export function legaleZuege(st, nurVon = null) {
  const zuege = [];
  for (const [feld, stein] of st.brett) {
    if (stein.farbe !== st.amZug || (nurVon && feld !== nurVon)) continue;
    for (const zug of pseudoZuege(st, feld)) {
      if (!imSchach(ziehe(st, zug).brett, st.amZug)) zuege.push(zug);
    }
  }
  return zuege;
}

/** 'matt', 'patt', 'schach' oder 'normal' für die Seite am Zug. */
export function status(st) {
  const schach = imSchach(st.brett, st.amZug);
  const kannZiehen = legaleZuege(st).length > 0;
  if (!kannZiehen) return schach ? 'matt' : 'patt';
  return schach ? 'schach' : 'normal';
}

/** Figuren der Farbe (ohne König), die gefesselt sind: Zögen sie weg, stünde der eigene König im Schach. */
export function gefesselt(brett, farbe) {
  const k = koenigsfeld(brett, farbe);
  if (!k) return [];
  const vorher = new Set(angreifer(brett, k, gegner(farbe)));
  const liste = [];
  for (const [feld, stein] of brett) {
    if (stein.farbe !== farbe || stein.figur === 'koenig') continue;
    const ohne = new Map(brett);
    ohne.delete(feld);
    if (angreifer(ohne, k, gegner(farbe)).some(a => !vorher.has(a))) liste.push(feld);
  }
  return liste;
}

/** Figuren der Farbe (ohne König), die angegriffen und von keiner eigenen Figur gedeckt sind. */
export function haengend(brett, farbe) {
  const liste = [];
  for (const [feld, stein] of brett) {
    if (stein.farbe !== farbe || stein.figur === 'koenig') continue;
    if (angegriffen(brett, feld, gegner(farbe)) && !angegriffen(brett, feld, farbe)) liste.push(feld);
  }
  return liste;
}

/** Zählt alle Zugfolgen bis zur Tiefe. Der übliche Test für Schachregeln: Für bekannte Stellungen sind die Zahlen veröffentlicht. */
export function perft(st, tiefe) {
  if (tiefe === 0) return 1;
  const zuege = legaleZuege(st);
  if (tiefe === 1) return zuege.length;
  return zuege.reduce((summe, zug) => summe + perft(ziehe(st, zug), tiefe - 1), 0);
}

export const GRUNDSTELLUNG = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
