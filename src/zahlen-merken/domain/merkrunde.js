import { nachGroesseremWert } from '../../shared/training/bewertung.js';

export const SPIEL = 'zahlen-merken';
export const LEBEN = 3;
export const MAX_LAENGE = 12;

// start: Länge der ersten Folge. anzeigeMs: so lange steht jede Ziffer da. rueckwaerts: Folge in umgekehrter Reihenfolge eingeben.
// grenzen: erreichte Länge für „klare Sicht“ und „Dunst“.
export const KONFIG = {
  leicht: { start: 3, anzeigeMs: 900, rueckwaerts: false, grenzen: [7, 5], beschreibung: 'Vorwärts, gemütliches Tempo' },
  mittel: { start: 4, anzeigeMs: 650, rueckwaerts: false, grenzen: [8, 6], beschreibung: 'Vorwärts, flotteres Tempo' },
  schwer: { start: 4, anzeigeMs: 450, rueckwaerts: false, grenzen: [9, 7], beschreibung: 'Vorwärts, schnelles Tempo' },
  profi: { start: 3, anzeigeMs: 600, rueckwaerts: true, grenzen: [7, 5], beschreibung: 'Rückwärts wiedergeben' }
};

// Aggregate Root: eine Merkrunde. Die Folge wird bei jedem Treffer um eine Ziffer länger, drei Fehler beenden die Runde.
export class Merkrunde {
  #laenge;
  #leben = LEBEN;
  #folge = [];
  #beste = 0;
  #treffer = 0;
  #fehler = 0;
  #zufall;

  constructor({ stufe, zufall = Math.random }) {
    this.stufe = stufe;
    this.konfig = KONFIG[stufe.schluessel];
    this.#zufall = zufall;
    this.#laenge = this.konfig.start;
    this.#neueFolge();
  }

  get laenge() { return this.#laenge; }
  get leben() { return this.#leben; }
  get folge() { return [...this.#folge]; }
  get fertig() { return this.#leben <= 0 || this.#laenge > MAX_LAENGE; }

  /** `eingabe` ist die Liste der eingegebenen Ziffern. Bei „rückwärts“ muss sie umgekehrt zur Folge sein. */
  antworten(eingabe) {
    if (this.fertig) throw new Error('Die Runde ist schon vorbei');
    const soll = this.konfig.rueckwaerts ? [...this.#folge].reverse() : [...this.#folge];
    const richtig = eingabe.length === soll.length && eingabe.every((z, i) => z === soll[i]);
    if (richtig) {
      this.#beste = this.#laenge;
      this.#treffer++;
      this.#laenge++;
    } else {
      this.#fehler++;
      this.#leben--;
    }
    if (!this.fertig) this.#neueFolge();
    return { richtig, loesung: soll };
  }

  /** Je höher die erreichte Länge, desto besser. */
  ergebnis() {
    if (!this.fertig) throw new Error('Die Runde ist noch nicht vorbei');
    return {
      spiel: SPIEL, stufe: this.stufe.schluessel, wert: this.#beste, kleinerIstBesser: false,
      treffer: this.#treffer, fehler: this.#fehler,
      bewertung: nachGroesseremWert(this.#beste, this.konfig.grenzen), zeitpunkt: Date.now()
    };
  }

  #neueFolge() {
    const folge = [];
    while (folge.length < this.#laenge) {
      const z = Math.floor(this.#zufall() * 10);
      if (z !== folge.at(-1)) folge.push(z); // keine Ziffer zweimal hintereinander
    }
    this.#folge = folge;
  }
}
