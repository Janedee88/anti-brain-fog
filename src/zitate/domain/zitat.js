// Value Object: ein deutsches Zitat mit Urheber.
// `sinngemaess` ist wahr, wenn der Satz den Gedanken des Urhebers wiedergibt, aber kein belegter Wortlaut ist.
export class Zitat {
  constructor({ text, autor, quelle = '', sinngemaess = false }) {
    Object.assign(this, { text, autor, quelle, sinngemaess });
    Object.freeze(this);
  }
}
