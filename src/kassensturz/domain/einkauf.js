// Domain Service: denkt sich Einkäufe aus. Gefragt wird die Summe, das Rückgeld oder beides nacheinander im Kopf.
// Alle Beträge in Cent. Der Zufall kommt von außen, damit man ihn testen kann.
const ARTIKEL = ['Brot', 'Milch', 'Käse', 'Äpfel', 'Butter', 'Kaffee', 'Eier', 'Nudeln', 'Saft', 'Tomaten', 'Joghurt', 'Schokolade', 'Reis', 'Bananen', 'Müsli', 'Gurke'];

const zahl = (von, bis, zufall) => von + Math.floor(zufall() * (bis - von + 1));
const ziehe = (liste, anzahl, zufall) => {
  const rest = [...liste];
  return Array.from({ length: anzahl }, () => rest.splice(Math.floor(zufall() * rest.length), 1)[0]);
};

// Preisarten je Stufe: glatte Euro, halbe Euro, typische Ladenpreise auf ,49 / ,99 / ,29, beliebige Cent
const PREIS = {
  glatt: z => zahl(1, 9, z) * 100,
  halb: z => zahl(2, 18, z) * 50,
  laden: z => zahl(0, 9, z) * 100 + [29, 49, 79, 99][zahl(0, 3, z)],
  krumm: z => zahl(30, 1290, z)
};

// Pro Stufe: Beschreibung, Preisart, Anzahl Artikel [von, bis], Scheine, Aufgabenarten
const KONFIG = {
  leicht: { text: 'Glatte Euro-Preise, 2 Artikel, zahlen mit 10 oder 20 €', preis: 'glatt', artikel: [2, 2], scheine: [1000, 2000], arten: ['summe', 'rueckgeld'] },
  mittel: { text: 'Preise in 50-Cent-Schritten, 2 bis 3 Artikel', preis: 'halb', artikel: [2, 3], scheine: [2000, 5000], arten: ['summe', 'rueckgeld'] },
  schwer: { text: 'Ladenpreise wie 2,49 € und 3,99 €, 3 Artikel', preis: 'laden', artikel: [3, 3], scheine: [2000, 5000], arten: ['summe', 'rueckgeld', 'beides'] },
  profi: { text: 'Krumme Cent-Beträge, 3 bis 4 Artikel', preis: 'krumm', artikel: [3, 4], scheine: [5000, 10000], arten: ['summe', 'rueckgeld', 'beides'] }
};

export const beschreibung = stufe => KONFIG[stufe].text;

// Eine Aufgabe: die Zeilen des Kassenbons, die Frage und das Ergebnis in Cent.
// „rueckgeld“ zeigt die Summe schon an, „beides“ verlangt erst die Summe im Kopf und dann das Rückgeld.
function aufgabe(k, zufall) {
  const art = k.arten[Math.floor(zufall() * k.arten.length)];
  const namen = ziehe(ARTIKEL, zahl(...k.artikel, zufall), zufall);
  const posten = namen.map(name => ({ name, cent: PREIS[k.preis](zufall) }));
  const summe = posten.reduce((s, p) => s + p.cent, 0);
  if (art === 'summe') return { art, posten, frage: 'Was kostet alles zusammen?', ergebnis: summe };
  const schein = k.scheine.find(s => s > summe) ?? Math.ceil((summe + 1) / 5000) * 5000;
  if (art === 'rueckgeld') return { art, posten, summe, schein, frage: `Du gibst ${schein / 100} €. Wie viel bekommst du zurück?`, ergebnis: schein - summe };
  return { art, posten, schein, frage: `Du gibst ${schein / 100} €. Wie viel bekommst du zurück?`, ergebnis: schein - summe };
}

/** Liefert `anzahl` Aufgaben für eine Stufe. */
export function erzeugeEinkaeufe(stufe, anzahl, zufall = Math.random) {
  const k = KONFIG[stufe];
  if (!k) throw new Error(`Keine Einkäufe für ${stufe}`);
  return Array.from({ length: anzahl }, () => aufgabe(k, zufall));
}
