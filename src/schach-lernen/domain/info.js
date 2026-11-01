import { Figur } from './figur.js';

// Kurz erklärt zum Wischen: erst das Brett, dann jede Figur, am Ende der Stand der Forschung.
// Hier üben wir nur, wie die Figuren ziehen. Schach und Schachmatt kommen später dazu.
export const INFO = {
  karten: [
    { symbol: '♟︎', kopf: 'Das Brett', text: '8 × 8 Felder, Spalten a bis h, Reihen 1 bis 8. Unten rechts liegt ein helles Feld, Weiß fängt an.' },
    { symbol: '👑', kopf: 'Das Ziel', text: 'Setz den König des Gegners matt: so angreifen, dass er nirgends mehr hinkann.' },
    ...Figur.ALLE.map(f => ({ symbol: f.zeichen, kopf: f.name, text: f.erklaerung })),
    { symbol: '🧠', kopf: 'Im Kopf', text: 'Schach fordert Vorausdenken und Mustererkennung. Geübte Spieler sehen Stellungen als bekannte Muster statt als einzelne Figuren (Chase und Simon, 1973).' },
    { symbol: '💡', kopf: 'Im Alltag üben', text: 'Spiel kurze Partien statt langer und sieh dir nach jeder einen Fehler an. Aus einem erkannten Fehler lernst du mehr als aus zehn gewonnenen Partien.' },
    { symbol: '🔬', kopf: 'Ehrlich gesagt', text: 'Üben macht dich besser im Schach. Dass Schach allgemein klüger macht, ist kaum belegt.' }
  ]
};
