import { Tipp } from '../domain/tipp.js';
import { Tippsammlung } from '../domain/tippsammlung.js';

// Nur Hacks, die gut zur Forschung passen (Abstandseffekt, Abrufeffekt, Schlaf, Aufgabenwechsel). Wo die Belege dünner sind, steht „kann“.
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
  T('Alltag', 'Bluthochdruck, Hören und Sehen im Blick behalten: Sie hängen mit geistiger Fitness im Alter zusammen.')
];

export class FesteTippsammlung extends Tippsammlung {
  alle() { return TIPPS; }
}
