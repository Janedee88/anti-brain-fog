// Value Object: eine Farbe mit ihrem Namen und dem Farbwert für die Schrift.
export class Farbe {
  constructor(schluessel, name, wert) {
    Object.assign(this, { schluessel, name, wert });
    Object.freeze(this);
  }
}

Farbe.ALLE = Object.freeze([
  new Farbe('rot', 'Rot', '#d4533f'),
  new Farbe('blau', 'Blau', '#3a78d8'),
  new Farbe('gruen', 'Grün', '#2e9e6b'),
  new Farbe('gelb', 'Gelb', '#d9a400'),
  new Farbe('violett', 'Violett', '#8f6bd8'),
  new Farbe('orange', 'Orange', '#e5812f')
]);
