import { Figur } from './figur.js';

// Kurz erklärt zum Wischen: erst das Brett und die Grundregeln, dann jede Figur, am Ende der Stand der Forschung.
// Hier üben wir nur, wie die Figuren ziehen. Schach und Schachmatt kommen später dazu.
// ︎ erzwingt die Schriftdarstellung der Zeichen (sonst zeigt iOS manche als Emoji).
export const INFO = {
  karten: [
    { symbol: '♟︎', kopf: 'Das Brett', text: '8 × 8 Felder, Spalten a bis h, Reihen 1 bis 8. Unten rechts liegt ein helles Feld. Weiß beginnt, danach ziehen beide abwechselnd.' },
    { symbol: '👑', kopf: 'Das Ziel', text: 'Setz den König des Gegners matt: Greif ihn so an, dass er nirgends mehr hinkann.' },
    { symbol: '♜︎', kopf: 'Deine Figuren', text: 'In dieser Übung spielst du Weiß und ziehst nach oben. Die hellen Figuren gehören dir, die dunklen dem Gegner.' },
    { symbol: '⚔︎', kopf: 'Ziehen und Schlagen', text: 'Eine Figur zieht auf ein freies Feld oder auf ein Feld mit einer gegnerischen Figur. Die gegnerische ist dann geschlagen und kommt vom Brett. Auf ein Feld mit einer eigenen Figur darf man nie.' },
    { symbol: '✔︎', kopf: 'Was man muss', text: 'Wer am Zug ist, muss ziehen. Schlagen ist aber immer freiwillig, anders als beim Brettspiel „Dame“.' },
    ...Figur.ALLE.map(f => ({ symbol: f.zeichen, kopf: f.name, text: f.erklaerung })),
    { symbol: '♚︎', kopf: 'Schach', text: 'Wird ein König angegriffen, steht er im Schach. Dann muss er sofort gerettet werden: wegziehen, eine Figur dazwischenstellen oder den Angreifer schlagen. Einen Zug, nach dem der eigene König im Schach stünde, darf man nie machen.' },
    { symbol: '👑', kopf: 'Schachmatt', text: 'Steht der König im Schach und kein Zug rettet ihn, ist er matt. Die Partie ist verloren.' },
    { symbol: '♚︎', kopf: 'Patt', text: 'Wer am Zug ist, nicht im Schach steht und trotzdem keinen erlaubten Zug hat, ist patt. Die Partie endet unentschieden.' },
    { symbol: '♜︎', kopf: 'Rochade', text: 'König zwei Felder Richtung Turm, Turm springt über ihn auf das Feld daneben. Nur wenn beide noch nie gezogen haben, alles dazwischen frei ist und der König weder im Schach steht noch über ein angegriffenes Feld zieht oder darauf landet.' },
    { symbol: '♟︎', kopf: 'En passant', text: 'Zieht ein Bauer zwei Felder vor und landet neben einem gegnerischen Bauern, darf dieser ihn im nächsten Zug schlagen, als wäre er nur ein Feld gegangen.' },
    { symbol: '♛︎', kopf: 'Umwandlung', text: 'Erreicht ein Bauer die letzte Reihe, wird er sofort zu einer Dame, einem Turm, Läufer oder Springer. Meist zur Dame.' },
    { symbol: '🤝', kopf: 'Remis', text: 'Unentschieden endet eine Partie bei Patt, wenn beide zustimmen, wenn dieselbe Stellung dreimal vorkommt, nach 50 Zügen beider Seiten ohne Schlagen und ohne Bauernzug, oder wenn keiner mehr matt setzen kann (zum Beispiel nur König gegen König).' },
    { symbol: '⚖︎', kopf: 'Was die Figuren wert sind', text: 'Bauer 1, Springer 3, Läufer 3, Turm 5, Dame 9. Damit prüfst du, ob sich ein Tausch lohnt. Der König ist unbezahlbar.' },
    { symbol: '🧠', kopf: 'Im Kopf', text: 'Schach fordert Vorausdenken und Mustererkennung. Geübte Spieler sehen Stellungen als bekannte Muster statt als einzelne Figuren (Chase und Simon, 1973).' },
    { rolle: 'gehirn', symbol: '🧠', kopf: 'Was im Gehirn passiert', text: 'Beim Schach planen Bereiche im Stirnhirn Züge voraus, der Scheitellappen verfolgt Linien und Felder. Geübte erkennen ganze Stellungen als Muster. In einer Studie arbeitete bei Schachprofis dabei sogar ein Bereich mit, der sonst Gesichter erkennt (Bilalić und Kollegen, 2011).' },
    { symbol: '💡', kopf: 'Im Alltag üben', text: 'Spiel kurze Partien statt langer und sieh dir nach jeder einen Fehler an. Aus einem erkannten Fehler lernst du mehr als aus zehn gewonnenen Partien.' },
    { symbol: '🔬', kopf: 'Ehrlich gesagt', text: 'Üben macht dich besser im Schach. Dass Schach allgemein klüger macht, ist kaum belegt.' }
  ]
};
