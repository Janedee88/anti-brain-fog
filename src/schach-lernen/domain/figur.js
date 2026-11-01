// Value Object: eine Schachfigur mit einfacher Erklärung und kleinen Tipps.
// Das Zeichen ︎ erzwingt die Schriftdarstellung, damit iOS den Bauern nicht als Emoji zeigt.
export class Figur {
  constructor(schluessel, name, zeichen, erklaerung, tipps) {
    Object.assign(this, { schluessel, name, zeichen: `${zeichen}︎`, erklaerung, tipps });
    Object.freeze(this);
  }

  static von(schluessel) {
    const figur = Figur.ALLE.find(f => f.schluessel === schluessel);
    if (!figur) throw new Error(`Unbekannte Figur: ${schluessel}`);
    return figur;
  }
}

Figur.ALLE = Object.freeze([
  new Figur('turm', 'Turm', '♜',
    'Die Gerade: vor, zurück, zur Seite, so weit er will.',
    ['Türme sind auf offenen Linien am stärksten, ohne eigene Bauern im Weg.', 'Zwei Türme auf einer Linie beschützen sich gegenseitig.']),
  new Figur('laeufer', 'Läufer', '♝',
    'Die Diagonale. Er bleibt sein ganzes Leben auf einer Feldfarbe.',
    ['Jeder hat einen Läufer auf hellen und einen auf dunklen Feldern.', 'Lange Diagonalen machen ihn stark.']),
  new Figur('dame', 'Dame', '♛',
    'Turm und Läufer in einer Figur. Die stärkste auf dem Brett.',
    ['Sie ist etwa neun Bauern wert, die stärkste Figur.', 'Bring die Dame nicht zu früh ins Spiel, sonst wird sie gejagt.']),
  new Figur('koenig', 'König', '♚',
    'Ein Schritt in jede Richtung. Wichtigste Figur, aber kein Kämpfer: Wird er matt, ist die Partie verloren.',
    ['Bring ihn früh in Sicherheit, zum Beispiel mit der Rochade.', 'Im Endspiel wird der König zur aktiven Figur.']),
  new Figur('springer', 'Springer', '♞',
    'Der Einzige, der springt: zwei Felder gerade, eins zur Seite, über alles hinweg.',
    ['Springer stehen am besten nahe der Brettmitte.', 'Alte Regel: „Ein Springer am Rand bringt Kummer und Schand.“']),
  new Figur('bauer', 'Bauer', '♟',
    'Ein Schritt vor, geschlagen wird schräg. Kommt er ans Ende, wird er befördert.',
    ['Erreicht ein Bauer die letzte Reihe, wird er zu einer neuen Figur, meist zur Dame.', 'Bauern können nicht zurück: Überlege vor jedem Bauernzug.'])
]);
