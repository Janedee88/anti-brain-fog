import { nachKleinerWert } from '../../shared/training/bewertung.js';
import { SYMBOLE } from './symbol.js';

export const SPIEL = 'blitz-erkennen';
export const DURCHGAENGE = 20;
export const MIN_MS = 50;   // kürzer lässt sich im Browser nicht verlässlich anzeigen
export const MAX_MS = 1200;

// optionen: Anzahl der Symbole zur Auswahl. gezeigt: wie viele Symbole gleichzeitig aufblitzen.
// zufallsort: Das Symbol erscheint an wechselnden Stellen statt in der Mitte. startMs: Anzeigedauer zu Beginn.
// grenzen: erreichte Anzeigedauer in Millisekunden für „klare Sicht“ und „Dunst“ (kürzer ist besser).
export const KONFIG = {
  leicht: { optionen: 4, gezeigt: 1, zufallsort: false, startMs: 700, grenzen: [150, 280], beschreibung: '1 Symbol, 4 zur Auswahl, in der Mitte' },
  mittel: { optionen: 6, gezeigt: 1, zufallsort: false, startMs: 450, grenzen: [120, 230], beschreibung: '1 Symbol, 6 zur Auswahl, in der Mitte' },
  schwer: { optionen: 6, gezeigt: 1, zufallsort: true, startMs: 350, grenzen: [140, 260], beschreibung: '1 Symbol, taucht an wechselnden Stellen auf' },
  profi: { optionen: 6, gezeigt: 2, zufallsort: false, startMs: 500, grenzen: [180, 330], beschreibung: '2 Symbole gleichzeitig, beide auswählen' }
};

// Aggregate Root: eine Runde Blitz-Erkennen. Die Anzeigedauer passt sich an (Treffer: kürzer, Fehler: länger),
// so findest du heraus, wie kurz du ein Symbol noch sicher erkennst.
export class Blitzrunde {
  #dauer;
  #durchgang = 0;
  #ziel = [];
  #ort = 4;
  #dauern = [];
  #treffer = 0;
  #zufall;

  constructor({ stufe, zufall = Math.random }) {
    this.stufe = stufe;
    this.konfig = KONFIG[stufe.schluessel];
    this.optionen = SYMBOLE.slice(0, this.konfig.optionen);
    this.#zufall = zufall;
    this.#dauer = this.konfig.startMs;
    this.#neuerDurchgang();
  }

  get anzahl() { return DURCHGAENGE; }
  get nummer() { return Math.min(this.#durchgang + 1, DURCHGAENGE); }
  get erledigt() { return this.#durchgang; }
  get fertig() { return this.#durchgang >= DURCHGAENGE; }
  get ziel() { return [...this.#ziel]; }
  /** Zelle 0 bis 8 eines 3 × 3 Rasters. Die Mitte ist 4. */
  get ort() { return this.#ort; }
  get anzeigeMs() { return Math.round(this.#dauer); }

  /** `auswahl` sind die Schlüssel der gewählten Symbole. */
  antworten(auswahl) {
    if (this.fertig) throw new Error('Die Runde ist schon vorbei');
    const soll = this.#ziel.map(s => s.schluessel);
    const richtig = auswahl.length === soll.length && soll.every(k => auswahl.includes(k));
    this.#dauern.push(this.#dauer);
    if (richtig) { this.#treffer++; this.#dauer = Math.max(MIN_MS, this.#dauer * 0.85); }
    else { this.#dauer = Math.min(MAX_MS, this.#dauer * 1.35); }
    this.#durchgang++;
    const ergebnis = { richtig, ziel: [...this.#ziel] };
    if (!this.fertig) this.#neuerDurchgang();
    return ergebnis;
  }

  /** Wert = mittlere Anzeigedauer der letzten zehn Durchgänge in Millisekunden. Kürzer ist besser. */
  ergebnis() {
    if (!this.fertig) throw new Error('Die Runde ist noch nicht vorbei');
    const letzte = this.#dauern.slice(-10);
    const wert = Math.round(letzte.reduce((s, d) => s + d, 0) / letzte.length);
    return {
      spiel: SPIEL, stufe: this.stufe.schluessel, wert, kleinerIstBesser: true,
      anzahl: DURCHGAENGE, treffer: this.#treffer, fehler: DURCHGAENGE - this.#treffer,
      bewertung: nachKleinerWert(wert, this.konfig.grenzen), zeitpunkt: Date.now()
    };
  }

  #neuerDurchgang() {
    const pool = [...this.optionen];
    this.#ziel = [];
    for (let i = 0; i < this.konfig.gezeigt; i++) {
      this.#ziel.push(pool.splice(Math.floor(this.#zufall() * pool.length), 1)[0]);
    }
    this.#ort = this.konfig.zufallsort ? Math.floor(this.#zufall() * 9) : 4;
  }
}
