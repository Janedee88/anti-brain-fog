import { nachGroesseremWert } from '../../shared/training/bewertung.js';
import * as A from './aufgaben.js';
import { bewerte } from './erklaerung.js';

export const SPIEL = 'schach-lernen';
export const ANZAHL = 8;
export const REGELWERK = 2; // Ergebnisse ab den neuen Stufen. Ältere Runden der Stufen 2 bis 4 zählen zu Stufe 1 (siehe Ergebnis-Speicher).
const MAX_WIEDERHOLUNGEN = 3;

const FIGUREN = ['turm', 'laeufer', 'dame', 'koenig', 'springer', 'bauer'];

// Die vier Stufen. Jede mischt eine Aufgabe einer früheren Stufe unter, damit Gelerntes frisch bleibt.
// plan(zufall) liefert die acht Aufgaben in der Reihenfolge der Runde: erst leichter, dann schwerer.
export const KONFIG = {
  leicht: {
    titel: 'Bewegen', beschreibung: 'Wie ziehen die Figuren? Alle sechs, vom leeren Brett bis zum Gedränge',
    lektionen: [], grenzen: [7, 5],
    plan: zufall => {
      const extra = [0, 1].map(() => FIGUREN[Math.floor(zufall() * FIGUREN.length)]);
      const figuren = mischen([...FIGUREN, ...extra], zufall);
      // Die Dame erst ab Aufgabe 4: Auf dem leeren Brett hat sie zu viele Felder
      figuren.forEach((f, i) => { if (f === 'dame' && i < 3) { const j = 3 + Math.floor(zufall() * 5); [figuren[i], figuren[j]] = [figuren[j], figuren[i]]; } });
      return figuren.map((f, k) => () => A.bewegen(f, k < 3 ? 0 : k < 6 ? 1 : 2, zufall));
    }
  },
  mittel: {
    titel: 'Schach!', beschreibung: 'Schach erkennen, den König retten, gefesselte Figuren',
    lektionen: ['schach', 'flucht', 'fesselung'], grenzen: [7, 5],
    plan: zufall => [
      A.schachgeberFinden, A.koenigsflucht, A.koenigRetten, z => A.bewegen(FIGUREN[Math.floor(z() * 6)], 2, z),
      A.schachgeberFinden, A.fesselungFinden, A.koenigsflucht, A.koenigRetten
    ].map(f => () => f(zufall))
  },
  schwer: {
    titel: 'Sonderzüge und Spielende', beschreibung: 'Rochade, en passant, Umwandlung, Matt oder Patt?',
    lektionen: ['rochade', 'enpassant', 'umwandlung', 'spielende'], grenzen: [7, 5],
    plan: zufall => [
      A.rochadeFrage, A.stellungsStatus, A.enPassantAufgabe, A.rochadeFrage,
      A.stellungsStatus, A.umwandlungAufgabe, A.koenigRetten, A.stellungsStatus
    ].map(f => () => f(zufall))
  },
  profi: {
    titel: 'Matt setzen', beschreibung: 'Matt in einem Zug und hängende Figuren finden',
    lektionen: ['matt1', 'haengt'], grenzen: [6, 4],
    plan: zufall => [
      A.mattInEins, z => A.haengtAufgabe(z, 'weiss'), A.mattInEins, z => A.haengtAufgabe(z, 'schwarz'),
      A.stellungsStatus, A.mattInEins, z => A.haengtAufgabe(z, 'weiss'), A.mattInEins
    ].map(f => () => f(zufall))
  }
};

function mischen(liste, zufall) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Aggregate Root: eine Übungsrunde mit 8 Aufgaben. Falsch gelöste kommen am Ende noch einmal (zählen aber nicht mehr).
export class Uebungsrunde {
  #aufgaben;
  #wiederholung = [];
  #index = 0;
  #richtig = 0;
  #fehler = [];

  constructor({ stufe, zufall = Math.random }) {
    this.stufe = stufe;
    this.konfig = KONFIG[stufe.schluessel];
    this.#aufgaben = this.konfig.plan(zufall).map(baue => baue());
  }

  get anzahl() { return ANZAHL; }
  get inWiederholung() { return this.#index >= ANZAHL; }
  get nummer() { return this.inWiederholung ? this.#index - ANZAHL + 1 : this.#index + 1; }
  get wiederholungen() { return this.#wiederholung.length; }
  get erledigt() { return Math.min(this.#index, ANZAHL); }
  get fertig() { return this.#index >= ANZAHL + this.#wiederholung.length; }
  /** Die beim ersten Versuch falsch gelösten Aufgaben, zum Beispiel für Karteikarten. */
  get fehler() { return [...this.#fehler]; }

  get aktuell() {
    if (this.fertig) return null;
    return this.inWiederholung ? this.#wiederholung[this.#index - ANZAHL] : this.#aufgaben[this.#index];
  }

  /** Prüft die Antwort der aktuellen Aufgabe und erklärt sie (siehe erklaerung.js). */
  antworten(antwort) {
    if (this.fertig) throw new Error('Die Runde ist schon vorbei');
    const aufgabe = this.aktuell;
    const ergebnis = bewerte(aufgabe, antwort);
    if (!this.inWiederholung) {
      if (ergebnis.richtig) this.#richtig++;
      else {
        this.#fehler.push({ aufgabe, ergebnis });
        if (this.#wiederholung.length < MAX_WIEDERHOLUNGEN) this.#wiederholung.push(aufgabe);
      }
    }
    this.#index++;
    return ergebnis;
  }

  /** Je mehr richtige Aufgaben beim ersten Versuch, desto besser. */
  ergebnis() {
    if (!this.fertig) throw new Error('Die Runde ist noch nicht vorbei');
    return {
      spiel: SPIEL, stufe: this.stufe.schluessel, wert: this.#richtig, kleinerIstBesser: false, regelwerk: REGELWERK,
      treffer: this.#richtig, anzahl: ANZAHL, fehler: ANZAHL - this.#richtig,
      bewertung: nachGroesseremWert(this.#richtig, this.konfig.grenzen), zeitpunkt: Date.now()
    };
  }
}
