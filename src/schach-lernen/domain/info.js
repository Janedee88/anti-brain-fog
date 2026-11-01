import { Figur } from './figur.js';

// Kurz erklärt zum Wischen: erst das Brett, dann jede Figur, am Ende der Stand der Forschung.
// Hier üben wir nur, wie die Figuren ziehen. Schach und Schachmatt kommen später dazu.
export const INFO = {
  karten: [
    { symbol: '♟︎', kopf: 'Das Brett', text: '8 × 8 Felder, Spalten a bis h, Reihen 1 bis 8. Unten rechts liegt ein helles Feld, Weiß fängt an.' },
    { symbol: '👑', kopf: 'Das Ziel', text: 'Setz den König des Gegners matt: so angreifen, dass er nirgends mehr hinkann.' },
    ...Figur.ALLE.map(f => ({ symbol: f.zeichen, kopf: f.name, text: f.erklaerung })),
    { symbol: '🔬', kopf: 'Ehrlich gesagt', text: 'Üben macht dich besser im Schach. Dass Schach allgemein klüger macht, ist kaum belegt.' }
  ]
};
