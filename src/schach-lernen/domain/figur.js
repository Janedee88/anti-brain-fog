// Value Object: eine Schachfigur, erklärt für Erwachsene, die Schach noch nicht kennen.
// kurz: ein Satz für Überschriften. erklaerung: die Regel in Ruhe. tipps: was man sonst wissen sollte.
// pronomen: „er“ oder „sie“, damit Fragen wie „auf die sie ziehen darf“ stimmen.
// Das Zeichen U+FE0E erzwingt die Schriftdarstellung, damit iOS den Bauern nicht als Emoji zeigt.
export class Figur {
  constructor({ schluessel, name, pronomen, zeichen, kurz, erklaerung, tipps }) {
    Object.assign(this, { schluessel, name, pronomen, zeichen: `${zeichen}︎`, kurz, erklaerung, tipps });
    Object.freeze(this);
  }

  static von(schluessel) {
    const figur = Figur.ALLE.find(f => f.schluessel === schluessel);
    if (!figur) throw new Error(`Unbekannte Figur: ${schluessel}`);
    return figur;
  }
}

Figur.ALLE = Object.freeze([
  new Figur({
    schluessel: 'turm', name: 'Turm', pronomen: 'er', zeichen: '♜',
    kurz: 'Zieht gerade: vor, zurück, nach links oder rechts.',
    erklaerung: 'Der Turm zieht in gerader Linie: nach vorn, nach hinten, nach links oder nach rechts, so viele Felder er will. Über andere Figuren springen darf er nicht.',
    tipps: [
      'Steht eine eigene Figur im Weg, endet sein Zug davor. Steht eine gegnerische im Weg, darf er sie schlagen und auf ihr Feld ziehen.',
      'Zum Finden der Felder: Geh vom Turm aus nacheinander die vier Richtungen ab, bis etwas im Weg steht oder das Brett endet.',
      'Türme sind auf freien Linien am stärksten, also wenn keine eigenen Bauern davorstehen.'
    ]
  }),
  new Figur({
    schluessel: 'laeufer', name: 'Läufer', pronomen: 'er', zeichen: '♝',
    kurz: 'Zieht schräg, so weit er will.',
    erklaerung: 'Der Läufer zieht nur schräg (diagonal), in alle vier schrägen Richtungen, so viele Felder er will. Dadurch bleibt er immer auf Feldern derselben Farbe. Über andere Figuren springen darf er nicht.',
    tipps: [
      'Eine eigene Figur versperrt ihm den Weg. Eine gegnerische darf er schlagen und auf ihr Feld ziehen.',
      'Zum Finden der Felder: Folge von seinem Feld aus jeder der vier Schrägen, bis etwas im Weg steht oder das Brett endet.',
      'Jede Seite hat zwei Läufer: einen für die hellen und einen für die dunklen Felder.'
    ]
  }),
  new Figur({
    schluessel: 'dame', name: 'Dame', pronomen: 'sie', zeichen: '♛',
    kurz: 'Zieht gerade und schräg, so weit sie will.',
    erklaerung: 'Die Dame kann alles, was Turm und Läufer können: gerade und schräg, in alle acht Richtungen, so viele Felder sie will. In einem Zug bleibt sie in einer Richtung, sie biegt nicht ab. Über andere Figuren springen darf sie nicht.',
    tipps: [
      'Zum Finden der Felder: Stell dir einen Stern mit acht Strahlen vor. Folge jedem Strahl, bis etwas im Weg steht oder das Brett endet.',
      'Eine eigene Figur versperrt ihr den Weg. Eine gegnerische darf sie schlagen und auf ihr Feld ziehen.',
      'Sie ist die stärkste Figur, etwa so viel wert wie neun Bauern. Hol sie nicht zu früh heraus, sonst jagt der Gegner sie mit kleinen Figuren.'
    ]
  }),
  new Figur({
    schluessel: 'koenig', name: 'König', pronomen: 'er', zeichen: '♚',
    kurz: 'Zieht genau ein Feld, in jede Richtung.',
    erklaerung: 'Der König zieht genau ein Feld weit, in jede Richtung: vor, zurück, zur Seite oder schräg. Er ist die wichtigste Figur: Wird er angegriffen und kann nicht mehr entkommen, heißt das Schachmatt, und die Partie ist verloren.',
    tipps: [
      'Auf ein Feld mit einer eigenen Figur darf er nicht. Eine gegnerische Figur direkt neben ihm darf er schlagen.',
      'Im echten Spiel darf er nie auf ein Feld ziehen, das eine gegnerische Figur angreift. In dieser Übung zählt nur, wie er sich bewegt.',
      'Bring ihn früh in Sicherheit, zum Beispiel mit der Rochade, einem Sonderzug zusammen mit einem Turm.'
    ]
  }),
  new Figur({
    schluessel: 'springer', name: 'Springer', pronomen: 'er', zeichen: '♞',
    kurz: 'Springt im „L“: zwei Felder gerade, eins zur Seite.',
    erklaerung: 'Der Springer zieht wie ein „L“: zwei Felder gerade in eine Richtung, dann ein Feld zur Seite. Als einzige Figur springt er über alles hinweg, was dazwischen steht. Er landet immer auf einem Feld der anderen Farbe.',
    tipps: [
      'Nur das Zielfeld zählt: Ist es frei oder steht dort ein Gegner, darf er hin. Steht dort eine eigene Figur, nicht.',
      'Von der Mitte aus erreicht er acht Felder, am Rand weniger. Darum heißt es: „Ein Springer am Rand bringt Kummer und Schand.“',
      'Zum Finden der Felder: Zähl zwei Felder geradeaus, dann eins nach links oder rechts. Das geht in alle vier Richtungen, also bis zu acht Ziele.'
    ]
  }),
  new Figur({
    schluessel: 'bauer', name: 'Bauer', pronomen: 'er', zeichen: '♟',
    kurz: 'Zieht ein Feld vor, schlägt schräg.',
    erklaerung: 'Der Bauer zieht ein Feld geradeaus nach vorn, nie zurück. Steht er noch auf seinem Startfeld (Reihe 2), darf er auch zwei Felder auf einmal ziehen. Schlagen kann er nur schräg nach vorn, ein Feld weit.',
    tipps: [
      'Steht direkt vor ihm eine Figur, egal welche, ist er blockiert. Geradeaus schlagen kann er nicht.',
      'Erreicht er die letzte Reihe, wird er befördert: Er verwandelt sich in eine andere Figur, fast immer in eine Dame.',
      'Weil er nicht zurück kann, überleg dir jeden Bauernzug gut.'
    ]
  })
]);
