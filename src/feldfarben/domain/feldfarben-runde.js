import { nachKleinerWert } from '../../shared/training/bewertung.js';
import { feldName, feldVon } from '../../schach-lernen/domain/zuege.js';

export const SPIEL = 'feldfarben';
export const ANZAHL = 20;
export const STRAFE_MS = 3000; // jeder Fehler kostet drei Sekunden

// Welche Farbe hat ein Feld? a1 ist dunkel. Ist die Summe aus Spalte (a = 1 … h = 8) und Reihe gerade, ist das Feld dunkel.
export const farbeVon = feld => { const { spalte, reihe } = feldVon(feld); return (spalte + reihe) % 2 === 0 ? 'dunkel' : 'hell'; };

// modus: 'farbig' (Brett mit Farben: Feld finden und ablesen), 'grau' (Brett ohne Farben: Feld finden, Farbe ausrechnen),
// 'blind' (kein Brett), 'paare' (blind: Haben zwei Felder dieselbe Farbe?). grenzen: Sekunden pro Aufgabe für „klar“ und „Dunst“.
export const KONFIG = {
  leicht: { modus: 'farbig', grenzen: [1.5, 3], beschreibung: 'Feld auf dem Brett finden und die Farbe ablesen' },
  mittel: { modus: 'grau', grenzen: [2.2, 4], beschreibung: 'Graues Brett: Feld finden, Farbe ausrechnen' },
  schwer: { modus: 'blind', grenzen: [2, 4], beschreibung: 'Ohne Brett, nur im Kopf' },
  profi: { modus: 'paare', grenzen: [3, 5.5], beschreibung: 'Blind: Haben zwei Felder dieselbe Farbe?' }
};

const zufallsFeld = zufall => feldName(Math.floor(zufall() * 8), Math.floor(zufall() * 8));

function neueAufgabe(modus, zufall, vorher) {
  if (modus === 'paare') {
    let a, b;
    do { a = zufallsFeld(zufall); b = zufallsFeld(zufall); } while (a === b);
    return { felder: [a, b], loesung: farbeVon(a) === farbeVon(b) ? 'gleich' : 'verschieden' };
  }
  let f;
  do { f = zufallsFeld(zufall); } while (f === vorher);
  return { felder: [f], loesung: farbeVon(f) };
}

// Aggregate Root: 20 Felder so schnell wie möglich. Fehler kosten Strafzeit, wie beim Kopfrechnen.
export class FeldfarbenRunde {
  #aufgaben = [];
  #index = 0;
  #fehler = 0;
  #start;
  #ende = null;

  constructor({ stufe, jetzt, zufall = Math.random }) {
    this.stufe = stufe;
    this.konfig = KONFIG[stufe.schluessel];
    for (let i = 0; i < ANZAHL; i++) this.#aufgaben.push(neueAufgabe(this.konfig.modus, zufall, this.#aufgaben.at(-1)?.felder[0]));
    this.#start = jetzt;
  }

  get anzahl() { return ANZAHL; }
  get nummer() { return Math.min(this.#index + 1, ANZAHL); }
  get erledigt() { return this.#index; }
  get fertig() { return this.#index >= ANZAHL; }
  get fehler() { return this.#fehler; }
  get aktuell() { return this.fertig ? null : this.#aufgaben[this.#index]; }

  antworten(antwort, jetzt) {
    if (this.fertig) throw new Error('Die Runde ist schon vorbei');
    const { loesung } = this.#aufgaben[this.#index];
    const richtig = antwort === loesung;
    if (!richtig) this.#fehler++;
    this.#index++;
    if (this.fertig) this.#ende = jetzt;
    return { richtig, loesung };
  }

  ergebnis() {
    if (!this.fertig) throw new Error('Die Runde ist noch nicht vorbei');
    const dauerMs = this.#ende - this.#start;
    const strafMs = this.#fehler * STRAFE_MS;
    const gesamtMs = dauerMs + strafMs;
    return {
      spiel: SPIEL, stufe: this.stufe.schluessel, wert: gesamtMs, kleinerIstBesser: true,
      anzahl: ANZAHL, fehler: this.#fehler, dauerMs, strafMs, gesamtMs,
      bewertung: nachKleinerWert(gesamtMs / ANZAHL / 1000, this.konfig.grenzen), zeitpunkt: this.#ende
    };
  }
}
