// Nice to know zum Kassensturz und die Rechentipps, die vor Stufe 1 in einem eigenen Fenster erscheinen.
// `rolle` steuert, welche Karten auf der Stufen-Seite erscheinen (trainiert, wissen).
export const INFO = {
  karten: [
    { rolle: 'trainiert', symbol: '🧠', kopf: 'Im Kopf', text: 'Du hältst mehrere Preise im Arbeitsgedächtnis, rundest, rechnest und gleichst wieder aus. Genau das brauchst du an jeder Kasse.' },
    { rolle: 'gehirn', symbol: '🧠', kopf: 'Was im Gehirn passiert', text: 'Wie beim Kopfrechnen arbeiten Scheitellappen und Stirnhirn zusammen. Dazu kommt mehr Arbeitsgedächtnis: mehrere Preise festhalten, während du rechnest. Runden und Ausgleichen sind Tricks, die das Arbeitsgedächtnis entlasten. Darum fühlen sie sich leichter an.' },
    { rolle: 'wissen', symbol: '💡', kopf: 'Wusstest du?', text: 'Preise wie 2,99 € wirken billiger, weil wir zuerst die vordere Zahl lesen. Wer im Kopf aufrundet, lässt sich davon weniger täuschen.' },
    { rolle: 'alltag', symbol: '💡', kopf: 'Im Alltag üben', text: 'Leg beim Einkaufen jeden Artikel gedanklich auf eine laufende Summe. An der Kasse vergleichst du mit dem Bon.' },
    { rolle: 'alltag', symbol: '💡', kopf: 'Bargeld zählen', text: 'Zahl ab und zu bar und zähl das Rückgeld nach, bevor du es einsteckst. Das ist die beste Übung für dieses Spiel.' },
    { rolle: 'zeit', symbol: '📈', kopf: 'Was regelmäßiges Üben bewirkt', text: 'Du überschlägst schneller, merkst Fehler auf dem Bon eher und brauchst weniger Anstrengung. Hörst du auf, geht das Tempo zurück.' },
    { rolle: 'forschung', symbol: '🔬', kopf: 'Ehrlich gesagt', text: 'Du wirst besser im Rechnen mit Geld. Dass es darüber hinaus klüger macht, ist nicht belegt.' }
  ]
};

/** Tipps zum schnelleren Rechnen, gezeigt vor dem Start auf Stufe 1. */
export const SCHNELL_TIPPS = [
  { kopf: 'Rückgeld: hochzählen', text: 'Du gibst 20 € für 13 €: Zähl von 13 hoch bis 20. Das sind 7 €. Hochzählen ist leichter als abziehen.' },
  { kopf: 'Erst runden, dann ausgleichen', text: 'Aus 2,99 € wird 3 € minus 1 Cent. Rechne mit runden Beträgen und zieh die Cent am Ende ab.' },
  { kopf: 'Euro und Cent getrennt', text: 'Zähl erst alle Euro zusammen, dann alle Cent. Am Ende werden 100 Cent zu einem Euro.' },
  { kopf: 'Laufende Summe', text: 'Merk dir nur ein Zwischenergebnis und leg jeden Preis darauf, statt alle Preise auf einmal im Kopf zu halten.' }
];
