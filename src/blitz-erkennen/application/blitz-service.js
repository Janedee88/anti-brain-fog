import { Stufe } from '../../shared/training/stufe.js';
import { Blitzrunde, KONFIG, SPIEL } from '../domain/blitzrunde.js';

// Application Service: die Anwendungsfälle von Blitz-Erkennen.
export class BlitzService {
  #bestwerte;

  constructor({ bestwerte }) {
    this.#bestwerte = bestwerte;
  }

  stufen() {
    return Stufe.ALLE.map(s => ({
      schluessel: s.schluessel, name: s.name, sterne: s.sterne,
      beschreibung: KONFIG[s.schluessel].beschreibung,
      bestwert: this.#bestwerte.bestwert(SPIEL, s.schluessel, true)
    }));
  }

  starten(stufe) { return new Blitzrunde({ stufe: Stufe.von(stufe) }); }

  abschliessen(runde) {
    const ergebnis = runde.ergebnis();
    const { bisher, neuerBestwert } = this.#bestwerte.speichern(ergebnis);
    return { ...ergebnis, bisher, neuerBestwert };
  }
}
