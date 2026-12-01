import { Tipp } from '../domain/tipp.js';
import { Tippsammlung } from '../domain/tippsammlung.js';

// Nur Hacks, die gut zur Forschung passen (Abstandseffekt, Abrufeffekt, Mischen, Schlaf, Aufgabenwechsel, Bewegung, Hören).
// Wo die Belege dünner sind, steht „kann“. Die Studie zum Gehen: Erickson und Kollegen, 2011.
const T = (bereich, text) => new Tipp({ bereich, text });

const TIPPS = [
  T('Lernen', 'Abrufen schlägt Wiederlesen: Teste dich selbst, statt nur nochmal zu lesen.'),
  T('Lernen', 'Verteile das Lernen: Mehrere kurze Einheiten schlagen eine lange.'),
  T('Lernen', 'Der erste Wiederholungsabstand darf kurz sein. Vergessen ist am Anfang ganz normal.'),
  T('Lernen', 'Erkläre es dir laut in eigenen Worten. So merkst du, was noch fehlt.'),
  T('Lernen', 'Bilder bleiben besser hängen als Listen: Mach aus einem Begriff eine kleine Szene.'),
  T('Lernen', 'Übe knapp über deinem Können. Was du schon beherrschst, ist nur Aufwärmen.'),
  T('Schlaf', 'Lerne am Abend und schlafe dann: Schlaf festigt Gelerntes.'),
  T('Schlaf', 'Tageslicht am Morgen kann den Schlaf-Wach-Rhythmus stützen.'),
  T('Schlaf', 'Koffein wirkt viele Stunden. Am Nachmittag besser sparsam, wenn du nachts schlafen willst.'),
  T('Fokus', 'Eine Sache nach der anderen: Ständiges Wechseln kostet Zeit und Aufmerksamkeit.'),
  T('Fokus', 'Schreib offene Gedanken auf. Ein voller Zettel entlastet den Kopf.'),
  T('Fokus', 'Das Schwerste für viele zuerst, wenn der Kopf noch frisch ist.'),
  T('Fokus', 'Lange ausatmen kann beruhigen: vier Sekunden ein, sechs Sekunden aus.'),
  T('Körper', 'Ein Spaziergang vor dem Lernen kann Stimmung und Aufmerksamkeit heben.'),
  T('Körper', 'Schon leichter Flüssigkeitsmangel kann Konzentration und Laune dämpfen.'),
  T('Körper', 'Blick alle 20 Minuten für 20 Sekunden in die Ferne kann die Augen entlasten.'),
  T('Alltag', 'Gespräche fordern Gedächtnis und Aufmerksamkeit. Soziale Kontakte zählen.'),
  T('Alltag', 'Bluthochdruck, Hören und Sehen im Blick behalten: Sie hängen mit geistiger Fitness im Alter zusammen.'),
  T('Lernen', 'Mische die Themen beim Üben. Das fühlt sich schwerer an, bleibt aber besser hängen als alles am Stück.'),
  T('Lernen', 'Frag dich „Warum ist das so?“. Wer Gründe sucht, behält Fakten besser.'),
  T('Lernen', 'Schreib nach dem Lesen aus dem Kopf auf, was du noch weißt. Erst danach nachschauen.'),
  T('Lernen', 'Ein Fehler, bei dem du dir sicher warst, ist eine Chance: Die richtige Antwort bleibt danach oft besonders gut hängen.'),
  T('Gedächtnis', 'Namen merken: Sag den Namen im Gespräch gleich einmal laut. Das kann helfen, ihn zu behalten.'),
  T('Gedächtnis', 'Wo liegt der Schlüssel? Sag beim Ablegen leise „Schlüssel auf die Kommode“. Bewusst hinsehen hilft beim Wiederfinden.'),
  T('Gedächtnis', 'Gedächtnispalast: Leg Dinge in Gedanken an Orte in deiner Wohnung. Die Methode ist uralt und gut untersucht.'),
  T('Gedächtnis', 'Einkaufsliste im Kopf: Mach aus den Dingen eine verrückte kleine Geschichte.'),
  T('Schlaf', 'Ein Nickerchen von 10 bis 20 Minuten kann am Nachmittag wacher machen, ohne dass du benommen aufwachst.'),
  T('Schlaf', 'Feste Aufstehzeiten, auch am Wochenende, können den Schlaf ruhiger und verlässlicher machen.'),
  T('Schlaf', 'Eine halbe Stunde ohne Handy vor dem Schlafen kann das Einschlafen erleichtern.'),
  T('Fokus', 'Benachrichtigungen aus: Nach jeder Unterbrechung brauchst du eine Weile, bis du wieder ganz drin bist.'),
  T('Fokus', 'Leg das Handy außer Sichtweite. Schon ein sichtbares Handy kann Aufmerksamkeit binden.'),
  T('Fokus', 'Stell einen Timer auf 25 Minuten und mach nur eine Sache. Danach fünf Minuten Pause.'),
  T('Fokus', 'Festgefahren? Kurz weggehen hilft oft. Manche Lösung kommt erst in der Pause.'),
  T('Körper', 'Schon zehn Minuten zügiges Gehen können Stimmung und Wachheit für eine Weile heben.'),
  T('Körper', 'Ausdauer tut dem Gedächtnis gut: In einer Studie wuchs bei Älteren nach einem Jahr Gehen der Hippocampus um etwa zwei Prozent.'),
  T('Körper', 'Gut hören schützt das Gehirn: Schwerhörigkeit gilt als beeinflussbarer Risikofaktor für Demenz. Ein Hörtest lohnt sich.'),
  T('Alltag', 'Lerne etwas wirklich Neues, eine Sprache, ein Instrument, ein Spiel. Neues fordert das Gehirn mehr als Gewohntes.'),
  T('Alltag', 'Rechne im Supermarkt mit: Was kostet der Einkauf ungefähr? Eine kleine Übung für jeden Tag.'),
  T('Alltag', 'Nimm mal einen anderen Weg nach Hause. Neue Wege fordern die Orientierung.'),
  T('Tippen', 'Beim Tippen nicht auf die Tasten schauen. Die kleinen Erhebungen auf F und J zeigen deinen Zeigefingern den Weg.'),
  T('Schach', 'Vor jedem Zug drei Fragen: Was will mein Gegner? Was hängt bei mir? Kann ich Schach geben?'),
  T('Schach', 'Nach jeder Partie einen Fehler suchen und verstehen. Das bringt mehr als die nächste Partie gleich hinterher.')
];

export class FesteTippsammlung extends Tippsammlung {
  alle() { return TIPPS; }
}
