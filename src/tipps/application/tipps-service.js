import { RotierendeAuswahl } from '../../shared/rotierende-auswahl.js';

// Application Service: liefert den nächsten Hack, jeder einmal pro Durchgang.
export class TippsService {
  #auswahl;

  constructor({ sammlung, zufall = Math.random }) {
    this.#auswahl = new RotierendeAuswahl(() => sammlung.alle(), zufall);
  }

  naechstes() { return this.#auswahl.naechstes(); }
}
