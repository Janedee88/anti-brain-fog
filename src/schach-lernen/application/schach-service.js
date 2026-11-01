import { Stufe } from '../../shared/training/stufe.js';
import { KONFIG, SPIEL, Uebungsrunde } from '../domain/uebungsrunde.js';

// Application Service: die Anwendungsfälle von Schach lernen.
export class SchachService {
  #bestwerte;

  constructor({ bestwerte }) {
    this.#bestwerte = bestwerte;
  }

  stufen() {
    return Stufe.ALLE.map(s => ({
      schluessel: s.schluessel, name: s.name, sterne: s.sterne,
      beschreibung: KONFIG[s.schluessel].beschreibung,
      bestwert: this.#bestwerte.bestwert(SPIEL, s.schluessel, false)
    }));
  }

  starten(stufe) { return new Uebungsrunde({ stufe: Stufe.von(stufe) }); }

  abschliessen(runde) {
    const ergebnis = runde.ergebnis();
    const { bisher, neuerBestwert } = this.#bestwerte.speichern(ergebnis);
    return { ...ergebnis, bisher, neuerBestwert };
  }
}
