// Übungstexte für die vier Stufen. Jede Stufe nimmt nur Zeichen, die bis dahin geübt sind:
// 1 Grundreihe · 2 alle Kleinbuchstaben · 3 Großbuchstaben und Umlaute · 4 ganze Sätze mit Satzzeichen und Ziffern.
// Buchstaben, bei denen man sich oft vertippt („Schwächen“), kommen häufiger dran.

// Stufe 1: nur a s d f g h j k l ö (die Grundreihe), dazu kurze Fingerübungen
const GRUNDREIHE_WOERTER = ['das', 'dass', 'lag', 'half', 'falls', 'kahl', 'las', 'ja', 'hals', 'gas', 'lass', 'fass', 'als', 'all', 'kalk', 'saal', 'aal', 'glas', 'gala', 'skala', 'salsa', 'hall', 'fall', 'jagd', 'sag', 'hass'];
const GRUNDREIHE_UEBUNGEN = ['fff jjj', 'fjfj', 'dkdk', 'slsl', 'aöaö', 'fdsa', 'jklö', 'asdf jklö', 'gh gh', 'fg hj'];

// Stufe 2: alle Kleinbuchstaben, ohne Umlaute und ß
const KLEIN_WOERTER = [
  'und', 'der', 'die', 'ein', 'mit', 'von', 'auf', 'ist', 'nicht', 'sich', 'auch', 'noch', 'wie', 'nur', 'oder', 'aber', 'wenn', 'jetzt',
  'schon', 'immer', 'gut', 'neu', 'heute', 'morgen', 'schnell', 'langsam', 'leicht', 'weit', 'klein', 'warm', 'kalt', 'hell', 'dunkel',
  'rot', 'blau', 'gelb', 'zeit', 'wort', 'satz', 'taste', 'finger', 'hand', 'buch', 'brief', 'text', 'name', 'zahl', 'weg', 'ziel',
  'jeder', 'wieder', 'zusammen', 'vielleicht', 'gestern', 'zwischen', 'quelle', 'paar', 'woche', 'monat', 'jahr', 'bitte', 'danke'
];

// Stufe 3: Großbuchstaben (Umschalttaste) und Umlaute
const GROSS_WOERTER = [
  'Haus', 'Baum', 'Kopf', 'Hand', 'Wasser', 'Küche', 'Brötchen', 'Tür', 'Straße', 'Fuß', 'Äpfel', 'Übung', 'Öl', 'Größe', 'Schlüssel',
  'Brücke', 'Gemüse', 'Frühling', 'Sonne', 'Wolke', 'Garten', 'Fenster', 'Zeit', 'Arbeit', 'Ferien', 'Mädchen', 'Bäcker', 'Müller',
  'Zürich', 'München', 'Köln', 'Tastatur', 'Bildschirm', 'Gehirn', 'Gedächtnis', 'Übermorgen', 'Ärger', 'Freude', 'schön', 'müde',
  'fröhlich', 'grün', 'heiß', 'süß', 'groß', 'später', 'natürlich', 'möglich', 'wählen', 'üben', 'hören', 'lösen'
];

// Stufe 4: ganze Sätze mit Satzzeichen und Ziffern
const SAETZE = [
  'Heute übe ich zehn Minuten.', 'Wer langsam schreibt, macht weniger Fehler.', 'Schau nicht auf die Tasten!',
  'Wie viele Anschläge schaffst du?', 'Um 7:30 Uhr trinke ich Kaffee.', 'Die Zeigefinger liegen auf F und J.',
  'Übung macht den Meister, sagt man.', 'Im Jahr 2026 lerne ich tippen.', 'Kurz und oft ist besser als lang und selten.',
  'Der Daumen drückt die Leertaste.', 'Ein Fehler? Kein Problem, weiter geht es!', 'Am Montag, Dienstag und Freitag habe ich Zeit.',
  'Mein Ziel: 150 Anschläge pro Minute.', 'Gute Haltung hilft: Schultern locker, Handgelenke gerade.',
  'Schreib erst genau, dann schnell.', 'Die Straße ist 3,5 Kilometer lang.', 'Was ist leichter: Schach oder Tippen?',
  'Mit 10 Fingern geht es schneller als mit 2.', 'Pausen sind wichtig, auch für die Hände.', 'Tippe so, als würdest du Klavier spielen.'
];

export const LAENGE = { leicht: 70, mittel: 90, schwer: 100, profi: 110 };

const gewicht = (wort, schwaechen) => 1 + [...wort.toLowerCase()].reduce((s, z) => s + Math.min(3, schwaechen[z] ?? 0), 0);

function waehle(liste, zufall, schwaechen) {
  const summe = liste.reduce((s, w) => s + gewicht(w, schwaechen), 0);
  let wurf = zufall() * summe;
  for (const w of liste) { wurf -= gewicht(w, schwaechen); if (wurf <= 0) return w; }
  return liste.at(-1);
}

/** Ein Übungstext der Stufe. schwaechen: { zeichen: wie oft vertippt } */
export function uebungstext(stufe, { zufall = Math.random, schwaechen = {} } = {}) {
  const ziel = LAENGE[stufe];
  if (stufe === 'profi') {
    const saetze = [];
    let laenge = 0;
    while (laenge < ziel) {
      const satz = waehle(SAETZE.filter(s => !saetze.includes(s)), zufall, schwaechen);
      saetze.push(satz);
      laenge += satz.length + 1;
    }
    return saetze.join(' ');
  }
  const quelle = stufe === 'leicht' ? GRUNDREIHE_WOERTER : stufe === 'mittel' ? KLEIN_WOERTER : GROSS_WOERTER;
  const teile = [];
  let laenge = 0;
  let vorher = '';
  while (laenge < ziel) {
    // In Stufe 1 ist jedes dritte Stück eine kurze Fingerübung
    const teil = stufe === 'leicht' && teile.length % 3 === 2 ? GRUNDREIHE_UEBUNGEN[Math.floor(zufall() * GRUNDREIHE_UEBUNGEN.length)] : waehle(quelle, zufall, schwaechen);
    if (teil === vorher) continue;
    teile.push(teil);
    vorher = teil;
    laenge += teil.length + 1;
  }
  return teile.join(' ');
}

/** Für Tests: alle Wörter und Sätze, damit geprüft werden kann, dass jede Stufe nur ihre Zeichen nutzt. */
export const QUELLEN = { leicht: [...GRUNDREIHE_WOERTER, ...GRUNDREIHE_UEBUNGEN], mittel: KLEIN_WOERTER, schwer: GROSS_WOERTER, profi: SAETZE };
