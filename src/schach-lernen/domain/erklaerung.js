// Die Rückmeldung nach einer Antwort: ob sie stimmt, ein Satz, warum, und was das Brett dazu zeigt.
// Ergebnis: { richtig, text, pfeile: [[von, nach, 'rot'|'gruen']], fehlende: [], falsche: [], zug?: [von, nach] }
import { Figur } from './figur.js';
import { angreifer, ausFen, gegner, imSchach, koenigsfeld, legaleZuege, pseudoZuege, schachgeber, status, ziehe } from './regeln.js';
import { rettungsart, zugSchluessel } from './aufgaben.js';

const name = figur => Figur.von(figur).name;
const steinName = (brett, feld) => name(brett.get(feld).figur);
/** „Turm von a1 nach a8“, für Rückmeldungen und Karteikarten. */
export const zugText = (st, schluessel) => {
  const [von, nach, umw] = schluessel.split('-');
  return `${steinName(st.brett, von)} von ${von} nach ${nach}${umw ? ` (wird ${name(umw)})` : ''}`;
};
const vergleiche = (loesung, antwort) => ({
  fehlende: loesung.filter(f => !antwort.includes(f)),
  falsche: antwort.filter(f => !loesung.includes(f))
});
const zaehlText = (fehlende, falsche) => `${fehlende.length ? `Übersehen (gelb): ${fehlende.length}. ` : ''}${falsche.length ? `Zu viel (rot): ${falsche.length}.` : ''}`;

/** Prüft die Antwort und erklärt. antwort: Felder (Liste), ein Zug („von-nach[-umwandlung]“) oder ein gewählter Wert. */
export function bewerte(aufgabe, antwort) {
  const st = ausFen(aufgabe.fen);
  const brett = st.brett;
  const kw = koenigsfeld(brett, 'weiss');

  if (aufgabe.eingabe === 'felder') {
    const { fehlende, falsche } = vergleiche(aufgabe.loesung, antwort);
    const richtig = !fehlende.length && !falsche.length;
    const basis = { richtig, fehlende, falsche, pfeile: [] };
    switch (aufgabe.typ) {
      case 'schachgeber':
        return { ...basis, pfeile: aufgabe.loesung.map(f => [f, kw, 'rot']),
          text: richtig ? `Richtig! ${aufgabe.loesung.map(f => `${steinName(brett, f)} auf ${f}`).join(' und ')} greift deinen König an.`
            : `Schach gibt ${aufgabe.loesung.map(f => `${steinName(brett, f)} auf ${f}`).join(' und ')} (Pfeil).` };
      case 'flucht': {
        // Warum ist ein Feld verboten? Wer es angreift, wenn der König dort stünde
        const ohne = new Map(brett); ohne.delete(kw);
        const pfeile = falsche.flatMap(f => angreifer(ohne, f, 'schwarz').slice(0, 1).map(a => [a, f, 'rot']));
        return { ...basis, pfeile,
          text: richtig ? 'Richtig! Dein König meidet alle Felder, die der Gegner angreift.'
            : `${zaehlText(fehlende, falsche)} ${falsche.length ? 'Die Pfeile zeigen, wer die roten Felder angreift.' : ''}`.trim() };
      }
      case 'fesselung': {
        const vorher = new Set(angreifer(brett, kw, 'schwarz'));
        const pfeile = aufgabe.loesung.flatMap(f => { const ohne = new Map(brett); ohne.delete(f); return angreifer(ohne, kw, 'schwarz').filter(a => !vorher.has(a)).map(a => [a, kw, 'rot']); });
        return { ...basis, pfeile,
          text: richtig ? 'Richtig! Zöge diese Figur weg, stünde dein König im Schach (Pfeil).'
            : `Gefesselt ist ${aufgabe.loesung.map(f => `${steinName(brett, f)} auf ${f}`).join(' und ')}: Sie schirmt deinen König gegen den Pfeil ab.` };
      }
      case 'haengt':
      case 'gratis': {
        const farbe = aufgabe.typ === 'haengt' ? 'weiss' : 'schwarz';
        const pfeile = aufgabe.loesung.flatMap(f => angreifer(brett, f, gegner(farbe)).slice(0, 1).map(a => [a, f, 'rot']));
        const was = aufgabe.loesung.map(f => `${steinName(brett, f)} auf ${f}`).join(' und ');
        return { ...basis, pfeile,
          text: richtig ? `Richtig! ${was}: angegriffen und von niemandem gedeckt.`
            : `${zaehlText(fehlende, falsche)} Es hängt: ${was}. Angegriffen (Pfeil) und von keiner eigenen Figur gedeckt.` };
      }
      default: // bewegen
        return { ...basis, text: richtig ? 'Richtig! Alle Felder gefunden.' : `${zaehlText(fehlende, falsche)} Der Tipp-Knopf hilft.` };
    }
  }

  if (aufgabe.eingabe === 'wahl') {
    const richtig = antwort === aufgabe.loesung;
    const vorn = richtig ? 'Richtig! ' : 'Leider nicht. ';
    if (aufgabe.typ === 'rochade') {
      const ueber = aufgabe.seite === 'kurz' ? ['f1', 'g1'] : ['d1', 'c1'];
      const pfeile = aufgabe.loesung === 'schach' ? schachgeber(brett, 'weiss').map(a => [a, 'e1', 'rot'])
        : aufgabe.loesung === 'feld' ? ueber.flatMap(f => angreifer(brett, f, 'schwarz').slice(0, 1).map(a => [a, f, 'rot'])) : [];
      const grund = {
        erlaubt: 'Zwischen König und Turm ist alles frei, der König steht nicht im Schach und zieht über kein angegriffenes Feld.',
        weg: 'Zwischen König und Turm muss alles frei sein.',
        schach: 'Wer im Schach steht, darf nicht rochieren (Pfeil).',
        feld: 'Der König darf weder über ein angegriffenes Feld ziehen noch darauf landen (Pfeil).'
      }[aufgabe.loesung];
      return { richtig, pfeile, text: vorn + (aufgabe.loesung === 'erlaubt' ? 'Ja: ' : 'Nein: ') + grund };
    }
    // Spielstand: Matt, Patt, Schach oder nichts
    const ks = koenigsfeld(brett, 'schwarz');
    const pfeile = schachgeber(brett, 'schwarz').map(a => [a, ks, 'rot']);
    const rettung = legaleZuege(st)[0];
    const text = {
      matt: 'Schachmatt: Der König steht im Schach, und kein Zug rettet ihn.',
      patt: 'Patt: Kein Schach, aber Schwarz hat keinen einzigen erlaubten Zug. Das ist unentschieden.',
      schach: `Nur Schach: Der König ist angegriffen, kann sich aber retten${rettung ? `, zum Beispiel ${zugText(st, zugSchluessel(rettung))}` : ''}.`,
      normal: 'Kein Schach, und Schwarz hat erlaubte Züge. Alles ganz normal.'
    }[aufgabe.loesung];
    return { richtig, pfeile, text: vorn + text };
  }

  // Ein Zug wurde gemacht
  const richtig = aufgabe.loesung.includes(antwort);
  const [von, nach] = antwort.split('-');
  const loesungsPfeil = s => { const [a, b] = s.split('-'); return [a, b, 'gruen']; };
  const zug = legaleZuege(st).find(z => zugSchluessel(z) === antwort);
  const basis = { richtig, zug: [von, nach], pfeile: richtig ? [] : [loesungsPfeil(aufgabe.loesung[0])] };
  switch (aufgabe.typ) {
    case 'retten': {
      if (!zug) {
        // Der Zug war nach den Zugregeln möglich, ließ den König aber im Schach
        const danach = ziehe(st, pseudoZug(st, antwort));
        const k = koenigsfeld(danach.brett, 'weiss');
        return { ...basis, pfeile: [...schachgeber(danach.brett, 'weiss').map(a => [a, k, 'rot']), loesungsPfeil(aufgabe.loesung[0])],
          text: 'Danach stünde dein König immer noch im Schach (roter Pfeil). Rette ihn: wegziehen, dazwischenstellen oder den Angreifer schlagen. Ein Weg ist grün.' };
      }
      const angreiferFeld = schachgeber(brett, 'weiss')[0];
      const art = { weg: 'Du bist mit dem König ausgewichen.', schlagen: 'Du hast den Angreifer geschlagen.', dazwischen: 'Du hast eine Figur dazwischengestellt.' }[rettungsart(zug, angreiferFeld)];
      return { ...basis, text: `Richtig! ${art}` };
    }
    case 'enpassant':
      return { ...basis, text: richtig
        ? 'Richtig, das ist en passant! Zieht ein Bauer zwei Felder an deinem Bauern vorbei, darfst du ihn sofort schlagen, als wäre er nur ein Feld gegangen.'
        : `So geht es: ${zugText(st, aufgabe.loesung[0])}. Der schwarze Bauer wird dabei geschlagen. Das heißt en passant.` };
    case 'umwandlung': {
      const pattMitDame = antwort.endsWith('-dame') && zug && status(ziehe(st, zug)) === 'patt';
      return { ...basis, text: richtig
        ? `Richtig! Matt durch Umwandlung in ${name(antwort.split('-')[2])}.`
        : `${pattMitDame ? 'Mit einer Dame wäre es Patt, also nur unentschieden! ' : 'Das ist kein Matt. '}Matt setzt: ${aufgabe.loesung.map(s => zugText(st, s)).join(' oder ')} (grün).` };
    }
    case 'matt1': {
      const schach = zug && imSchach(ziehe(st, zug).brett, 'schwarz');
      return { ...basis, text: richtig
        ? 'Richtig! Schachmatt.'
        : `${schach ? 'Das ist Schach, aber der König kann sich retten.' : 'Das ist kein Schach.'} Matt setzt ${zugText(st, aufgabe.loesung[0])} (grün).` };
    }
    default:
      return { ...basis, text: richtig ? 'Richtig!' : `Besser: ${zugText(st, aufgabe.loesung[0])}.` };
  }
}

// Ein Zug nach den Zugregeln (auch einer, der den eigenen König im Schach ließe)
export function pseudoZug(st, schluessel) {
  const [von] = schluessel.split('-');
  return pseudoZuege(st, von).find(z => zugSchluessel(z) === schluessel) ?? null;
}

/** Die Felder, auf die die Figur auf `von` nach den Zugregeln ziehen kann (für die Eingabe von Zügen). */
export function moeglicheZiele(fen, von) {
  const st = ausFen(fen);
  return [...new Set(pseudoZuege(st, von).map(z => z.nach))];
}
