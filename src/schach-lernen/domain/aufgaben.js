// Aufgaben-Erzeuger für alle Stufen von Schach lernen. Jeder Erzeuger baut mit `zufall` eine neue Stellung
// und rechnet die Lösung mit den Schachregeln aus (regeln.js), damit jede Aufgabe garantiert stimmt.
//
// Eine Aufgabe ist ein einfaches Objekt:
//   typ, fen, frage, eingabe ('felder' | 'zug' | 'wahl'), loesung, optionen (bei 'wahl'),
//   figur (bei Stufe 1: welche Figur zieht), start (hervorgehobenes Feld), letzterZug ([von, nach], als Pfeil gezeigt)
// Lösungen: 'felder' → Liste von Feldern; 'zug' → Liste erlaubter Züge als „von-nach“ oder „von-nach-umwandlung“; 'wahl' → ein Wert.
import { feldName, feldVon, zuege as figurZuege } from './zuege.js';
import {
  alsFen, angreifer, ausFen, gefesselt, gegner, haengend, imSchach, koenigsfeld, legaleZuege, pseudoZuege, schachgeber, status, stellung, ziehe
} from './regeln.js';

export const zugSchluessel = z => `${z.von}-${z.nach}${z.umwandlung ? '-' + z.umwandlung : ''}`;

const zahl = (von, bis, zufall) => von + Math.floor(zufall() * (bis - von + 1));
const eines = (liste, zufall) => liste[Math.floor(zufall() * liste.length)];
const nachbarn = feld => {
  const { spalte, reihe } = feldVon(feld);
  const liste = [];
  for (let ds = -1; ds <= 1; ds++) for (let dr = -1; dr <= 1; dr++) {
    if ((ds || dr) && spalte + ds >= 0 && spalte + ds < 8 && reihe + dr >= 0 && reihe + dr < 8) liste.push(feldName(spalte + ds, reihe + dr));
  }
  return liste;
};
const abstand = (a, b) => { const x = feldVon(a), y = feldVon(b); return Math.max(Math.abs(x.spalte - y.spalte), Math.abs(x.reihe - y.reihe)); };

/** Setzt eine Figur auf ein freies, zufälliges Feld, das `passt`. Bauern nie auf die erste oder letzte Reihe. */
function setze(brett, zufall, figur, farbe, passt = () => true) {
  for (let i = 0; i < 60; i++) {
    const s = zahl(0, 7, zufall), r = zahl(0, 7, zufall), name = feldName(s, r);
    if (brett.has(name) || (figur === 'bauer' && (r === 0 || r === 7)) || !passt(s, r, name)) continue;
    brett.set(name, { figur, farbe });
    return name;
  }
  return null;
}

/** Eine Stellung, wie sie im Spiel vorkommen kann: zwei Könige, die sich nicht berühren, und wer nicht am Zug ist, steht nicht im Schach. */
function moeglich(st) {
  const kw = koenigsfeld(st.brett, 'weiss'), ks = koenigsfeld(st.brett, 'schwarz');
  if (!kw || !ks || abstand(kw, ks) < 2) return false;
  for (const [feld, stein] of st.brett) if (stein.figur === 'bauer' && (feld[1] === '1' || feld[1] === '8')) return false;
  return !imSchach(st.brett, gegner(st.amZug));
}

// Versucht `bauen` bis zu n-mal, bis eine passende Aufgabe herauskommt
function versuche(n, bauen, ersatz) {
  for (let i = 0; i < n; i++) { const a = bauen(); if (a) return a; }
  return { ...ersatz(), ersatz: true }; // feste Stellung, falls der Zufall nichts Passendes liefert
}

const KLEINE = ['springer', 'laeufer', 'turm'];
const STUECKE = ['springer', 'laeufer', 'turm', 'dame'];

/* =====================================================================================
   Stufe 1 · Bewegen: Eine weiße Figur steht auf dem Brett, gesucht sind alle Felder, auf die sie ziehen darf.
   grad 0: leeres Brett · grad 1: ein paar Figuren im Weg · grad 2: viele Figuren, Schlagen und Blockieren
   ===================================================================================== */
const BEWEGEN_GRAD = [
  { hindernisse: [0, 0] },
  { hindernisse: [1, 3], dichte: { dame: [6, 9] } },
  { hindernisse: [3, 6], dichte: { dame: [7, 10] } }
];

export function bewegen(figur, grad, zufall) {
  const konfig = BEWEGEN_GRAD[grad];
  return versuche(300, () => {
    const spalte = zahl(0, 7, zufall);
    const reihe = figur === 'bauer' ? zahl(1, 5, zufall) : zahl(0, 7, zufall);
    const von = feldName(spalte, reihe);
    const brett = new Map();
    const [minimum, maximum] = konfig.dichte?.[figur] ?? konfig.hindernisse;
    const anzahl = zahl(minimum, maximum, zufall);
    for (let i = 0; i < anzahl; i++) {
      const s = zahl(0, 7, zufall), r = zahl(0, 7, zufall), name = feldName(s, r);
      if (name === von || brett.has(name)) continue;
      const art = r >= 1 && r <= 6 ? eines(['bauer', ...KLEINE], zufall) : eines(KLEINE, zufall);
      brett.set(name, { figur: art, farbe: zufall() < 0.5 ? 'weiss' : 'schwarz' });
    }
    // Beim Bauern lohnt sich ein Gegner schräg vorn, damit das Schlagen vorkommt
    if (figur === 'bauer' && anzahl > 0) {
      const s = spalte + (zufall() < 0.5 ? -1 : 1);
      if (s >= 0 && s < 8) brett.set(feldName(s, reihe + 1), { figur: 'springer', farbe: 'schwarz' });
    }
    const ziele = figurZuege(figur, von, brett);
    if (ziele.length < (figur === 'bauer' ? 1 : 2) || ziele.length > (figur === 'dame' ? 16 : 14)) return null;
    brett.set(von, { figur, farbe: 'weiss' });
    return { typ: 'bewegen', figur, start: von, fen: alsFen(stellung(brett)), eingabe: 'felder', loesung: ziele };
  }, () => {
    const brett = new Map([['d4', { figur: 'turm', farbe: 'weiss' }]]);
    return { typ: 'bewegen', figur: 'turm', start: 'd4', fen: alsFen(stellung(brett)), eingabe: 'felder', loesung: figurZuege('turm', 'd4', new Map()) };
  });
}

/* =====================================================================================
   Stufe 2 · Schach! Den König schützen
   ===================================================================================== */

// Grundgerüst: zwei Könige mit Abstand, dazu ein paar Figuren
function zweiKoenige(zufall, { weissPasst = () => true, schwarzPasst = () => true } = {}) {
  const brett = new Map();
  const kw = setze(brett, zufall, 'koenig', 'weiss', weissPasst);
  setze(brett, zufall, 'koenig', 'schwarz', (s, r, name) => abstand(name, kw) >= 3 && schwarzPasst(s, r, name));
  return { brett, kw };
}

/** Der weiße König steht im Schach. Tippe die Figur an, die Schach gibt. */
export function schachgeberFinden(zufall) {
  return versuche(400, () => {
    const { brett, kw } = zweiKoenige(zufall);
    const art = eines(['dame', 'turm', 'laeufer', 'springer', 'bauer'], zufall);
    const feld = setze(brett, zufall, art, 'schwarz', (s, r, name) => {
      const probe = new Map(brett); probe.set(name, { figur: art, farbe: 'schwarz' });
      return angreifer(probe, kw, 'schwarz').includes(name);
    });
    if (!feld) return null;
    for (let i = zahl(2, 4, zufall); i > 0; i--) setze(brett, zufall, eines(STUECKE, zufall), 'schwarz');
    for (let i = zahl(1, 3, zufall); i > 0; i--) setze(brett, zufall, eines(['bauer', ...KLEINE], zufall), 'weiss');
    const st = stellung(brett);
    const geber = schachgeber(brett, 'weiss');
    if (!moeglich(st) || !geber.includes(feld) || geber.length > 2) return null;
    return { typ: 'schachgeber', fen: alsFen(st), eingabe: 'felder', loesung: geber, schach: kw,
      frage: 'Dein König steht im Schach. Tippe die Figur an, die ihn angreift.' };
  }, () => ({ typ: 'schachgeber', fen: '4k3/8/8/8/8/2b5/8/4K3 w - -', eingabe: 'felder', loesung: ['c3'], schach: 'e1',
    frage: 'Dein König steht im Schach. Tippe die Figur an, die ihn angreift.' }));
}

/** Wohin darf der König? Felder, die der Gegner angreift, sind verboten. */
export function koenigsflucht(zufall) {
  return versuche(400, () => {
    const { brett, kw } = zweiKoenige(zufall, { weissPasst: (s, r) => s > 0 && s < 7 && r > 0 && r < 6 });
    for (let i = zahl(2, 3, zufall); i > 0; i--) setze(brett, zufall, eines(STUECKE, zufall), 'schwarz', (s, r, name) => abstand(name, kw) >= 2);
    if (zufall() < 0.5) setze(brett, zufall, eines(['bauer', 'springer'], zufall), 'weiss', (s, r, name) => abstand(name, kw) === 1);
    const st = stellung(brett);
    if (!moeglich(st)) return null;
    const ziele = legaleZuege(st, kw).map(z => z.nach);
    // Echte Prüfung: mindestens zwei freie Nachbarfelder sind angegriffen, und es bleibt ein Ausweg
    const frei = nachbarn(kw).filter(n => !brett.has(n) || brett.get(n).farbe === 'schwarz');
    const verboten = frei.filter(n => !ziele.includes(n));
    if (ziele.length < 1 || verboten.length < 2) return null;
    return { typ: 'flucht', fen: alsFen(st), eingabe: 'felder', loesung: ziele, start: kw, schach: imSchach(brett, 'weiss') ? kw : null,
      frage: 'Wohin darf dein König ziehen? Tippe alle erlaubten Felder an.' };
  }, () => ({ typ: 'flucht', fen: '7k/8/8/2r5/4K3/8/8/8 w - -', eingabe: 'felder', loesung: ['d3', 'e3', 'f3', 'd4', 'f4'], start: 'e4', schach: null,
    frage: 'Wohin darf dein König ziehen? Tippe alle erlaubten Felder an.' }));
}

/** Schach! Rette den König mit einem Zug: wegziehen, dazwischenstellen oder den Angreifer schlagen. */
export function koenigRetten(zufall) {
  return versuche(500, () => {
    const { brett, kw } = zweiKoenige(zufall);
    const art = eines(['dame', 'turm', 'laeufer'], zufall);
    const feld = setze(brett, zufall, art, 'schwarz', (s, r, name) => {
      const probe = new Map(brett); probe.set(name, { figur: art, farbe: 'schwarz' });
      return abstand(name, kw) >= 2 && angreifer(probe, kw, 'schwarz').includes(name);
    });
    if (!feld) return null;
    for (let i = zahl(2, 3, zufall); i > 0; i--) setze(brett, zufall, eines(['bauer', ...KLEINE, 'dame'], zufall), 'weiss');
    for (let i = zahl(1, 2, zufall); i > 0; i--) setze(brett, zufall, eines(STUECKE, zufall), 'schwarz');
    const st = stellung(brett);
    if (!moeglich(st) || schachgeber(brett, 'weiss').length !== 1) return null;
    const legal = legaleZuege(st);
    const pseudo = [...brett].filter(([, s]) => s.farbe === 'weiss').flatMap(([f]) => pseudoZuege(st, f));
    const arten = new Set(legal.map(z => rettungsart(z, feld)));
    if (legal.length < 2 || pseudo.length - legal.length < 4 || arten.size < 2) return null;
    return { typ: 'retten', fen: alsFen(st), eingabe: 'zug', loesung: legal.map(zugSchluessel), schach: kw,
      frage: 'Schach! Rette deinen König mit einem Zug.' };
  }, () => {
    const fen = '4k3/8/8/8/1b6/8/8/3NK2R w - -';
    return { typ: 'retten', fen, eingabe: 'zug', loesung: legaleZuege(ausFen(fen)).map(zugSchluessel), schach: 'e1', frage: 'Schach! Rette deinen König mit einem Zug.' };
  });
}

export function rettungsart(zug, angreiferFeld) {
  if (zug.figur === 'koenig' && zug.nach !== angreiferFeld) return 'weg';
  if (zug.schlagFeld === angreiferFeld) return 'schlagen';
  return 'dazwischen';
}

/** Welche Figur ist gefesselt? Sie steht zwischen dem eigenen König und einem Angreifer. */
export function fesselungFinden(zufall) {
  return versuche(400, () => {
    const { brett, kw } = zweiKoenige(zufall);
    const { spalte, reihe } = feldVon(kw);
    const [ds, dr] = eines([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], zufall);
    const a = zahl(1, 3, zufall), b = a + zahl(1, 3, zufall);
    const feldBei = k => ({ s: spalte + ds * k, r: reihe + dr * k });
    const p = feldBei(a), q = feldBei(b);
    if (q.s < 0 || q.s > 7 || q.r < 0 || q.r > 7) return null;
    const gefesselteArt = eines(['springer', 'laeufer', 'turm', 'bauer'], zufall);
    if (gefesselteArt === 'bauer' && (p.r === 0 || p.r === 7)) return null;
    const angreiferArt = ds && dr ? eines(['laeufer', 'dame'], zufall) : eines(['turm', 'dame'], zufall);
    for (let k = 1; k < b; k++) if (k !== a && brett.has(feldName(feldBei(k).s, feldBei(k).r))) return null;
    if (brett.has(feldName(p.s, p.r)) || brett.has(feldName(q.s, q.r))) return null;
    brett.set(feldName(p.s, p.r), { figur: gefesselteArt, farbe: 'weiss' });
    brett.set(feldName(q.s, q.r), { figur: angreiferArt, farbe: 'schwarz' });
    for (let i = zahl(2, 3, zufall); i > 0; i--) setze(brett, zufall, eines(['bauer', ...KLEINE], zufall), 'weiss');
    for (let i = zahl(1, 2, zufall); i > 0; i--) setze(brett, zufall, eines(STUECKE, zufall), 'schwarz');
    const st = stellung(brett);
    if (!moeglich(st) || imSchach(brett, 'weiss')) return null;
    const loesung = gefesselt(brett, 'weiss');
    if (!loesung.includes(feldName(p.s, p.r)) || loesung.length > 2) return null;
    return { typ: 'fesselung', fen: alsFen(st), eingabe: 'felder', loesung,
      frage: 'Welche deiner Figuren ist gefesselt? Sie darf nicht wegziehen, weil sonst dein König im Schach stünde. Tippe sie an.' };
  }, () => ({ typ: 'fesselung', fen: '4r1k1/8/8/8/8/8/4N3/4K3 w - -', eingabe: 'felder', loesung: ['e2'],
    frage: 'Welche deiner Figuren ist gefesselt? Sie darf nicht wegziehen, weil sonst dein König im Schach stünde. Tippe sie an.' }));
}

/* =====================================================================================
   Stufe 3 · Sonderzüge und Spielende
   ===================================================================================== */
export const ROCHADE_GRUENDE = [
  { wert: 'erlaubt', text: 'Ja, erlaubt' },
  { wert: 'weg', text: 'Nein: Eine Figur steht im Weg' },
  { wert: 'schach', text: 'Nein: Der König steht im Schach' },
  { wert: 'feld', text: 'Nein: Der König zieht über ein angegriffenes Feld oder darauf' }
];

/** Darf Weiß rochieren? Genau ein Grund (oder keiner) spricht dagegen. */
export function rochadeFrage(zufall) {
  const gesucht = eines(ROCHADE_GRUENDE, zufall).wert;
  const seite = zufall() < 0.6 ? 'kurz' : 'lang';
  const turmFeld = seite === 'kurz' ? 'h1' : 'a1';
  const zwischen = seite === 'kurz' ? ['f1', 'g1'] : ['b1', 'c1', 'd1'];
  const ueber = seite === 'kurz' ? ['f1', 'g1'] : ['d1', 'c1'];
  return versuche(600, () => {
    const brett = new Map([['e1', { figur: 'koenig', farbe: 'weiss' }], [turmFeld, { figur: 'turm', farbe: 'weiss' }]]);
    for (const f of seite === 'kurz' ? ['f2', 'g2', 'h2'] : ['a2', 'b2', 'c2']) if (zufall() < 0.7) brett.set(f, { figur: 'bauer', farbe: 'weiss' });
    setze(brett, zufall, 'koenig', 'schwarz', (s, r) => r >= 5);
    if (gesucht === 'weg') brett.set(eines(zwischen, zufall), { figur: eines(['springer', 'laeufer'], zufall), farbe: zufall() < 0.7 ? 'weiss' : 'schwarz' });
    else if (gesucht !== 'erlaubt') setze(brett, zufall, eines(STUECKE, zufall), 'schwarz', (s, r) => r >= 1 && r <= 6);
    if (zufall() < 0.6) setze(brett, zufall, eines(KLEINE, zufall), 'schwarz', (s, r) => r >= 3);
    const rochade = { weiss: { kurz: seite === 'kurz', lang: seite === 'lang' }, schwarz: { kurz: false, lang: false } };
    const st = stellung(brett, { rochade });
    if (!moeglich(st)) return null;
    const grund = {
      weg: zwischen.some(f => brett.has(f)),
      schach: imSchach(brett, 'weiss'),
      feld: ueber.some(f => angreifer(brett, f, 'schwarz').length > 0)
    };
    const zutreffend = Object.keys(grund).filter(k => grund[k]);
    const ist = zutreffend.length === 0 ? 'erlaubt' : zutreffend.length === 1 ? zutreffend[0] : null;
    if (ist !== gesucht) return null;
    const erlaubt = legaleZuege(st, 'e1').some(z => z.rochade === seite);
    if (erlaubt !== (ist === 'erlaubt')) return null; // die Regeln müssen dasselbe sagen
    return { typ: 'rochade', fen: alsFen(st), eingabe: 'wahl', loesung: ist, optionen: ROCHADE_GRUENDE, start: 'e1', seite,
      frage: `König und Turm haben noch nicht gezogen. Darf Weiß hier ${seite} rochieren (König nach ${seite === 'kurz' ? 'g1' : 'c1'})?` };
  }, () => ({ typ: 'rochade', fen: '4k3/8/8/8/8/8/5PPP/4K2R w K -', eingabe: 'wahl', loesung: 'erlaubt', optionen: ROCHADE_GRUENDE, start: 'e1', seite: 'kurz',
    frage: 'König und Turm haben noch nicht gezogen. Darf Weiß hier kurz rochieren (König nach g1)?' }));
}

/** Schwarz hat gerade einen Bauern zwei Felder vorgezogen. Schlag ihn en passant. */
export function enPassantAufgabe(zufall) {
  return versuche(400, () => {
    const s = zahl(0, 7, zufall);
    const nachbar = s + (s === 0 ? 1 : s === 7 ? -1 : eines([-1, 1], zufall));
    const weissBauer = feldName(s, 4), schwarzVon = feldName(nachbar, 6), schwarzNach = feldName(nachbar, 4);
    const brett = new Map([[weissBauer, { figur: 'bauer', farbe: 'weiss' }], [schwarzNach, { figur: 'bauer', farbe: 'schwarz' }]]);
    if (brett.size < 2) return null;
    setze(brett, zufall, 'koenig', 'weiss', (sp, r) => r <= 2);
    setze(brett, zufall, 'koenig', 'schwarz', (sp, r, name) => r >= 5 && name !== schwarzVon && name !== feldName(nachbar, 5));
    for (let i = zahl(1, 3, zufall); i > 0; i--) setze(brett, zufall, eines(['bauer', 'springer', 'laeufer'], zufall), zufall() < 0.5 ? 'weiss' : 'schwarz', (sp, r, name) => name !== schwarzVon && name !== feldName(nachbar, 5));
    const st = stellung(brett, { enPassant: feldName(nachbar, 5) });
    if (!moeglich(st)) return null;
    const ep = legaleZuege(st, weissBauer).filter(z => z.enPassant);
    if (ep.length !== 1) return null;
    // Den schwarzen Bauern darf nur der Bauer im Vorbeigehen schlagen, keine andere Figur
    if (legaleZuege(st).some(z => z.nach === schwarzNach)) return null;
    return { typ: 'enpassant', fen: alsFen(st), eingabe: 'zug', loesung: ep.map(zugSchluessel), letzterZug: [schwarzVon, schwarzNach],
      frage: 'Schwarz hat gerade den markierten Bauernzug gemacht. Schlag diesen Bauern mit deinem Bauern.' };
  }, () => ({ typ: 'enpassant', fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6', eingabe: 'zug', loesung: ['e5-d6'], letzterZug: ['d7', 'd5'],
    frage: 'Schwarz hat gerade den markierten Bauernzug gemacht. Schlag diesen Bauern mit deinem Bauern.' }));
}

/** Der Bauer kommt auf die letzte Reihe: so umwandeln, dass Schwarz matt ist. */
export function umwandlungAufgabe(zufall) {
  return versuche(3000, () => {
    const brett = new Map();
    const s = zahl(0, 7, zufall);
    brett.set(feldName(s, 6), { figur: 'bauer', farbe: 'weiss' });
    setze(brett, zufall, 'koenig', 'schwarz', (sp, r, name) => r >= 6 && abstand(name, feldName(s, 7)) <= 4);
    const ks = koenigsfeld(brett, 'schwarz');
    if (!ks) return null;
    setze(brett, zufall, 'koenig', 'weiss', (sp, r, name) => abstand(name, ks) === 2);
    if (zufall() < 0.5) setze(brett, zufall, eines(['bauer', 'springer', 'laeufer'], zufall), 'schwarz', (sp, r) => r >= 4);
    if (zufall() < 0.4) setze(brett, zufall, eines(['springer', 'laeufer'], zufall), 'weiss');
    const st = stellung(brett);
    if (!moeglich(st)) return null;
    const umwandlungen = legaleZuege(st, feldName(s, 6)).filter(z => z.umwandlung);
    const matt = umwandlungen.filter(z => status(ziehe(st, z)) === 'matt');
    if (!matt.length || matt.length === umwandlungen.length) return null;
    return { typ: 'umwandlung', fen: alsFen(st), eingabe: 'zug', loesung: matt.map(zugSchluessel), start: feldName(s, 6),
      frage: 'Dein Bauer erreicht die letzte Reihe. Zieh ihn dorthin und wähle die Figur, mit der Schwarz sofort matt ist.' };
  }, () => ({ typ: 'umwandlung', fen: '7k/4P3/6K1/8/8/8/8/8 w - -', eingabe: 'zug', loesung: ['e7-e8-dame', 'e7-e8-turm'], start: 'e7',
    frage: 'Dein Bauer erreicht die letzte Reihe. Zieh ihn dorthin und wähle die Figur, mit der Schwarz sofort matt ist.' }));
}

export const STATUS_OPTIONEN = [
  { wert: 'matt', text: 'Schachmatt' },
  { wert: 'patt', text: 'Patt' },
  { wert: 'schach', text: 'Schach' },
  { wert: 'normal', text: 'Nichts davon' }
];

/** Schwarz ist am Zug: Schachmatt, Patt, nur Schach oder nichts davon? */
export function stellungsStatus(zufall) {
  const gesucht = eines(STATUS_OPTIONEN, zufall).wert;
  return versuche(6000, () => {
    const brett = new Map();
    const ks = setze(brett, zufall, 'koenig', 'schwarz', (s, r) => s === 0 || s === 7 || r === 0 || r === 7);
    setze(brett, zufall, 'koenig', 'weiss', (s, r, name) => abstand(name, ks) === 2);
    setze(brett, zufall, eines(['dame', 'turm', 'dame'], zufall), 'weiss', (s, r, name) => abstand(name, ks) <= 3);
    if (zufall() < 0.5) setze(brett, zufall, eines(['springer', 'laeufer', 'bauer', 'turm'], zufall), 'weiss', (s, r, name) => abstand(name, ks) <= 4);
    if (zufall() < 0.3) setze(brett, zufall, 'bauer', 'schwarz', (s, r, name) => abstand(name, ks) <= 3);
    const st = stellung(brett, { amZug: 'schwarz' });
    if (!moeglich(st) || status(st) !== gesucht) return null;
    return { typ: 'status', fen: alsFen(st), eingabe: 'wahl', loesung: gesucht, optionen: STATUS_OPTIONEN,
      schach: imSchach(brett, 'schwarz') ? ks : null, amZug: 'schwarz',
      frage: 'Schwarz ist am Zug. Was ist los?' };
  }, () => ({ typ: 'status', fen: '7k/5Q2/6K1/8/8/8/8/8 b - -', eingabe: 'wahl', loesung: 'patt', optionen: STATUS_OPTIONEN, schach: null, amZug: 'schwarz',
    frage: 'Schwarz ist am Zug. Was ist los?' }));
}

/* =====================================================================================
   Stufe 4 · Matt setzen und Figuren retten
   ===================================================================================== */
const MATT_SAETZE = [['dame'], ['turm', 'turm'], ['dame', 'turm'], ['turm'], ['dame', 'springer'], ['turm', 'laeufer'], ['dame', 'laeufer'], ['turm', 'springer']];

/** Matt in einem Zug. Höchstens drei Züge setzen matt, damit man wirklich suchen muss. */
export function mattInEins(zufall) {
  return versuche(4000, () => {
    const brett = new Map();
    const ks = setze(brett, zufall, 'koenig', 'schwarz', (s, r) => r === 7 || (r >= 6 && (s === 0 || s === 7)));
    // Oft die typische Grundreihe: eigene Bauern vor dem König nehmen ihm die Fluchtfelder
    if (zufall() < 0.6) {
      const { spalte } = feldVon(ks);
      for (const ds of [-1, 0, 1]) if (spalte + ds >= 0 && spalte + ds < 8 && zufall() < 0.8) brett.set(feldName(spalte + ds, 6), { figur: 'bauer', farbe: 'schwarz' });
    }
    setze(brett, zufall, 'koenig', 'weiss', (s, r) => r <= 3);
    for (const art of eines(MATT_SAETZE, zufall)) setze(brett, zufall, art, 'weiss', (s, r) => r >= 1);
    if (zufall() < 0.4) setze(brett, zufall, eines(KLEINE, zufall), 'schwarz', (s, r) => r >= 4);
    const st = stellung(brett);
    if (!moeglich(st) || imSchach(brett, 'weiss')) return null;
    const zuege = legaleZuege(st);
    const matt = zuege.filter(z => { const nach = ziehe(st, z); return imSchach(nach.brett, 'schwarz') && status(nach) === 'matt'; });
    if (matt.length < 1 || matt.length > 3 || zuege.length < 8) return null;
    return { typ: 'matt1', fen: alsFen(st), eingabe: 'zug', loesung: matt.map(zugSchluessel),
      frage: 'Matt in einem Zug: Finde den Zug, mit dem Schwarz sofort matt ist.' };
  }, () => ({ typ: 'matt1', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - -', eingabe: 'zug', loesung: ['a1-a8'],
    frage: 'Matt in einem Zug: Finde den Zug, mit dem Schwarz sofort matt ist.' }));
}

/** Was hängt? Figuren, die angegriffen und nicht gedeckt sind. `seite` 'weiss': deine Figuren retten; 'schwarz': gratis schlagen. */
export function haengtAufgabe(zufall, seite = 'weiss') {
  return versuche(1500, () => {
    const { brett } = zweiKoenige(zufall, { weissPasst: (s, r) => r <= 1, schwarzPasst: (s, r) => r >= 6 });
    for (let i = zahl(3, 4, zufall); i > 0; i--) setze(brett, zufall, eines(['bauer', 'springer', 'laeufer', 'turm', 'dame'], zufall), 'weiss', (s, r) => r <= 5);
    for (let i = zahl(3, 4, zufall); i > 0; i--) setze(brett, zufall, eines(['bauer', 'springer', 'laeufer', 'turm', 'dame'], zufall), 'schwarz', (s, r) => r >= 2);
    const st = stellung(brett);
    if (!moeglich(st) || imSchach(brett, 'weiss') || imSchach(brett, 'schwarz')) return null;
    if (gefesselt(brett, 'weiss').length || gefesselt(brett, 'schwarz').length) return null;
    const loesung = haengend(brett, seite);
    if (loesung.length < 1 || loesung.length > 2) return null;
    // Klare Fälle: Weder angreifen noch decken soll nur ein König
    const nurKoenig = (feld, farbe) => { const a = angreifer(brett, feld, farbe); return a.length > 0 && a.every(f => brett.get(f).figur === 'koenig'); };
    for (const [feld, stein] of brett) {
      if (stein.figur === 'koenig') continue;
      if (nurKoenig(feld, gegner(stein.farbe)) || nurKoenig(feld, stein.farbe)) return null;
    }
    const frage = seite === 'weiss'
      ? 'Welche deiner Figuren hängt? Gemeint: Sie wird angegriffen und keine eigene Figur deckt sie. Tippe alle an.'
      : 'Welche schwarze Figur kannst du gratis schlagen? Sie wird von dir angegriffen und von keiner schwarzen Figur gedeckt. Tippe alle an.';
    return { typ: seite === 'weiss' ? 'haengt' : 'gratis', fen: alsFen(st), eingabe: 'felder', loesung, frage };
  }, () => ({ typ: 'gratis', fen: '6k1/8/8/3n4/8/8/8/3R2K1 w - -', eingabe: 'felder', loesung: ['d5'],
    frage: 'Welche schwarze Figur kannst du gratis schlagen? Sie wird von dir angegriffen und von keiner schwarzen Figur gedeckt. Tippe alle an.' }));
}

