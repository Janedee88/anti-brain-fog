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
    { symbol: '🧠', kopf: 'Im Kopf', text: 'Schach fordert Vorausdenken und Mustererkennung. Geübte Spieler sehen Stellungen als bekannte Muster statt als einzelne Figuren (Chase und Simon, 1973).' },
    { symbol: '💡', kopf: 'Im Alltag üben', text: 'Spiel kurze Partien statt langer und sieh dir nach jeder einen Fehler an. Aus einem erkannten Fehler lernst du mehr als aus zehn gewonnenen Partien.' },
    { symbol: '🔬', kopf: 'Ehrlich gesagt', text: 'Üben macht dich besser im Schach. Dass Schach allgemein klüger macht, ist kaum belegt.' }
  ]
};
