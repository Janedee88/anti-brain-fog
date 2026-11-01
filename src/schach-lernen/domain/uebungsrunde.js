import { nachGroesseremWert } from '../../shared/training/bewertung.js';
import { Figur } from './figur.js';
import { feldName, zuege } from './zuege.js';

export const SPIEL = 'schach-lernen';
export const ANZAHL = 8;

// figuren: welche Figuren geübt werden. hindernisse: [min, max] andere Figuren auf dem Brett.
// dichte: für einzelne Figuren eine andere Anzahl, die Dame braucht viele Figuren im Weg, sonst sind es über 20 Zielfelder.
// grenzen: richtige Aufgaben für „klare Sicht“ und „Dunst“.
export const KONFIG = {
  leicht: { figuren: ['turm', 'laeufer'], hindernisse: [0, 0], grenzen: [7, 5], beschreibung: 'Turm und Läufer auf leerem Brett' },
  mittel: { figuren: ['koenig', 'springer'], hindernisse: [0, 0], grenzen: [7, 5], beschreibung: 'König und Springer auf leerem Brett' },
  schwer: { figuren: ['bauer', 'dame'], hindernisse: [1, 3], dichte: { dame: [7, 10] }, grenzen: [6, 4], beschreibung: 'Bauer und Dame, mit Figuren im Weg' },
  profi: { figuren: ['turm', 'laeufer', 'dame', 'springer', 'koenig', 'bauer'], hindernisse: [3, 6], dichte: { dame: [7, 10] }, grenzen: [5, 3], beschreibung: 'Alle Figuren, Schlagen und Blockieren' }
};

const zahl = (von, bis, zufall) => von + Math.floor(zufall() * (bis - von + 1));
const mischen = (liste, zufall) => {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Eine Aufgabe: Figur auf einem Feld, dazu ein paar andere Figuren. Gesucht sind alle Felder, auf die sie ziehen darf.
function neueAufgabe(figur, konfig, zufall) {
  for (let versuch = 0; versuch < 300; versuch++) {
    const spalte = zahl(0, 7, zufall);
    const reihe = figur === 'bauer' ? zahl(1, 5, zufall) : zahl(0, 7, zufall);
    const von = feldName(spalte, reihe);
    const brett = new Map();
    const [minimum, maximum] = konfig.dichte?.[figur] ?? konfig.hindernisse;
    const anzahl = zahl(minimum, maximum, zufall);
    for (let i = 0; i < anzahl; i++) {
      const s = zahl(0, 7, zufall), r = zahl(0, 7, zufall), name = feldName(s, r);
      if (name === von || brett.has(name)) continue;
      const art = r >= 1 && r <= 6 ? ['bauer', 'springer', 'laeufer', 'turm'][zahl(0, 3, zufall)] : ['springer', 'laeufer', 'turm'][zahl(0, 2, zufall)];
      brett.set(name, { figur: art, farbe: zufall() < 0.5 ? 'weiss' : 'schwarz' });
    }
    // Beim Bauern lohnt sich ein gegnerischer Stein schräg vorn, damit das Schlagen vorkommt
    if (figur === 'bauer' && anzahl > 0) {
      const s = spalte + (zufall() < 0.5 ? -1 : 1);
      if (s >= 0 && s < 8) brett.set(feldName(s, reihe + 1), { figur: 'springer', farbe: 'schwarz' });
    }
    const ziele = zuege(figur, von, brett);
    if (ziele.length >= (figur === 'bauer' ? 1 : 2) && ziele.length <= (figur === 'dame' ? 16 : 14)) return { figur, von, brett, ziele };
  }
  return { figur: 'turm', von: 'd4', brett: new Map(), ziele: zuege('turm', 'd4', new Map()) };
}

// Aggregate Root: eine Übungsrunde mit 8 Aufgaben. Man tippt alle erlaubten Zielfelder an.
export class Uebungsrunde {
  #aufgaben;
  #index = 0;
  #richtig = 0;

  constructor({ stufe, zufall = Math.random }) {
    this.stufe = stufe;
    this.konfig = KONFIG[stufe.schluessel];
    const reihenfolge = mischen(Array.from({ length: ANZAHL }, (_, i) => this.konfig.figuren[i % this.konfig.figuren.length]), zufall);
    this.#aufgaben = reihenfolge.map(figur => neueAufgabe(figur, this.konfig, zufall));
  }

  get anzahl() { return this.#aufgaben.length; }
  get nummer() { return Math.min(this.#index + 1, this.anzahl); }
  get erledigt() { return this.#index; }
  get fertig() { return this.#index >= this.anzahl; }

  get aktuell() {
    if (this.fertig) return null;
    const a = this.#aufgaben[this.#index];
    return { figur: Figur.von(a.figur), von: a.von, brett: new Map(a.brett) };
  }

  /** `felder` sind die angetippten Feldnamen. Richtig ist die Aufgabe nur, wenn alle erlaubten Felder und keine anderen gewählt wurden. */
  antworten(felder) {
    if (this.fertig) throw new Error('Die Runde ist schon vorbei');
    const ziele = this.#aufgaben[this.#index].ziele;
    const fehlende = ziele.filter(f => !felder.includes(f));
    const falsche = felder.filter(f => !ziele.includes(f));
    const richtig = !fehlende.length && !falsche.length;
    if (richtig) this.#richtig++;
    this.#index++;
    return { richtig, ziele, fehlende, falsche };
  }

  /** Je mehr richtige Aufgaben, desto besser. */
  ergebnis() {
    if (!this.fertig) throw new Error('Die Runde ist noch nicht vorbei');
    return {
      spiel: SPIEL, stufe: this.stufe.schluessel, wert: this.#richtig, kleinerIstBesser: false,
      treffer: this.#richtig, anzahl: this.anzahl, fehler: this.anzahl - this.#richtig,
      bewertung: nachGroesseremWert(this.#richtig, this.konfig.grenzen), zeitpunkt: Date.now()
    };
  }
}
