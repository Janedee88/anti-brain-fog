import { zwischendurch } from '../../zitate/ui/zitat-anzeige.js';
import { tipps } from '../../tipps/ui/tipps.js';
import { Bestwerte } from '../../shared/training/bestwerte.js';
import { LocalStorageErgebnisRepository } from '../../shared/training/local-storage-ergebnis-repository.js';
import { Stufe } from '../../shared/training/stufe.js';
import { feiereRekord } from '../../shared/training/rekord-feier.js';
import { bindeInfo, esc, infoHtml, symbolHtml } from '../../shared/training/ansichten.js';
import { erzeugeKopfrechnen } from '../../kopfrechnen/ui/kopfrechnen-spiel.js';
import { erzeugeFarbwoerter } from '../../farbwoerter/ui/farbwoerter-spiel.js';
import { erzeugeZahlenMerken } from '../../zahlen-merken/ui/zahlen-merken-spiel.js';
import { erzeugeBlitzErkennen } from '../../blitz-erkennen/ui/blitz-spiel.js';
import { erzeugeKassensturz } from '../../kassensturz/ui/kassensturz-spiel.js';
import { erzeugeSchach } from '../../schach-lernen/ui/schach-spiel.js';
import { erzeugeBlitzBrett } from '../../blitz-brett/ui/blitz-brett-spiel.js';
import { erzeugeFeldfarben } from '../../feldfarben/ui/feldfarben-spiel.js';
import { erzeugeZehnFinger } from '../../zehn-finger/ui/zehn-finger-spiel.js';
import { erzeugeTagesraetsel } from '../../schach-lernen/ui/tagesraetsel-ansicht.js';
import { erzeugeVerlauf } from '../../verlauf/ui/verlauf-ansicht.js';
import { berechneKlarheit } from '../../verlauf/domain/klarheit.js';
import { zeichneLandschaft } from './landschaft.js';
import { bindeSicherung, sicherungHtml } from '../../sicherung/ui/sicherung.js';
import { zeigeGehirn } from '../../gehirn/ui/gehirn-ansicht.js';

// Das Menü von Anti Brain Fog. Startseite: vier Stufen als Liste. Eine Stufe zeigt alle Spiele
// dieser Stufe. Spiele mit eigenem Menü (Schach lernen) stehen darunter. Die Spiele selbst liegen in eigenen Domänen.
// Jedes Spiel liefert: schluessel, name, zeichen, beschreibung, info, stufen() und zeige(ansicht, stufe, nav).
// Spiele mit eigenem Menü können mit menueZusatz() etwas unter ihre Stufen setzen (Schach: Beispiele der Figuren).
const ergebnisse = new LocalStorageErgebnisRepository();
const bestwerte = new Bestwerte(ergebnisse);
const spiele = [erzeugeKopfrechnen, erzeugeFarbwoerter, erzeugeZahlenMerken, erzeugeBlitzErkennen, erzeugeKassensturz, erzeugeBlitzBrett, erzeugeFeldfarben, erzeugeSchach, erzeugeZehnFinger].map(erzeuge => erzeuge({ bestwerte }));
const etappenSpiele = spiele.filter(s => !s.eigenesMenue);
const eigeneSpiele = spiele.filter(s => s.eigenesMenue);
const verlauf = erzeugeVerlauf({ ergebnisse, spiele });
const tagesraetsel = erzeugeTagesraetsel({ ergebnisse });

const ansicht = document.querySelector('#ansicht');
const zustand = { spiel: null, stufe: null, lauf: null, runden: 0, sicht: 0 };

// Nebelige Silhouetten im Hintergrund: Mit jeder Runde heute wird die Sicht klarer
const landschaft = zeichneLandschaft();
function aktualisiereSicht() {
  zustand.sicht = berechneKlarheit(ergebnisse.alle());
  landschaft.setzeKlarheit(zustand.sicht);
}
const sichtZeile = () => `<p class="sicht"><span class="sicht-balken"><i style="width:${Math.round(zustand.sicht * 100)}%"></i></span>Sicht heute ${Math.round(zustand.sicht * 100)} % · jede Runde lichtet den Nebel</p>`;

function haltAn() {
  zustand.lauf?.stoppe?.();
  zustand.lauf = null;
}

// Eine leise Zeile mit einem kleinen Hack. Antippen zeigt den nächsten.
const hackZeile = () => `<p class="hack-zeile"><span>Kleiner Hack</span><button class="hack" data-aktion="hack" title="Nächster Hack">${esc(tipps.naechstes().text)}</button></p>`;

const spielKarte = (s, aktion, beschreibung, best) => `
  <button class="grad" data-aktion="${aktion}" data-spiel="${s.schluessel}">
    <span class="grad-zeichen" aria-hidden="true">${esc(s.zeichen)}</span>
    <span class="grad-text"><b>${esc(s.name)}</b><small>${esc(beschreibung)}</small></span>
    <span class="grad-best">${best}</span>
  </button>`;

/* ---------- 1. Startseite: Etappen wählen ---------- */
function zeigeFront() {
  haltAn();
  zustand.spiel = null;
  zustand.stufe = null;
  ansicht.innerHTML = `
    ${sichtZeile()}
    <div class="grad-liste">${tagesraetsel.kachelHtml()}</div>
    <h3 class="abschnitt">Etappen</h3>
    <p class="einleitung">Wähle eine Stufe. Jede bringt ${etappenSpiele.length} Spiele für einen klaren Kopf.</p>
    <div class="grad-liste">${Stufe.ALLE.map(s => `
      <button class="grad etappe" data-aktion="etappe" data-stufe="${s.schluessel}">
        <span class="grad-sterne" aria-label="${s.sterne.length} von 4 Sternen">${s.sterne}</span>
        <span class="grad-text"><b>${esc(s.name)}</b><small>${esc(s.untertitel)}</small></span>
        <span class="grad-best">${etappenSpiele.length} Spiele</span>
      </button>`).join('')}</div>
    <h3 class="abschnitt">Zum Lernen</h3>
    <div class="grad-liste">${eigeneSpiele.map(s => spielKarte(s, 'menue', s.beschreibung, '4 Stufen')).join('')}</div>
    <h3 class="abschnitt">Rückblick</h3>
    <div class="grad-liste">
      <button class="grad" data-aktion="verlauf">
        <span class="grad-zeichen" aria-hidden="true">${symbolHtml('📊')}</span>
        <span class="grad-text"><b>Verlauf</b><small>Alle Runden mit Tag, Uhrzeit, Veränderung und Notiz</small></span>
        <span class="grad-best">Diagramm</span>
      </button>
    </div>
    <h3 class="abschnitt">Wissen</h3>
    <div class="grad-liste">
      <button class="grad" data-aktion="gehirn">
        <span class="grad-zeichen" aria-hidden="true">${symbolHtml('🧠')}</span>
        <span class="grad-text"><b>Was im Gehirn passiert</b><small>Was jedes Training anspricht und was dem Gehirn nachweislich guttut</small></span>
        <span class="grad-best">Lesen</span>
      </button>
    </div>
    ${hackZeile()}
    ${sicherungHtml()}`;
}

/* ---------- 2. Etappe: alle Spiele dieser Stufe ---------- */
function zeigeEtappe(schluessel) {
  haltAn();
  zustand.spiel = null;
  zustand.stufe = schluessel;
  const stufe = Stufe.von(schluessel);
  // Aus jedem Spiel zwei kurze Info-Karten, damit es vor dem Start etwas zu entdecken gibt
  const karten = etappenSpiele.flatMap(s => (s.info?.karten ?? [])
    .filter(k => ['trainiert', 'wissen'].includes(k.rolle))
    .map(k => ({ ...k, kopf: `${s.name} · ${k.kopf}` })));
  ansicht.innerHTML = `
    <div class="runde-kopf"><button class="link" data-aktion="front">‹ Stufen</button><span class="spiel-titel">${stufe.sterne} ${esc(stufe.name)}</span></div>
    <p class="einleitung">${esc(stufe.untertitel)}. Wähle ein Spiel:</p>
    <div class="grad-liste">${etappenSpiele.map(s => {
      const st = s.stufen().find(x => x.schluessel === schluessel);
      return spielKarte(s, 'spielstart', st.beschreibung, st.bestwertText ? symbolHtml('👑') + ' Rekord<br><b>' + esc(st.bestwertText) + '</b>' : 'Neu');
    }).join('')}</div>
    ${infoHtml({ karten })}
    ${hackZeile()}`;
}

/* ---------- Eigenes Menü eines Spiels (Schach lernen): Stufe wählen ---------- */
function zeigeMenue(spiel) {
  haltAn();
  zustand.spiel = spiel;
  zustand.stufe = null;
  ansicht.innerHTML = `
    <div class="runde-kopf"><button class="link" data-aktion="front">‹ Stufen</button><span class="spiel-titel">${esc(spiel.zeichen)} ${esc(spiel.name)}</span></div>
    <p class="einleitung">Wähle eine Stufe:</p>
    <div class="grad-liste">${spiel.stufen().map(s => `
      <button class="grad" data-aktion="stufe" data-stufe="${s.schluessel}">
        <span class="grad-sterne" aria-hidden="true">${s.sterne}</span>
        <span class="grad-text"><b>${esc(s.name)}</b><small>${esc(s.beschreibung)}</small></span>
        <span class="grad-best">${s.bestwertText ? symbolHtml('👑') + ' Rekord<br><b>' + esc(s.bestwertText) + '</b>' : 'Neu'}</span>
      </button>`).join('')}</div>
    ${spiel.menueZusatz?.() ?? ''}
    ${infoHtml(spiel.info)}`;
}

/* ---------- 3. Runde ---------- */
// Nach jeder dritten Runde leuchtet ein Zitat am Rand auf
const nav = { beendet() { aktualisiereSicht(); zeigeRekord(); if (++zustand.runden % 3 === 0) setTimeout(zwischendurch, 900); } };

/* ---------- Rekord: Krone, Name des Halters, bei einem neuen Rekord Feier und Namensfeld ---------- */
const nameZeile = name => (name ? `von ${esc(name)}` : '');

function zeigeRekord() {
  const runde = ergebnisse.alle().at(-1);
  const zeile = ansicht.querySelector('.rekord-zeile');
  if (!runde || !zeile) return;
  const halter = bestwerte.rekordhalter(runde.spiel, runde.stufe, runde.kleinerIstBesser);
  zeile.querySelector('.rekord-name').innerHTML = nameZeile(halter?.name);
  const neu = ansicht.querySelector('#rekord-neu');
  if (!neu || !runde.rekord) return;
  neu.innerHTML = `
    <span class="rekord-titel">${symbolHtml('👑')} Neuer Rekord!</span>
    <span class="rekord-form">
      <label for="rekord-name">Wer hat ihn geknackt?</label>
      <input id="rekord-name" class="rekord-name-feld" maxlength="30" value="${esc(bestwerte.letzterName())}" placeholder="Dein Name" autocomplete="off" data-zeitpunkt="${runde.zeitpunkt}">
      <button class="btn" data-aktion="rekord-name">Eintragen</button>
    </span>`;
  feiereRekord();
  if (matchMedia('(pointer: fine)').matches) neu.querySelector('input').focus({ preventScroll: true });
}

function trageNameEin() {
  const feld = ansicht.querySelector('.rekord-name-feld');
  if (!feld) return;
  const name = bestwerte.namenSetzen(Number(feld.dataset.zeitpunkt), feld.value);
  if (!name) return feld.focus();
  ansicht.querySelector('#rekord-neu').innerHTML = `<span class="rekord-titel">${symbolHtml('👑')} ${esc(name)}</span>`;
  const zeile = ansicht.querySelector('.rekord-name');
  if (zeile) zeile.innerHTML = nameZeile(name);
}

function starte(spiel, stufe) {
  haltAn();
  zustand.spiel = spiel;
  zustand.stufe = stufe;
  zustand.lauf = spiel.zeige(ansicht, stufe, nav);
}

const zurueck = () => (zustand.spiel?.eigenesMenue ? zeigeMenue(zustand.spiel) : zeigeEtappe(zustand.stufe));

/* ---------- Bedienung: Navigation hier, alles andere gehört dem laufenden Spiel ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-aktion]');
  if (!el) return;
  const spielMit = schluessel => spiele.find(s => s.schluessel === schluessel);
  switch (el.dataset.aktion) {
    case 'hack': el.textContent = tipps.naechstes().text; break;
    case 'front': zeigeFront(); break;
    case 'etappe': zeigeEtappe(el.dataset.stufe); break;
    case 'spielstart': starte(spielMit(el.dataset.spiel), zustand.stufe); break;
    case 'menue': zeigeMenue(spielMit(el.dataset.spiel)); break;
    case 'stufe': starte(zustand.spiel, el.dataset.stufe); break;
    case 'nochmal': starte(zustand.spiel, zustand.stufe); break;
    case 'abbrechen': zurueck(); break;
    case 'rekord-name': trageNameEin(); break;
    // „Andere Stufe“ und „Anderes Spiel“ aus dem Ergebnis
    case 'stufen': zustand.spiel?.eigenesMenue ? zeigeMenue(zustand.spiel) : zeigeFront(); break;
    case 'spiele': zustand.spiel && !zustand.spiel.eigenesMenue && zustand.stufe ? zeigeEtappe(zustand.stufe) : zeigeFront(); break;
    case 'verlauf': haltAn(); zustand.spiel = null; zustand.lauf = verlauf.zeige(ansicht); break;
    case 'gehirn': haltAn(); zustand.spiel = null; zustand.lauf = zeigeGehirn(ansicht, spiele); window.scrollTo(0, 0); break;
    case 'tagesraetsel': haltAn(); zustand.spiel = null; zustand.lauf = tagesraetsel.zeige(ansicht, { fertig: () => { aktualisiereSicht(); zeigeFront(); } }); break;
    default: zustand.lauf?.klick?.(el);
  }
});

// Pfeiltasten: durch Listen, Antwortknöpfe und das Zahlenfeld gehen, Enter oder Leertaste wählt.
// Links und rechts gehören den Info-Karten, solange welche zu sehen sind. Gruppen mit Spalten springen mit hoch und runter eine Zeile.
const GRUPPEN = '.grad-liste, .figuren-raster, .regel-liste, .wahl-knoepfe, .zettel-raster, .farb-optionen, .symbol-optionen, .tastenfeld, .v-chips, .row-knoepfe';

function pfeilFokus(e) {
  if (!e.key.startsWith('Arrow') || e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const waagerecht = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
  if (waagerecht && ansicht.querySelector('.info-spur')) return;
  const sichtbar = g => [...g.querySelectorAll('button:not(:disabled)')].filter(b => b.offsetParent !== null);
  const gruppe = (ansicht.contains(e.target) && e.target.closest(GRUPPEN))
    || [...ansicht.querySelectorAll(GRUPPEN)].find(g => sichtbar(g).length);
  if (!gruppe) return;
  const knoepfe = sichtbar(gruppe);
  const spalten = getComputedStyle(gruppe).display === 'grid' ? getComputedStyle(gruppe).gridTemplateColumns.split(' ').length : 1;
  const richtung = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowDown' ? spalten : -spalten;
  const jetzt = knoepfe.indexOf(document.activeElement);
  const ziel = jetzt < 0 ? 0 : Math.max(0, Math.min(knoepfe.length - 1, jetzt + richtung));
  e.preventDefault();
  knoepfe[ziel].focus();
}

document.addEventListener('keydown', e => {
  if (e.target.classList?.contains('rekord-name-feld')) { if (e.key === 'Enter') trageNameEin(); return; }
  if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; // Eingabefelder gehören nicht dem Spiel
  if (zustand.lauf?.taste?.(e) === true) return; // das Spiel hat die Taste selbst benutzt
  pfeilFokus(e);
});

bindeInfo();
bindeSicherung();
aktualisiereSicht();
zeigeFront();
