import { Stufe } from '../../shared/training/stufe.js';
import { KONFIG, SPIEL, Uebungsrunde } from '../domain/uebungsrunde.js';

// Application Service: die Anwendungsfälle von Schach lernen.
// fehlerAblage(aufgaben) legt falsch gelöste Aufgaben als Karteikarten ab und liefert, wie viele neu dazukamen.
export class SchachService {
  #bestwerte;
  #fehlerAblage;

  constructor({ bestwerte, fehlerAblage = () => 0 }) {
    this.#bestwerte = bestwerte;
    this.#fehlerAblage = fehlerAblage;
  }

  stufen() {
    return Stufe.ALLE.map(s => ({
      schluessel: s.schluessel, name: `${s.name} · ${KONFIG[s.schluessel].titel}`, sterne: s.sterne,
      beschreibung: KONFIG[s.schluessel].beschreibung, lektionen: KONFIG[s.schluessel].lektionen,
      bestwert: this.#bestwerte.bestwert(SPIEL, s.schluessel, false)
    }));
  }

  starten(stufe) { return new Uebungsrunde({ stufe: Stufe.von(stufe) }); }

  /** Speichert das Ergebnis und legt die Fehler als Karteikarten ab. */
  abschliessen(runde) {
    const ergebnis = runde.ergebnis();
    const { bisher, neuerBestwert } = this.#bestwerte.speichern(ergebnis);
    const neueKarten = this.#fehlerAblage(runde.fehler.map(f => f.aufgabe));
    return { ...ergebnis, bisher, neuerBestwert, neueKarten };
  }
}
