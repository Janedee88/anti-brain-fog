import { Figur } from '../domain/figur.js';
import { bewerte } from '../domain/erklaerung.js';
import { ausFen, alsFen, ziehe } from '../domain/regeln.js';
import { pseudoZug, zugText } from '../domain/erklaerung.js';

// Fehler werden Karteikarten: Jede falsch gelöste Schach-Aufgabe landet als Karte in der Kategorie „Schach“ der Karteikarten.
// Dort kommt sie beim Lernen immer wieder, bis man „Got it“ wählt. Die Karte speichert nur die Daten der Stellung (feld „schach“),
// das Brett zeichnet die Karteikarten-Seite selbst (schach-lernen/ui/brett-bild.js).
const SCHLUESSEL = 'karteikarten.entwurf';
const KATEGORIE = { id: 'schach', name: 'Schach', farbe: 'flieder' };
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/** Was auf der Karte steht: Frage vorn, Lösung mit Begründung hinten, dazu die Bretter. */
export function karteAus(aufgabe) {
  const perfekt = aufgabe.eingabe === 'zug' ? aufgabe.loesung[0] : aufgabe.loesung;
  const loesung = bewerte(aufgabe, perfekt);
  const begruendung = loesung.text.replace(/^Richtig!\s*/, '').replace(/^Richtig,\s*/, '');
  let frage = aufgabe.frage;
  let antwort = begruendung;
  let fenDanach = null;
  const st = ausFen(aufgabe.fen);
  if (aufgabe.typ === 'bewegen') {
    const f = Figur.von(aufgabe.figur);
    frage = `Wohin darf ${f.pronomen === 'sie' ? 'die' : 'der'} ${f.name} von ${aufgabe.start} aus ziehen?`;
    antwort = `Auf diese Felder: ${[...aufgabe.loesung].sort().join(', ')}. ${f.kurz}`;
  } else if (aufgabe.eingabe === 'felder') {
    antwort = `Lösung: ${[...aufgabe.loesung].sort().join(', ')}. ${begruendung}`;
  } else if (aufgabe.eingabe === 'wahl') {
    antwort = `${aufgabe.optionen.find(o => o.wert === aufgabe.loesung).text}. ${begruendung.replace(/^(Ja|Nein): /, '')}`;
  } else {
    const zug = pseudoZug(st, perfekt);
    if (zug) fenDanach = alsFen(ziehe(st, zug));
    antwort = `${zugText(st, perfekt)}. ${begruendung}`;
  }
  return {
    frage: `♞ ${frage}`,
    antwort,
    schach: {
      schluessel: `${aufgabe.typ}|${aufgabe.fen}`,
      fen: aufgabe.fen,
      start: aufgabe.start ?? null,
      imSchach: aufgabe.schach ?? null,
      letzterZug: aufgabe.letzterZug ?? null,
      fenDanach,
      loesungFelder: aufgabe.eingabe === 'felder' ? aufgabe.loesung : [],
      pfeile: aufgabe.eingabe === 'zug' ? [[...perfekt.split('-').slice(0, 2), 'gruen']] : loesung.pfeile
    }
  };
}

/** Legt Karten für die Fehler an. Doppelte (gleiche Stellung und Aufgabe, noch nicht gelernt) werden übersprungen. Liefert die Anzahl neuer Karten. */
export function fehlerAlsKarten(aufgaben) {
  if (!aufgaben.length) return 0;
  let daten;
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    daten = roh === null ? { kategorien: [], karten: [], beispieleEntfernt: true } : JSON.parse(roh);
  } catch (e) {
    return 0; // Beschädigte Karteikarten nicht anfassen, sonst ginge dort etwas verloren
  }
  if (!Array.isArray(daten?.kategorien) || !Array.isArray(daten?.karten)) return 0;
  if (!daten.kategorien.some(k => k.id === KATEGORIE.id)) daten.kategorien.push({ ...KATEGORIE });
  const vorhanden = new Set(daten.karten.filter(k => k.schach && k.stand !== 'verstanden').map(k => k.schach.schluessel));
  let neu = 0;
  for (const aufgabe of aufgaben) {
    const karte = karteAus(aufgabe);
    if (vorhanden.has(karte.schach.schluessel)) continue;
    vorhanden.add(karte.schach.schluessel);
    daten.karten.push({ id: uid(), kategorieId: KATEGORIE.id, stand: 'neu', bilder: [], ...karte });
    neu++;
  }
  if (!neu) return 0;
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(daten));
    return neu;
  } catch (e) {
    return 0;
  }
}
