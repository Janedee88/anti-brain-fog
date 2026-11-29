// Kurze Beispiele zum Zuschauen: Für jede Figur zwei oder drei Stellungen, in denen sie ein paar Züge vormacht.
// von: Feld der weißen Figur. andere: weitere Figuren { feld: [figur, farbe] }.
// zuege: vorgeführte Züge, jeder als Weg aus Zwischenfeldern (der Springer zeigt sein „L“ in zwei Teilen).
// Die erlaubten Zielfelder (Punkte) rechnet die Oberfläche mit zuege() aus, also mit denselben Regeln wie die Aufgaben.
// Die Stellungen sind so gewählt, dass kein gezeigtes Feld im echten Spiel verboten wäre (zum Beispiel weil der König dort angegriffen würde).
export const BEISPIELE = {
  turm: [
    { von: 'd4', andere: {}, zuege: [['d8'], ['h4'], ['d1'], ['a4']],
      text: 'Gerade nach vorn, hinten, links oder rechts, so weit er will. Die Punkte zeigen alle Felder, die er erreichen kann.' },
    { von: 'd4', andere: { d6: ['bauer', 'weiss'], f4: ['springer', 'schwarz'], b4: ['laeufer', 'weiss'] }, zuege: [['d5'], ['f4']],
      text: 'Er springt nicht über Figuren. Vor einer eigenen (hell) ist Schluss. Eine gegnerische (dunkel) darf er schlagen: Er zieht auf ihr Feld, und sie kommt vom Brett.' }
  ],
  laeufer: [
    { von: 'd4', andere: {}, zuege: [['h8'], ['g1'], ['a1'], ['a7']],
      text: 'Schräg in alle vier Richtungen, so weit er will. Achte auf die Farbe: Dieser Läufer bleibt immer auf den dunklen Feldern.' },
    { von: 'd4', andere: { f6: ['bauer', 'weiss'], b2: ['turm', 'schwarz'] }, zuege: [['e5'], ['b2']],
      text: 'Auch er springt nicht über Figuren. Die eigene versperrt den Weg, die gegnerische darf er schlagen.' }
  ],
  dame: [
    { von: 'd4', andere: {}, zuege: [['d8'], ['h8'], ['h4'], ['g1'], ['a1'], ['a7']],
      text: 'Gerade und schräg, in alle acht Richtungen, so weit sie will. Sie verbindet Turm und Läufer, darum ist sie die stärkste Figur.' },
    { von: 'd4', andere: { d6: ['bauer', 'weiss'], f6: ['laeufer', 'schwarz'], b4: ['springer', 'schwarz'], f2: ['turm', 'weiss'] }, zuege: [['d5'], ['f6'], ['b4']],
      text: 'Sie springt nicht über Figuren und biegt in einem Zug nicht ab. Eigene Figuren versperren den Weg, gegnerische darf sie schlagen.' }
  ],
  koenig: [
    { von: 'd4', andere: {}, zuege: [['d5'], ['e5'], ['e4'], ['c3']],
      text: 'Genau ein Feld weit, in jede Richtung: gerade oder schräg. Mehr nicht.' },
    { von: 'e4', andere: { e5: ['bauer', 'weiss'], d5: ['springer', 'weiss'], f3: ['bauer', 'schwarz'] }, zuege: [['f3'], ['d4']],
      text: 'Auf Felder mit eigenen Figuren darf er nicht. Eine gegnerische direkt neben ihm darf er schlagen. Im echten Spiel darf er nie auf ein Feld, das der Gegner angreift.' }
  ],
  springer: [
    { von: 'd4', andere: {}, zuege: [['d6', 'e6'], ['f4', 'f5'], ['d2', 'c2'], ['b4', 'b3']],
      text: 'Zwei Felder gerade, dann eins zur Seite, wie ein „L“. Von der Mitte aus erreicht er so acht Felder.' },
    { von: 'd4', andere: {
      c3: ['bauer', 'weiss'], d3: ['bauer', 'weiss'], e3: ['bauer', 'weiss'], c4: ['bauer', 'weiss'],
      e4: ['bauer', 'weiss'], c5: ['bauer', 'weiss'], d5: ['bauer', 'weiss'], e5: ['bauer', 'weiss'],
      e6: ['laeufer', 'schwarz'], f5: ['turm', 'weiss']
    }, zuege: [['d6', 'e6'], ['d2', 'c2']],
      text: 'Er springt über alles, was dazwischen steht. Nur das Zielfeld zählt: frei oder ein Gegner ist erlaubt, eine eigene Figur nicht.' }
  ],
  bauer: [
    { von: 'e2', andere: {}, zuege: [['e3'], ['e4']],
      text: 'Ein Feld geradeaus nach vorn, nie zurück. Vom Startfeld (Reihe 2) darf er auch zwei Felder auf einmal.' },
    { von: 'e4', andere: { e5: ['bauer', 'schwarz'], d5: ['springer', 'schwarz'], f5: ['laeufer', 'weiss'] }, zuege: [['d5']],
      text: 'Steht direkt vor ihm etwas, kommt er nicht weiter. Schlagen kann er nur schräg nach vorn, ein Feld weit.' },
    { von: 'e7', andere: {}, zuege: [['e8']],
      text: 'Erreicht er die letzte Reihe, wird er befördert. Meist macht man ihn zur Dame.' }
  ]
};
