// Kurze Lektionen zum Zuschauen, eine pro Regel. Erst sehen, dann selbst tun: Jede Stufe beginnt mit ihren Lektionen,
// und in jeder Aufgabe öffnet „📖 Regel“ die passende.
// Eine Szene: fen (Stellung), text, dazu nach Bedarf
//   zuege: vorgeführte Züge { weg: [Felder], schlag?: Feld, wird?: Figur, mit?: [von, nach] (zweite Figur, z. B. der Turm bei der Rochade) }
//   punkte: erlaubte Felder · ringe: Figuren, die man schlagen kann · kreuze: verbotene Felder
//   pfeile: [[von, nach, 'rot' | 'gruen']] · schach: Feld des Königs, der im Schach steht
export const LEKTIONEN = {
  schach: {
    titel: 'Schach und die drei Rettungen',
    kurz: 'Steht dein König im Schach, musst du ihn sofort retten.',
    szenen: [
      { fen: '4k3/8/8/8/1b6/8/5P2/3NK2R w - -', schach: 'e1', pfeile: [['b4', 'e1', 'rot']],
        text: 'Schach! Der schwarze Läufer greift deinen König an. Dann musst du sofort etwas dagegen tun. Es gibt genau drei Wege.' },
      { fen: '4k3/8/8/8/1b6/8/5P2/3NK2R w - -', schach: 'e1', pfeile: [['b4', 'e1', 'rot']], zuege: [{ weg: ['e1', 'e2'] }],
        text: '1. Wegziehen: Der König geht auf ein Feld, das niemand angreift.' },
      { fen: '4k3/8/8/8/1b6/8/5P2/3NK2R w - -', schach: 'e1', pfeile: [['b4', 'e1', 'rot']], zuege: [{ weg: ['d1', 'c3'] }],
        text: '2. Dazwischenstellen: Eine eigene Figur sperrt den Weg des Angreifers. Gegen einen Springer geht das nicht, er springt ja.' },
      { fen: '4k3/8/8/8/1b6/8/5P2/1R2K3 w - -', schach: 'e1', pfeile: [['b4', 'e1', 'rot']], zuege: [{ weg: ['b1', 'b4'] }],
        text: '3. Den Angreifer schlagen: Du nimmst die Figur, die Schach gibt, vom Brett.' },
      { fen: '4k3/8/8/8/1b6/8/3N4/4K3 w - -', pfeile: [['b4', 'e1', 'rot']], kreuze: ['d2'],
        text: 'Verboten ist jeder Zug, nach dem dein eigener König im Schach stünde. Der Springer auf d2 darf hier nicht weg, sonst träfe der Läufer den König.' }
    ]
  },
  flucht: {
    titel: 'Wohin darf der König?',
    kurz: 'Nie auf ein Feld, das der Gegner angreift.',
    szenen: [
      { fen: '7k/8/8/2r5/4K3/8/8/8 w - -', punkte: ['d3', 'e3', 'f3', 'd4', 'f4'], kreuze: ['d5', 'e5', 'f5'], pfeile: [['c5', 'f5', 'rot']],
        text: 'Der König darf nie auf ein Feld ziehen, das der Gegner angreift. Hier sperrt der Turm die ganze 5. Reihe.' },
      { fen: '4r2k/8/8/8/4K3/8/8/8 w - -', schach: 'e4', punkte: ['d3', 'f3', 'd4', 'f4', 'd5', 'f5'], kreuze: ['e3', 'e5'], pfeile: [['e8', 'e3', 'rot']],
        text: 'Vorsicht hinter dem König: Greift ihn ein Turm von vorn an, ist auch das Feld dahinter tabu. Der Turm träfe ihn dort weiter.' },
      { fen: '8/8/8/3k4/8/3K4/8/8 w - -', punkte: ['c2', 'd2', 'e2', 'c3', 'e3'], kreuze: ['c4', 'd4', 'e4'],
        text: 'Die beiden Könige dürfen nie direkt nebeneinanderstehen. Zwischen ihnen muss immer mindestens ein Feld frei bleiben.' }
    ]
  },
  fesselung: {
    titel: 'Gefesselte Figuren',
    kurz: 'Eine Figur, die den eigenen König abschirmt, darf nicht weg.',
    szenen: [
      { fen: '4r1k1/8/8/8/8/8/4N3/4K3 w - -', pfeile: [['e8', 'e1', 'rot']], kreuze: ['e2'],
        text: 'Der Springer steht zwischen deinem König und dem schwarzen Turm. Er ist gefesselt: Zöge er weg, stünde dein König im Schach. Also darf er nicht ziehen.' },
      { fen: '4r1k1/8/8/8/8/8/4R3/4K3 w - -', pfeile: [['e8', 'e1', 'rot']], zuege: [{ weg: ['e2', 'e8'] }],
        text: 'Auf der Linie darf eine gefesselte Figur aber bleiben. Dieser Turm kann sogar den Angreifer schlagen, weil der König dabei geschützt bleibt.' },
      { fen: '6k1/8/8/1b6/8/3N4/8/5K2 w - -', pfeile: [['b5', 'f1', 'rot']], kreuze: ['d3'],
        text: 'Läufer und Dame fesseln schräg. Der Springer auf d3 darf nicht ziehen.' }
    ]
  },
  rochade: {
    titel: 'Die Rochade',
    kurz: 'Ein Sonderzug mit König und Turm.',
    szenen: [
      { fen: '4k3/8/8/8/8/8/5PPP/4K2R w K -', zuege: [{ weg: ['e1', 'g1'], mit: ['h1', 'f1'] }],
        text: 'Bei der Rochade zieht der König zwei Felder zur Seite, und der Turm springt über ihn auf das Feld daneben. So steht der König sicher in der Ecke.' },
      { fen: '4k3/8/8/8/8/8/PPP5/R3K3 w Q -', zuege: [{ weg: ['e1', 'c1'], mit: ['a1', 'd1'] }],
        text: 'Zur langen Seite geht es genauso: König nach c1, Turm nach d1.' },
      { fen: '4k3/8/8/8/8/8/5PPP/4KB1R w K -', kreuze: ['f1'],
        text: 'Erlaubt ist sie nur, wenn König und Turm noch nie gezogen haben und alles zwischen ihnen frei ist. Hier steht der Läufer im Weg.' },
      { fen: '4kr2/8/8/8/8/8/6PP/4K2R w K -', pfeile: [['f8', 'f1', 'rot']], kreuze: ['f1'],
        text: 'Und: Der König darf nicht im Schach stehen und weder über ein angegriffenes Feld ziehen noch darauf landen. Hier greift der Turm f1 an, also keine Rochade.' }
    ]
  },
  enpassant: {
    titel: 'En passant',
    kurz: 'Ein Bauer schlägt einen anderen „im Vorbeigehen“.',
    szenen: [
      { fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - -', zuege: [{ weg: ['d7', 'd5'] }],
        text: 'Ein Bauer darf vom Startfeld zwei Felder vorziehen. Hier landet der schwarze Bauer dabei direkt neben deinem Bauern.' },
      { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6', zuege: [{ weg: ['e5', 'd6'], schlag: 'd5' }],
        text: 'Dann darf dein Bauer ihn schlagen, als wäre er nur ein Feld gegangen: Er zieht schräg nach d6, und der schwarze Bauer verschwindet.' },
      { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - -',
        text: 'Das geht nur sofort im nächsten Zug. Machst du erst etwas anderes, ist die Gelegenheit vorbei.' }
    ]
  },
  umwandlung: {
    titel: 'Die Umwandlung',
    kurz: 'Ein Bauer auf der letzten Reihe wird zu einer neuen Figur.',
    szenen: [
      { fen: '7k/4P3/6K1/8/8/8/8/8 w - -', zuege: [{ weg: ['e7', 'e8'], wird: 'dame' }],
        text: 'Erreicht ein Bauer die letzte Reihe, wird er sofort zu einer anderen Figur. Meist nimmt man die Dame. Hier ist das sogar Matt.' },
      { fen: '7k/4P3/6K1/8/8/8/8/8 w - -',
        text: 'Du darfst auch einen Turm, Läufer oder Springer wählen, nur keinen König und keinen Bauern. Manchmal ist das besser: wenn die Dame zum Beispiel Patt ergäbe oder nur ein Springer Matt setzt.' }
    ]
  },
  spielende: {
    titel: 'Matt, Patt und Remis',
    kurz: 'Wie eine Partie endet.',
    szenen: [
      { fen: 'R5k1/5ppp/8/8/8/8/8/6K1 b - -', schach: 'g8', pfeile: [['a8', 'g8', 'rot']],
        text: 'Schachmatt: Der König steht im Schach, und kein Zug rettet ihn. Wer matt setzt, gewinnt.' },
      { fen: '7k/5Q2/6K1/8/8/8/8/8 b - -', kreuze: ['g8', 'g7', 'h7'],
        text: 'Patt: Schwarz ist am Zug, steht nicht im Schach, hat aber keinen erlaubten Zug. Das ist unentschieden! Pass auf, dass dir das nicht passiert, wenn du vorn liegst.' },
      { fen: '4k3/8/8/8/8/8/8/4R1K1 b - -', schach: 'e8', pfeile: [['e1', 'e8', 'rot']], zuege: [{ weg: ['e8', 'd7'] }],
        text: 'Nur Schach: Der König ist angegriffen, kann sich aber retten. Dann geht das Spiel weiter.' },
      { fen: '8/8/3k4/8/8/4K3/8/8 w - -',
        text: 'Remis (unentschieden) ist eine Partie auch, wenn beide zustimmen, dieselbe Stellung dreimal vorkommt, 50 Züge lang nichts geschlagen und kein Bauer gezogen wurde oder zu wenig Material für ein Matt übrig ist, zum Beispiel nur die beiden Könige.' }
    ]
  },
  matt1: {
    titel: 'Matt in einem Zug finden',
    kurz: 'Zwei Muster und eine Methode.',
    szenen: [
      { fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - -', zuege: [{ weg: ['a1', 'a8'] }],
        text: 'Das Grundreihenmatt: Die eigenen Bauern sperren den König ein, ein Turm oder die Dame auf der letzten Reihe setzt matt.' },
      { fen: '7k/8/6K1/8/8/8/8/Q7 w - -', zuege: [{ weg: ['a1', 'g7'] }],
        text: 'Die Dame setzt matt, wenn ein eigener Stein sie deckt. Hier schützt der König sie, also kann der schwarze König sie nicht schlagen.' },
      { fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - -', pfeile: [['a1', 'a8', 'gruen']],
        text: 'So suchst du: Schau dir jeden Zug an, der Schach gibt. Dann frag: Kann der König weg? Kann jemand dazwischen? Kann jemand den Angreifer schlagen? Dreimal nein heißt Matt.' }
    ]
  },
  haengt: {
    titel: 'Was hängt?',
    kurz: 'Ungeschützte Figuren gehen verloren.',
    szenen: [
      { fen: '6k1/8/8/3n4/8/8/8/3R2K1 w - -', pfeile: [['d1', 'd5', 'rot']], zuege: [{ weg: ['d1', 'd5'] }],
        text: 'Eine Figur hängt, wenn sie angegriffen wird und keine eigene Figur sie deckt. Dann kann der Gegner sie gratis schlagen.' },
      { fen: '6k1/8/4p3/3n4/8/8/8/3R2K1 w - -', pfeile: [['d1', 'd5', 'rot'], ['e6', 'd5', 'gruen']],
        text: 'Hier deckt der Bauer den Springer. Schlägt dein Turm, schlägt der Bauer zurück: Du gibst einen Turm (5 Punkte) für einen Springer (3).' },
      { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - -',
        text: 'Frag dich vor jedem Zug: Was hängt bei mir? Was hängt beim Gegner? Allein das gewinnt viele Partien. Werte: Bauer 1, Springer 3, Läufer 3, Turm 5, Dame 9.' }
    ]
  }
};

/** Welche Lektion zu welcher Aufgabenart gehört. Stufe 1 (bewegen) zeigt stattdessen das Beispiel der Figur. */
export const LEKTION_FUER = {
  schachgeber: 'schach', retten: 'schach', flucht: 'flucht', fesselung: 'fesselung', rochade: 'rochade',
  enpassant: 'enpassant', umwandlung: 'umwandlung', status: 'spielende', matt1: 'matt1', haengt: 'haengt', gratis: 'haengt'
};

/** Tipps zum Antippen, mehrere pro Aufgabenart (Stufe 1 nimmt die Tipps der Figur). */
export const TIPPS = {
  schachgeber: ['Geh vom König aus alle acht Richtungen ab: Steht am Ende einer freien Linie ein Turm, Läufer oder eine Dame, die so ziehen kann?', 'Denk auch an Springer (im „L“ um den König herum) und an Bauern direkt schräg vor dem König.'],
  flucht: ['Prüf jedes der bis zu acht Nachbarfelder: Könnte eine schwarze Figur dorthin ziehen? Dann ist das Feld verboten.', 'Felder mit eigenen Figuren sind tabu. Eine schwarze Figur daneben darf der König schlagen, wenn sie nicht gedeckt ist.', 'Vorsicht: Steht der König auf der Linie eines Turms, ist auch das Feld hinter ihm angegriffen.'],
  retten: ['Drei Wege: mit dem König wegziehen, eine Figur dazwischenstellen oder den Angreifer schlagen.', 'Tipp zuerst deine Figur an, dann das Zielfeld.'],
  fesselung: ['Such eine schwarze Dame, einen Turm oder Läufer, der genau auf deinen König zielt, wenn eine deiner Figuren nicht im Weg stünde.', 'Gefesselt ist die Figur, die als einzige zwischen Angreifer und König steht.'],
  rochade: ['Drei Fragen: Ist zwischen König und Turm alles frei? Steht der König im Schach? Greift Schwarz ein Feld an, über das der König zieht oder auf dem er landet?', 'Kurze Rochade: Der König zieht über f1 nach g1. Lange Rochade: über d1 nach c1.'],
  enpassant: ['Der schwarze Bauer ist zwei Felder an deinem Bauern vorbeigezogen. Schlag ihn so, als wäre er nur ein Feld gegangen.', 'Dein Bauer zieht schräg auf das Feld hinter den schwarzen Bauern.'],
  umwandlung: ['Zieh den Bauern auf die letzte Reihe. Danach wählst du die neue Figur.', 'Prüf jede Figur: Gibt sie Schach, und kann der König nirgends hin? Eine Dame kann auch zu Patt führen!'],
  status: ['Erst: Steht der schwarze König im Schach? Dann: Hat Schwarz irgendeinen erlaubten Zug, mit irgendeiner Figur?', 'Schach und kein Zug = Matt. Kein Schach und kein Zug = Patt.'],
  matt1: ['Schau dir zuerst alle Züge an, die Schach geben.', 'Bei jedem Schach: Kann der König weg, kann jemand dazwischen, kann jemand den Angreifer schlagen? Dreimal nein heißt Matt.', 'Oft hilft das Grundreihenmatt: Der König ist hinter seinen eigenen Bauern eingesperrt.'],
  haengt: ['Geh jede deiner Figuren durch: Greift Schwarz sie an? Wenn ja: Deckt sie eine deiner Figuren?', 'Gedeckt heißt: Eine eigene Figur könnte auf dieses Feld ziehen, wenn dort ein Gegner stünde.'],
  gratis: ['Geh jede schwarze Figur durch: Kannst du sie schlagen? Wenn ja: Deckt sie eine schwarze Figur?', 'Gedeckt heißt: Eine schwarze Figur könnte zurückschlagen.']
};
