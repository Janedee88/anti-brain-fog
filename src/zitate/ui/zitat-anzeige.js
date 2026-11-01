import { ZitateService } from '../application/zitate-service.js';
import { FesteZitatsammlung } from '../infrastructure/feste-zitatsammlung.js';
import { tipps } from '../../tipps/ui/tipps.js';

// Zitate am Rand: Sie wechseln langsam von selbst und erscheinen jedes Mal an einer anderen Stelle.
// `zwischendurch()` hebt eines kurz hervor.
// Die Datei richtet sich beim Laden selbst ein, deshalb genügt ein import auf jeder Seite.

const dienst = new ZitateService({ sammlung: new FesteZitatsammlung() });
const wenigBewegung = matchMedia('(prefers-reduced-motion: reduce)');
const WECHSEL_MS = 60000;
const HERVORGEHOBEN_MS = 11000;
const AUSBLENDEN_MS = 1200;

// Auf schmalen Bildschirmen nur unten, sonst stören sie den Inhalt. Auf breiten gibt es zusätzlich die seitlichen Ränder.
const breit = matchMedia('(min-width: 1400px)');
const ORTE_SCHMAL = ['unten-mitte', 'unten-links', 'unten-rechts'];
const ORTE_BREIT = [...ORTE_SCHMAL, 'links-mitte', 'rechts-mitte'];
let letzterOrt = null;
let gezeigt = 0;

// Jeder dritte Eintrag am Rand ist ein kleiner Hack, die anderen sind Zitate. Das Hervorheben bleibt den Zitaten vorbehalten.
const naechsterEintrag = () => (++gezeigt % 3 === 0 ? tipps.naechstes() : dienst.naechstes());

function waehleOrt() {
  const moegliche = (breit.matches ? ORTE_BREIT : ORTE_SCHMAL).filter(o => o !== letzterOrt);
  letzterOrt = moegliche[Math.floor(Math.random() * moegliche.length)];
  return letzterOrt;
}

const esc = s => String(s).replace(/[&<>"']/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));

if (!document.querySelector('link[data-zitate]')) {
  const stil = document.createElement('link');
  stil.rel = 'stylesheet';
  stil.href = new URL('./stil.css', import.meta.url).href;
  stil.dataset.zitate = '';
  document.head.append(stil);
}

const rand = document.createElement('aside');
rand.className = 'zitat-rand';
rand.setAttribute('aria-hidden', 'true'); // reine Inspiration, soll Screenreader nicht stören
document.body.append(rand);

let wechselTimer;
let ruheTimer;

function zeige(zitat, hervorgehoben = false) {
  rand.classList.remove('sichtbar');
  setTimeout(() => {
    const autor = zitat.sinngemaess ? `${zitat.autor} · sinngemäß` : zitat.autor;
    rand.innerHTML = `<span class="z-text">${esc(zitat.text)}</span><span class="z-autor">${esc(autor)}</span>`;
    rand.classList.toggle('tipp', zitat.art === 'tipp');
    rand.dataset.ort = waehleOrt(); // der Ort wechselt, solange das Zitat unsichtbar ist
    rand.classList.toggle('hervorgehoben', hervorgehoben);
    rand.classList.add('sichtbar');
  }, wenigBewegung.matches ? 0 : AUSBLENDEN_MS);
}

function startWechsel(nachMs = WECHSEL_MS) {
  clearTimeout(wechselTimer);
  wechselTimer = setTimeout(() => {
    if (!document.hidden) zeige(naechsterEintrag());
    startWechsel();
  }, nachMs);
}

/** Zeigt ein neues Zitat etwas größer und kräftiger, danach wird es wieder leise. */
export function zwischendurch() {
  clearTimeout(ruheTimer);
  zeige(dienst.naechstes(), true);
  ruheTimer = setTimeout(() => rand.classList.remove('hervorgehoben'), HERVORGEHOBEN_MS);
  startWechsel(HERVORGEHOBEN_MS + WECHSEL_MS / 2);
}

setTimeout(() => zeige(dienst.naechstes()), 1500);
startWechsel();
