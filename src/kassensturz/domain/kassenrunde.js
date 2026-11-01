import { nachKleinerWert } from '../../shared/training/bewertung.js';
import { erzeugeEinkaeufe } from './einkauf.js';

export const SPIEL = 'kassensturz';
export const ANZAHL_AUFGABEN = 10;
export const STRAFE_MS = 5000; // jeder Fehler kostet fünf Sekunden

// Sekunden pro Einkauf: [klare Sicht, Dunst], langsamer heißt Nebel
const GRENZEN = { leicht: [4, 8], mittel: [7, 12], schwer: [10, 18], profi: [15, 26] };

// Aggregate Root: eine Runde mit zehn Einkäufen. Sie zählt Fehler und misst die Zeit.
export class Kassenrunde {
  #aufgaben;
  #index = 0;
  #fehler = 0;
  #start;
  #ende = null;

  constructor({ stufe, jetzt, anzahl = ANZAHL_AUFGABEN, zufall = Math.random }) {
    this.stufe = stufe;
    this.#aufgaben = erzeugeEinkaeufe(stufe.schluessel, anzahl, zufall);
    this.#start = jetzt;
  }

  get anzahl() { return this.#aufgaben.length; }
  get nummer() { return Math.min(this.#index + 1, this.anzahl); }
  get erledigt() { return this.#index; }
  get fertig() { return this.#index >= this.#aufgaben.length; }
  get fehler() { return this.#fehler; }

  /** Was der Kassenbon zeigt, ohne das Ergebnis. */
  get aktuelleAufgabe() {
    if (this.fertig) return null;
    const { ergebnis, ...sichtbar } = this.#aufgaben[this.#index];
    return sichtbar;
  }

  /** antwortCent: die Eingabe in Cent oder null, wenn sie kein gültiger Betrag war (zählt als Fehler). */
  antworten(antwortCent, jetzt) {
    if (this.fertig) throw new Error('Die Runde ist schon vorbei');
    const loesung = this.#aufgaben[this.#index].ergebnis;
    const richtig = antwortCent === loesung;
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
