import { Zitat } from '../domain/zitat.js';
import { Zitatsammlung } from '../domain/zitatsammlung.js';

// Alle Zitate stehen auf Deutsch. Frei übersetzt sind die von Covey und Proctor.
// Belegt (per Websuche geprüft): Covey „Erst verstehen …“ und „Beginne mit dem Ende …“ sowie Proctors Aussage zu Paradigmen.
// Die übrigen Covey-Einträge sind die Titel der sieben Gewohnheiten. Bei Bodo Schäfer gibt es keinen belegten Wortlaut:
// sein Credo steht ohne Quellenangabe im Netz, die anderen Einträge geben seine Ratschläge sinngemäß wieder.
// Neue Zitate nur aufnehmen, wenn der Urheber sicher ist.
const COVEY = 'Stephen R. Covey';
const SIEBEN = 'Die 7 Wege zur Effektivität';
const PROCTOR = 'Bob Proctor';
const SCHAEFER = 'Bodo Schäfer';

const ZITATE = [
  new Zitat({ text: 'Beginne mit dem Ende im Sinn.', autor: COVEY, quelle: SIEBEN }),
  new Zitat({ text: 'Erst verstehen, dann verstanden werden.', autor: COVEY, quelle: SIEBEN }),
  new Zitat({ text: 'Das Wichtigste zuerst.', autor: COVEY, quelle: SIEBEN }),
  new Zitat({ text: 'Schärfe die Säge.', autor: COVEY, quelle: SIEBEN }),
  new Zitat({ text: 'Sei proaktiv.', autor: COVEY, quelle: SIEBEN }),
  new Zitat({ text: 'Denke in Win-win.', autor: COVEY, quelle: SIEBEN }),
  new Zitat({ text: 'Schaffe Synergien.', autor: COVEY, quelle: SIEBEN }),
  new Zitat({ text: 'Ein Paradigma ist eine Vielzahl von Gewohnheiten.', autor: PROCTOR, quelle: 'Paradigmen-Lehre' }),
  new Zitat({ text: 'Um dein Paradigma zu ändern, musst du deine Gewohnheiten ändern.', autor: PROCTOR, quelle: 'Paradigmen-Lehre' }),
  new Zitat({ text: 'Nur wer groß träumt, kann Großes erreichen.', autor: SCHAEFER, sinngemaess: true }),
  new Zitat({ text: 'Übernimm Verantwortung, statt die Schuld bei anderen zu suchen.', autor: SCHAEFER, sinngemaess: true }),
  new Zitat({ text: 'Handle zügig, statt endlos zu planen.', autor: SCHAEFER, sinngemaess: true }),
  new Zitat({ text: 'Investiere stark in dich selbst.', autor: SCHAEFER, sinngemaess: true })
];

export class FesteZitatsammlung extends Zitatsammlung {
  alle() { return ZITATE; }
}
