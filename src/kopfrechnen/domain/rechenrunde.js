import { nachKleinerWert } from '../../shared/training/bewertung.js';
import { erzeugeAufgaben } from './aufgabenstellung.js';

export const SPIEL = 'kopfrechnen';
export const ANZAHL_AUFGABEN = 20;
export const STRAFE_MS = 5000; // jeder Fehler kostet fünf Sekunden

// Sekunden pro Aufgabe: [klare Sicht, Dunst], langsamer heißt Nebel
const GRENZEN = { leicht: [2.5, 4.5], mittel: [4, 7], schwer: [6, 10], profi: [9, 15] };

// Aggregate Root: eine Runde mit 20 gemischten Rechenaufgaben. Sie zählt Fehler und misst die Zeit.
export class Rechenrunde {
  #aufgaben;
  #index = 0;
  #fehler = 0;
  #start;
  #ende = null;

  constructor({ stufe, jetzt, anzahl = ANZAHL_AUFGABEN, zufall = Math.random }) {
    this.stufe = stufe;
    this.#aufgaben = erzeugeAufgaben(stufe.schluessel, anzahl, zufall);
    this.#start = jetzt;
  }

  get anzahl() { return this.#aufgaben.length; }
  get nummer() { return Math.min(this.#index + 1, this.anzahl); }
  get erledigt() { return this.#index; }
  get fertig() { return this.#index >= this.#aufgaben.length; }
  get fehler() { return this.#fehler; }
  get aktuelleAufgabe() { return this.fertig ? null : this.#aufgaben[this.#index].text; }

  /** Prüft die Antwort und geht zur nächsten Aufgabe weiter. */
  antworten(antwort, jetzt) {
    if (this.fertig) throw new Error('Die Runde ist schon vorbei');
    const loesung = this.#aufgaben[this.#index].ergebnis;
    const richtig = antwort === loesung;
    if (!richtig) this.#fehler++;
    this.#index++;
    if (this.fertig) this.#ende = jetzt;
    return { richtig, loesung };
  }

  vergangenMs(jetzt) { return (this.#ende ?? jetzt) - this.#start; }

  /** Endergebnis: reine Zeit plus Strafzeit für Fehler. Je kleiner der Wert, desto besser. */
  ergebnis() {
    if (!this.fertig) throw new Error('Die Runde ist noch nicht vorbei');
    const dauerMs = this.#ende - this.#start;
    const strafMs = this.#fehler * STRAFE_MS;
    const gesamtMs = dauerMs + strafMs;
    return {
      spiel: SPIEL, stufe: this.stufe.schluessel, wert: gesamtMs, kleinerIstBesser: true,
      anzahl: this.anzahl, fehler: this.#fehler, dauerMs, strafMs, gesamtMs,
      bewertung: nachKleinerWert(gesamtMs / this.anzahl / 1000, GRENZEN[this.stufe.schluessel]), zeitpunkt: this.#ende
    };
  }
}
