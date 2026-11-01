// Value Object: die vier Etappen, die alle Spiele von Anti Brain Fog gemeinsam haben.
// Die Schlüssel bleiben leicht, mittel, schwer und profi, damit gespeicherte Ergebnisse gültig bleiben.
export class Stufe {
  constructor(schluessel, name, sterne, untertitel) {
    Object.assign(this, { schluessel, name, sterne, untertitel });
    Object.freeze(this);
  }

  static von(schluessel) {
    const stufe = Stufe.ALLE.find(s => s.schluessel === schluessel);
    if (!stufe) throw new Error(`Unbekannte Stufe: ${schluessel}`);
    return stufe;
  }
}

Stufe.ALLE = Object.freeze([
  new Stufe('leicht', 'Wiese', '★', 'Sanfter Einstieg'),
  new Stufe('mittel', 'Waldpfad', '★★', 'Es wird anspruchsvoller'),
  new Stufe('schwer', 'Bergkamm', '★★★', 'Volle Konzentration'),
  new Stufe('profi', 'Gipfel', '★★★★', 'Für Geübte')
]);
