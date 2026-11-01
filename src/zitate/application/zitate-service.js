import { RotierendeAuswahl } from '../../shared/rotierende-auswahl.js';

// Application Service: liefert das nächste Zitat. Jedes kommt einmal pro Durchgang, kein Zitat zweimal hintereinander.
export class ZitateService {
  #auswahl;

  constructor({ sammlung, zufall = Math.random }) {
    this.#auswahl = new RotierendeAuswahl(() => sammlung.alle(), zufall);
  }

  naechstes() { return this.#auswahl.naechstes(); }
}
