// Value Object: ein kleiner Hack für den Alltag. Kurz, vorsichtig formuliert, nichts Medizinisches.
// `autor` und `art` machen ihn für die Randanzeige der Zitate austauschbar mit einem Zitat.
export class Tipp {
  constructor({ text, bereich }) {
    Object.assign(this, { text, bereich, autor: 'Kleiner Hack', art: 'tipp' });
    Object.freeze(this);
  }
}
