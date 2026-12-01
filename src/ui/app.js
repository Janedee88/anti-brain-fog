import { erzeugeFeuerwerk } from './feuerwerk.js';
import { zwischendurch } from '../zitate/ui/zitat-anzeige.js';
import { antwortFlaeche, bildLeisteHtml } from '../karten-bilder/ui/bild-anzeige.js';
import { bindeBildEditor } from '../karten-bilder/ui/bild-editor.js';
import { brettSvg } from '../schach-lernen/ui/brett-bild.js';
import { bindeSicherung, sicherungHtml } from '../sicherung/ui/sicherung.js';

/* ---------- Pastellfarben der Kategorien ---------- */
const FARBEN = {
  mint:     { name: 'Mint',      papier: '#e3f5ec', streifen: '#9bd9b9', chip: '#d3f0e1' },
  pfirsich: { name: 'Pfirsich',  papier: '#ffe9dc', streifen: '#f6b79b', chip: '#ffdcca' },
  flieder:  { name: 'Flieder',   papier: '#ece7fb', streifen: '#bcaef0', chip: '#e0d9f8' },
  himmel:   { name: 'Himmel',    papier: '#e0f0fb', streifen: '#96c9ee', chip: '#cfe7f8' },
  butter:   { name: 'Butter',    papier: '#fff6d3', streifen: '#f1d775', chip: '#fff0b8' },
  rose:     { name: 'Rosé',      papier: '#fbe3e7', streifen: '#f0a6b3', chip: '#f9d3d9' }
};
// Wie oft eine Karte beim Zufallsziehen vorkommt: „Wiederholen“ oft, „Hin und wieder“ seltener.
// Karten mit „Got it“ (Stand „verstanden“) liegen im Archiv und werden nicht mehr gezogen.
const GEWICHT = { neu: 3, wiederholen: 4, hin: 1.5 };

/* ---------- Speicher (kommt später in die Infrastruktur-Schicht) ---------- */
const SCHLUESSEL = 'karteikarten.entwurf';
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// Einmalig: entfernt die Beispielkarten aus der ersten Design-Version (eigene Karten bleiben)
const BEISPIEL_FRAGEN = {
  energie: ['Regelenergie', 'Redispatch', 'Merit-Order', 'Bilanzkreis', 'Netzfrequenz'],
  it: ['API', 'Cache', 'Latenz']
};
function beispieleEntfernen(d) {
  if (d.beispieleEntfernt) return;
  d.karten = d.karten.filter(k => !BEISPIEL_FRAGEN[k.kategorieId]?.includes(k.frage));
  d.kategorien = d.kategorien.filter(c => !Object.hasOwn(BEISPIEL_FRAGEN, c.id) || d.karten.some(k => k.kategorieId === c.id));
  d.beispieleEntfernt = true;
}
// Sind die gespeicherten Daten unlesbar, werden sie nie still überschrieben: erst eine Sicherungskopie,
// und wenn auch die nicht geht, bleibt das Speichern gesperrt.
let schreibschutz = false;
function laden() {
  let roh = null;
  try {
    roh = localStorage.getItem(SCHLUESSEL);
    if (roh === null) return { kategorien: [], karten: [], beispieleEntfernt: true };
    const d = JSON.parse(roh);
    if (Array.isArray(d?.kategorien) && Array.isArray(d?.karten)) { beispieleEntfernen(d); return d; }
  } catch (e) { /* unten sichern */ }
  try { localStorage.setItem(`${SCHLUESSEL}.defekt-${Date.now()}`, roh); } catch (e) { schreibschutz = true; }
  setTimeout(() => hinweis(schreibschutz ? 'Gespeicherte Karten sind beschädigt. Speichern ist gesperrt, damit nichts verloren geht.' : 'Gespeicherte Karten waren beschädigt. Eine Kopie ist aufbewahrt.'), 500);
  return { kategorien: [], karten: [], beispieleEntfernt: true };
}
/** Speichert alles. Liefert false, wenn es nicht geklappt hat; die Meldung zeigt sichern() dann selbst. */
function sichern() {
  if (schreibschutz) { hinweis('Speichern ist gesperrt, weil die gespeicherten Karten beschädigt sind.'); return false; }
  try {
    const json = JSON.stringify(daten);
    localStorage.setItem(SCHLUESSEL, json);
    // nach der Erfolgsmeldung des Aufrufers zeigen, sonst überdeckt diese die Warnung
    if (json.length > 4200000) setTimeout(() => hinweis('Der Speicher wird knapp. Nimm weniger oder kleinere Bilder.'), 1900);
    return true;
  } catch (e) {
    hinweis('Speichern nicht möglich: Der Speicher ist voll. Nimm weniger oder kleinere Bilder.');
    return false;
  }
}

/* ---------- Zustand ---------- */
const daten = laden();
// Die Kategorien-Leiste merkt sich, ob sie zugeklappt war. Auf dem Handy startet sie zugeklappt.
const LEISTE_SCHLUESSEL = 'karteikarten.leiste';
function schmal() { return matchMedia('(max-width: 899px)').matches; }
function ladeLeiste() {
  try { const v = localStorage.getItem(LEISTE_SCHLUESSEL); if (v !== null) return v === 'zu'; } catch (e) { /* Standard nehmen */ }
  return schmal();
}
function speichereLeiste() {
  try { localStorage.setItem(LEISTE_SCHLUESSEL, zustand.leisteZu ? 'zu' : 'offen'); } catch (e) { /* nicht schlimm */ }
}
const zustand = { bewertungen: 0, entwurf: { frage: '', antwort: '', kategorieId: 'alle', bilder: [] }, leisteZu: ladeLeiste(), kategorieId: 'alle', aktuell: null, umgedreht: false, neueKarte: false, gesperrt: false, verwalten: false, archiv: false, uebersicht: false, training: null, verschiebeKarte: null };
const feuerwerk = erzeugeFeuerwerk(document.getElementById('feuerwerk'));

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));
const kategorie = id => daten.kategorien.find(k => k.id === id);
// Die Kategorie mit der Kennung „alle“ heißt „Random“: Karten können dort liegen, und die Ansicht zeigt zusätzlich alle anderen
const ALLE_NAME = 'Random';
const kategorieName = id => (id === 'alle' ? ALLE_NAME : kategorie(id)?.name ?? '');
const karte = id => daten.karten.find(k => k.id === id);
const kartenIn = kid => daten.karten.filter(k => kid === 'alle' || k.kategorieId === kid);
const farbeVon = kid => (kid === 'alle' ? ALLE_FARBE : FARBEN[kategorie(kid)?.farbe]) ?? FARBEN.himmel;
const ALLE_FARBE = { chip: '#f3eee4', streifen: '#cdc3ad', papier: '#f7f2e8' };
const ARCHIV_FARBE = { chip: '#dcebe4', streifen: '#a6c4b5' };
const SPIEL_FARBE = { chip: '#fde6d3', streifen: '#f0b98a' };
const archiviert = k => k.stand === 'verstanden';
const aktiveIn = kid => kartenIn(kid).filter(k => !archiviert(k));
const pool = () => aktiveIn(zustand.kategorieId);
const mischen = liste => {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

let hinweisTimer;
function hinweis(text) {
  const h = $('#hinweis');
  h.textContent = text; h.classList.add('zeigen');
  clearTimeout(hinweisTimer); hinweisTimer = setTimeout(() => h.classList.remove('zeigen'), 1800);
}

/* ---------- Zufällig ziehen ---------- */
function ziehe() {
  zustand.gesperrt = false;
  zustand.umgedreht = false;
  const alle = pool();
  if (!alle.length) { zustand.aktuell = null; return zeichneBuehne(); }
  const kandidaten = alle.length > 1 ? alle.filter(k => k.id !== zustand.aktuell) : alle;
  let wurf = Math.random() * kandidaten.reduce((s, k) => s + GEWICHT[k.stand], 0);
  let gewaehlt = kandidaten[kandidaten.length - 1];
  for (const k of kandidaten) { wurf -= GEWICHT[k.stand]; if (wurf <= 0) { gewaehlt = k; break; } }
  zustand.aktuell = gewaehlt.id;
  zustand.neueKarte = true;
  zeichneBuehne();
}

// Freudige Überraschung bei „Got it“: jedes Mal ein anderer Effekt, bei der letzten Karte ein Finale
function freude(rechteck) {
  if (!pool().length) feuerwerk.finale(rechteck);
  else feuerwerk.ueberraschung(rechteck);
}

function bewerten(stand) {
  const k = karte(zustand.aktuell);
  if (!k || !zustand.umgedreht || zustand.gesperrt) return;
  zustand.gesperrt = true;
  k.stand = stand;
  const gesichert = sichern();
  if (++zustand.bewertungen % 15 === 0) setTimeout(zwischendurch, 1800); // nur alle 15 Karten ein Zitat hervorheben
  const t = zustand.training;
  if (t) {
    if (stand === 'wiederholen') { t.nochmal++; t.queue.splice(Math.min(3, t.queue.length), 0, k.id); }
    else if (stand === 'hin') t.hin++;
    else t.gut++;
  }
  $('#aktion').querySelectorAll('button').forEach(b => { b.disabled = true; });
  if (stand === 'verstanden') {
    freude($('#karte').getBoundingClientRect());
    if (gesichert) hinweis('Ins Archiv gelegt');
  }
  zeichneKategorien();
  zeichneVerwaltung();
  zeichneArchiv();
  setTimeout(weiter, stand === 'verstanden' ? 1000 : 450);
}

function umdrehen() {
  if (!zustand.aktuell || zustand.gesperrt) return;
  zustand.umgedreht = !zustand.umgedreht;
  const kartenEl = $('#karte');
  kartenEl.classList.toggle('aufgedeckt', zustand.umgedreht);
  kartenEl.setAttribute('aria-expanded', zustand.umgedreht);
  $('#aktion').innerHTML = aktionHtml();
  zeichneSchachFrage();
}

// Nur das Brett vorn neu zeichnen, damit die Karte nicht neu einfliegt
function zeichneSchachFrage() {
  const k = karte(zustand.aktuell);
  const alt = $('#karte [data-schach-frage]');
  if (k?.schach && alt) alt.outerHTML = schachBrett(k, 'frage');
}

function markiereSchachFeld(feld) {
  const k = karte(zustand.aktuell);
  if (!k?.schach || zustand.umgedreht) return;
  if (schachMarken.id !== k.id) Object.assign(schachMarken, { id: k.id, felder: [] });
  schachMarken.felder = schachMarken.felder.includes(feld) ? schachMarken.felder.filter(f => f !== feld) : [...schachMarken.felder, feld];
  zeichneSchachFrage();
}

/* ---------- Training ---------- */
// Training: alle Karten des Stapels einmal durchgehen. „Wiederholen“ kommt in derselben Runde gleich nochmal.
function startTraining() {
  const ids = pool().map(k => k.id);
  if (!ids.length) return hinweis('Keine Karten zum Trainieren im Stapel');
  Object.assign(zustand, { uebersicht: false, archiv: false, verwalten: false, aktuell: null });
  zustand.training = { queue: mischen(ids), gesamt: ids.length, gut: 0, hin: 0, nochmal: 0, fertig: false };
  trainingWeiter();
  zeichne();
}

function trainingWeiter() {
  const t = zustand.training;
  zustand.gesperrt = false;
  zustand.umgedreht = false;
  while (t.queue.length && !karte(t.queue[0])) t.queue.shift();
  const id = t.queue.shift();
  if (id) { zustand.aktuell = id; zustand.neueKarte = true; }
  else { zustand.aktuell = null; t.fertig = true; setTimeout(zwischendurch, 800); }
  zeichneBuehne();
}

function weiter() {
  if (zustand.training) trainingWeiter();
  else ziehe();
}

function zufallsKarte() {
  zustand.training = null;
  if (zustand.uebersicht) { zustand.uebersicht = false; zeichneUebersicht(); }
  ziehe();
}

// Zurück zum Kasten: schließt die offene Karte und beendet ein laufendes Training
function schliessen() {
  Object.assign(zustand, { aktuell: null, umgedreht: false, training: null, gesperrt: false });
  zeichne();
}

/* ---------- Zeichnen ---------- */
// Karten aus Schach-Fehlern (Anti Brain Fog) tragen eine Stellung: vorn die Aufgabe, hinten die Lösung auf dem Brett
// Vorn darf man Felder antippen (die Karte dreht sich dabei nicht um). Beim Aufdecken werden die Markierungen bewertet:
// grün richtig, rot daneben, gelb übersehen. Lösungsfelder sind die Felder der Aufgabe oder Start und Ziel des richtigen Zuges.
const schachMarken = { id: null, felder: [] };
const markenVon = k => (schachMarken.id === k.id ? schachMarken.felder : []);
const loesungsFelder = s => (s.loesungFelder?.length ? s.loesungFelder : s.pfeile?.find(p => p[2] === 'gruen')?.slice(0, 2) ?? null);

function schachBrett(k, seite) {
  const s = k.schach;
  if (!s) return '';
  if (seite === 'frage') {
    const markiert = {};
    const dazu = (feld, m) => { markiert[feld] = [...(markiert[feld] ?? []), m]; };
    if (s.start) dazu(s.start, 'start');
    if (s.imSchach) dazu(s.imSchach, 'schach');
    const marken = markenVon(k);
    const loesung = zustand.umgedreht && marken.length ? loesungsFelder(s) : null;
    marken.forEach(f => dazu(f, loesung ? (loesung.includes(f) ? 'richtig' : 'daneben') : 'gewaehlt'));
    loesung?.filter(f => !marken.includes(f)).forEach(f => dazu(f, 'fehlt'));
    const hinweis = zustand.umgedreht
      ? (loesung ? 'Grün: richtig · Rot: daneben · Gelb: übersehen' : '')
      : 'Tippe Felder an, um deine Antwort zu markieren. Dann tippe auf die Karte.';
    return `<div class="karte-brett" data-schach-frage>${brettSvg(s.fen, { markiert, pfeile: s.letzterZug ? [[...s.letzterZug, 'blau']] : [], antippbar: !zustand.umgedreht })}${hinweis ? `<p class="karte-brett-hinweis">${hinweis}</p>` : ''}</div>`;
  }
  const markiert = Object.fromEntries((s.loesungFelder ?? []).map(f => [f, 'ziel']));
  return `<div class="karte-brett">${brettSvg(s.fenDanach ?? s.fen, { markiert, pfeile: s.pfeile ?? [] })}</div>`;
}

function zeichne() {
  zeichneLeiste();
  zeichneKategorien();
  zeichneBuehne();
  zeichneVerwaltung();
  zeichneArchiv();
  zeichneUebersicht();
}

function zeichneLeiste() {
  $('#leiste').classList.toggle('zu', zustand.leisteZu);
  $('.leiste-knopf').setAttribute('aria-expanded', String(!zustand.leisteZu));
}

function zeichneKategorien() {
  const eintraege = [
    { id: 'alle', name: ALLE_NAME, zeichen: 'R', anzahl: aktiveIn('alle').length, f: ALLE_FARBE, aktiv: !zustand.archiv && zustand.kategorieId === 'alle' },
    ...daten.kategorien.map(k => ({ id: k.id, name: k.name, zeichen: k.name.trim().charAt(0).toUpperCase() || '·', anzahl: aktiveIn(k.id).length, f: FARBEN[k.farbe] ?? FARBEN.himmel, aktiv: !zustand.archiv && zustand.kategorieId === k.id })),
    { id: 'neu', name: 'Kategorie', zeichen: '＋', f: ALLE_FARBE, neu: true },
    { id: 'archiv', name: 'Archiv', zeichen: '🗄️', anzahl: daten.karten.filter(archiviert).length, f: ARCHIV_FARBE, aktiv: zustand.archiv },
    { id: 'spiel', name: 'Anti Brain Fog', zeichen: '🧠', f: SPIEL_FARBE, link: 'anti-brain-fog.html' }
  ];
  $('#kategorien').innerHTML = eintraege.map(e => {
    const inhalt = `<span class="kat-punkt" aria-hidden="true">${esc(e.zeichen)}</span><span class="kat-name">${esc(e.name)}</span>${e.anzahl === undefined ? '' : `<span class="kat-zahl">${e.anzahl}</span>`}`;
    const stil = `--chip:${e.f.chip};--streifen:${e.f.streifen}`;
    if (e.link) return `<a class="kat spiel" href="${e.link}" style="${stil}" title="${esc(e.name)}">${inhalt}</a>`;
    return `<button class="kat ${e.aktiv ? 'aktiv' : ''} ${e.neu ? 'neu' : ''}" style="${stil}" title="${esc(e.name)}"
      data-aktion="${e.neu ? 'neue-kategorie' : e.id === 'archiv' ? 'archiv' : 'kategorie'}" data-id="${e.id}" ${e.aktiv ? 'aria-current="true"' : ''}>${inhalt}</button>`;
  }).join('');
}

function aktionHtml() {
  if (!zustand.umgedreht) return '';
  return `<div class="aktion" id="aktion-knoepfe">
    <button class="b-wieder" data-aktion="bewerten" data-stand="wiederholen">Wiederholen<small>bald wieder</small></button>
    <button class="b-hin" data-aktion="bewerten" data-stand="hin">Hin und wieder<small>ab und zu</small></button>
    <button class="b-ok" data-aktion="bewerten" data-stand="verstanden">Got it<small>ab ins Archiv</small></button>
  </div>`;
}

function zeichneBuehne() {
  zeichneBuehneInhalt();
  aktualisiereLeiste();
  document.querySelectorAll('#schreibkarte textarea').forEach(wachsen);
  bindeSchreibkartenBilder();
}

/* ---------- Offene Karte zum direkten Schreiben ---------- */
const wachsen = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
document.fonts?.ready.then(() => document.querySelectorAll('#schreibkarte textarea').forEach(wachsen));

function schreibkarteHtml() {
  const e = zustand.entwurf;
  if (e.kategorieId !== 'alle' && !kategorie(e.kategorieId)) e.kategorieId = 'alle';
  const f = farbeVon(e.kategorieId);
  return `<form class="schreibkarte" id="schreibkarte" autocomplete="off">
    <div class="indexkarte" id="schreib-karte" style="--papier:${f.papier};--streifen:${f.streifen}">
      <div class="oben">
        <select class="kat-wahl" name="kategorie" aria-label="Kategorie">${[{ id: 'alle', name: ALLE_NAME }, ...daten.kategorien].map(c => `<option value="${c.id}" ${c.id === e.kategorieId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        <textarea name="frage" class="vorn" rows="1" placeholder="Frage …" aria-label="Frage oder Begriff (obere Hälfte)">${esc(e.frage)}</textarea>
      </div>
      <div class="unten">
        ${antwortFlaeche(e.bilder, `<div class="hinten" role="textbox" aria-multiline="true" aria-label="Antwort oder Erklärung (untere Hälfte)" data-platzhalter="Antwort …" data-feld="antwort" data-antwort-text>${esc(e.antwort)}</div>`, { bearbeiten: true })}
        ${bildLeisteHtml()}
      </div>
    </div>
    <div class="knoepfe"><button class="btn gross" type="submit">Karte speichern</button></div>
  </form>`;
}

// Bilder und Sticker der offenen Schreibkarte: Die Liste gehört zum Entwurf und bleibt beim Neuzeichnen erhalten
function bindeSchreibkartenBilder() {
  const flaeche = $('#schreibkarte .antwort-flaeche');
  if (flaeche) bindeBildEditor({ flaeche, bilder: zustand.entwurf.bilder, beiAenderung: liste => { zustand.entwurf.bilder = liste; }, meldung: hinweis });
}

function speichereEntwurf() {
  const e = zustand.entwurf;
  const frage = e.frage.trim(), antwort = e.antwort.trim();
  if (!frage || !antwort) return hinweis('Bitte Frage und Antwort ausfüllen');
  daten.karten.push({ id: uid(), kategorieId: e.kategorieId, frage, antwort, stand: 'neu', bilder: e.bilder });
  if (!sichern()) { daten.karten.pop(); return; } // Entwurf bleibt stehen, damit man z. B. ein Bild entfernen kann
  zustand.entwurf = { frage: '', antwort: '', kategorieId: e.kategorieId, bilder: [] };
  zeichne();
  hinweis('Karte gespeichert');
  $('#schreibkarte textarea[name="frage"]')?.focus();
}

// Solange eine Karte offen ist, verschwindet die Kategorien-Leiste, damit die Karte im Mittelpunkt steht
function aktualisiereLeiste() {
  $('#leiste').hidden = !!karte(zustand.aktuell) && !zustand.archiv && !zustand.uebersicht;
}

function zeichneBuehneInhalt() {
  const b = $('#buehne');
  const t = zustand.training;
  if (t?.fertig) {
    b.innerHTML = `<div class="leer"><h2>Training geschafft 🎉</h2>
      <p>${t.gesamt} Karten · ${t.gut}× Got it · ${t.hin}× hin und wieder · ${t.nochmal}× wiederholt</p>
      <div class="row-knoepfe"><button class="btn gross" data-aktion="training">▶ Nochmal</button>
      <button class="btn gross" data-aktion="schliessen">Zum Kasten</button></div></div>`;
    return;
  }
  const alle = pool();
  const imArchiv = kartenIn(zustand.kategorieId).filter(archiviert).length;
  const gesamt = alle.length + imArchiv;
  if (!gesamt) {
    const alleAnsicht = zustand.kategorieId === 'alle';
    b.innerHTML = `${schreibkarteHtml()}
      <p class="hinweis-klein">${alleAnsicht ? 'Schreibe deine erste Karte. Kategorien legst du in der Leiste rechts an.' : 'Diese Kategorie ist noch leer. Schreibe die erste Karte.'}</p>
      ${alleAnsicht ? '<div class="row-knoepfe"><button class="btn" data-aktion="neue-kategorie">＋ Kategorie anlegen</button></div>' : ''}`;
    return;
  }
  if (!alle.length) {
    b.innerHTML = `<div class="leer"><h2>Alles gelernt 🎉</h2><p>Alle ${imArchiv} Karten liegen im Archiv.</p>
      <div class="row-knoepfe"><button class="btn gross" data-aktion="archiv">Archiv ansehen</button></div></div>
      ${schreibkarteHtml()}`;
    return;
  }
  const k = karte(zustand.aktuell);
  const fortschritt = `<div class="fortschritt">${imArchiv} von ${gesamt} gelernt<div><i style="width:${Math.round(imArchiv / gesamt * 100)}%"></i></div></div>`;
  if (!k || !alle.some(x => x.id === k.id)) {
    zustand.aktuell = null;
    b.innerHTML = `${schreibkarteHtml()}
      <div class="optionen">
        <p class="hinweis-klein">${alle.length} Karten warten auf dich</p>
        <div class="row-knoepfe"><button class="btn gross" data-aktion="alle-ansehen">📚 Alle ansehen</button>
        <button class="btn gross" data-aktion="ziehen">🎲 Random</button></div>
        <div class="row-knoepfe" style="margin-top:10px"><button class="btn gross" data-aktion="training">▶ Training starten</button></div>
      </div>${fortschritt}`;
    return;
  }
  const f = farbeVon(k.kategorieId);
  if (zustand.neueKarte) schachMarken.id = null; // eine neu gezogene Karte beginnt ohne Markierungen
  b.innerHTML = `
    <div class="kartenkopf"><button class="link" data-aktion="schliessen">‹ Zurück zum Kasten</button>${t ? `<span>Training · noch ${t.queue.length + 1}</span>` : ''}</div>
    <div class="szene" style="--papier:${f.papier};--streifen:${f.streifen}">
      <div class="indexkarte lern ${zustand.umgedreht ? 'aufgedeckt' : ''} ${zustand.neueKarte ? 'ein' : ''}" id="karte" data-aktion="umdrehen" tabindex="0" role="button" aria-expanded="${zustand.umgedreht}" aria-label="Antwort aufdecken">
        <div class="oben ${k.schach ? 'mit-brett' : ''}"><div class="frage">${esc(k.frage)}</div>${schachBrett(k, 'frage')}</div>
        <div class="unten">${antwortFlaeche(k.bilder ?? [], `${schachBrett(k, 'antwort')}<div class="antwort" data-antwort-text>${esc(k.antwort)}</div>`)}
          <svg class="pfeil" width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      </div>
      <div class="werkzeuge">
        <button data-aktion="karte-bearbeiten" data-id="${k.id}" title="Bearbeiten" aria-label="Karte bearbeiten">✏️</button>
        <button data-aktion="karte-verschieben" data-id="${k.id}" title="In eine andere Kategorie verschieben" aria-label="Karte verschieben">📁</button>
        <button data-aktion="karte-loeschen" data-id="${k.id}" title="Löschen" aria-label="Karte löschen">🗑️</button>
      </div>
    </div>
    <div id="aktion">${aktionHtml()}</div>
    ${fortschritt}`;
  zustand.neueKarte = false;
}

function zeichneVerwaltung() {
  const v = $('#verwaltung');
  v.hidden = !zustand.verwalten;
  $('#btn-verwalten').textContent = zustand.verwalten ? 'Schließen' : 'Verwalten';
  if (!zustand.verwalten) return;
  const liste = pool();
  const einzeln = zustand.kategorieId !== 'alle';
  v.innerHTML = `
    <div class="v-kopf"><h2>${einzeln ? esc(kategorie(zustand.kategorieId).name) : 'Alle Karten'}</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn klein" data-aktion="neue-karte">＋ Neue Karte</button>
        ${einzeln ? '<button class="btn klein warn" data-aktion="kategorie-loeschen">Kategorie löschen</button>' : ''}
      </div></div>
    <div class="liste">${liste.map(k => `<div class="eintrag">
      <span class="punkt ${k.stand}" title="${k.stand}"></span>
      <div class="t"><b>${esc(k.frage)}</b><small>${esc(k.antwort)}</small>${einzeln ? '' : `<span class="kat">${esc(kategorieName(k.kategorieId))}</span>`}</div>
      <button class="icon" data-aktion="karte-bearbeiten" data-id="${k.id}" aria-label="Bearbeiten">✏️</button>
      <button class="icon" data-aktion="karte-loeschen" data-id="${k.id}" aria-label="Löschen">🗑️</button>
    </div>`).join('') || '<p class="hinweis-klein">Noch keine Karten.</p>'}</div>
    ${sicherungHtml()}`;
}

// Archiv: alle Karten, bei denen „Got it“ gedrückt wurde. Sie ersetzen den Kartenstapel, solange der Reiter „Archiv“ gewählt ist.
function zeichneArchiv() {
  const a = $('#archiv');
  $('#buehne').hidden = zustand.archiv || zustand.uebersicht;
  a.hidden = !zustand.archiv;
  if (!zustand.archiv) return;
  const liste = daten.karten.filter(archiviert);
  a.innerHTML = `
    <div class="v-kopf"><h2>🗄️ Archiv</h2></div>
    <div class="liste">${liste.map(k => `<div class="eintrag">
      <span class="punkt verstanden"></span>
      <div class="t"><b>${esc(k.frage)}</b><small>${esc(k.antwort)}</small><span class="kat">${esc(kategorieName(k.kategorieId))}</span></div>
      <button class="btn klein" data-aktion="zurueck-in-stapel" data-id="${k.id}">↩ Zurück</button>
      <button class="icon" data-aktion="karte-loeschen" data-id="${k.id}" aria-label="Löschen">🗑️</button>
    </div>`).join('') || '<p class="hinweis-klein">Noch nichts im Archiv. Karten, bei denen du „Got it“ drückst, landen hier.</p>'}</div>`;
}

// „Alle ansehen“: die Karten der gewählten Kategorie klein als Raster mit der Vorderseite. Werkzeuge sind direkt bedienbar.
function zeichneUebersicht() {
  const u = $('#uebersicht');
  $('#buehne').hidden = zustand.archiv || zustand.uebersicht;
  u.hidden = !zustand.uebersicht;
  if (!zustand.uebersicht) return;
  const liste = pool();
  u.innerHTML = `
    <div class="v-kopf"><h2>${esc(kategorieName(zustand.kategorieId))} · ${liste.length} Karte${liste.length === 1 ? '' : 'n'}</h2>
      <div class="row-knoepfe"><button class="btn klein" data-aktion="uebersicht-schliessen">Schließen</button></div></div>
    <div class="raster">${liste.map(k => {
      const f = farbeVon(k.kategorieId);
      return `<div class="mini" style="--papier:${f.papier};--streifen:${f.streifen}">
        <button class="mini-karte" data-aktion="karte-oeffnen" data-id="${k.id}" aria-label="Karte öffnen: ${esc(k.frage)}">
          <span class="mini-etikett">${esc(kategorieName(k.kategorieId))}</span><span class="mini-frage">${esc(k.frage)}</span></button>
        <div class="werkzeuge">
          <button data-aktion="karte-bearbeiten" data-id="${k.id}" title="Bearbeiten" aria-label="Karte bearbeiten">✏️</button>
          <button data-aktion="karte-verschieben" data-id="${k.id}" title="In eine andere Kategorie verschieben" aria-label="Karte verschieben">📁</button>
          <button data-aktion="karte-loeschen" data-id="${k.id}" title="Löschen" aria-label="Karte löschen">🗑️</button>
        </div></div>`;
    }).join('') || '<p class="hinweis-klein">Noch keine Karten.</p>'}</div>`;
}

/* ---------- Dialoge ---------- */
function dialog(html, beiSpeichern) {
  const d = $('#dlg');
  d.className = '';
  d.innerHTML = `<form method="dialog">${html}
    <div class="knoepfe"><button class="btn" value="abbruch" formnovalidate>Abbrechen</button><button class="btn gross" value="ok">Speichern</button></div></form>`;
  d.querySelector('form').onsubmit = e => { if (e.submitter?.value === 'ok') beiSpeichern(new FormData(e.target)); };
  d.showModal();
}

function kategorieDialog() {
  dialog(`<h3>Neue Kategorie</h3>
    <label for="kn">Name</label><input id="kn" name="name" required maxlength="30" placeholder="z. B. Englisch">
    <label>Farbe</label>
    <div class="farben">${Object.entries(FARBEN).map(([id, f], i) => `<label class="farbwahl" title="${f.name}"><input type="radio" name="farbe" value="${id}" ${i === 0 ? 'checked' : ''}><span style="background:${f.streifen}"></span></label>`).join('')}</div>`,
  fd => {
    const name = fd.get('name').trim();
    if (!name) return;
    const neu = { id: uid(), name, farbe: fd.get('farbe') };
    daten.kategorien.push(neu);
    if (!sichern()) { daten.kategorien.pop(); return; }
    zustand.kategorieId = neu.id; zustand.entwurf.kategorieId = neu.id; zustand.aktuell = null; zustand.verwalten = true; zustand.archiv = false; zustand.uebersicht = false; zustand.training = null;
    zeichne(); hinweis('Kategorie angelegt');
  });
}

function karteDialog(k) {
  const vorgabe = k?.kategorieId ?? zustand.kategorieId;
  const f = farbeVon(vorgabe);
  const bilder = structuredClone(k?.bilder ?? []);
  dialog(`<div class="indexkarte" id="indexkarte" style="--papier:${f.papier};--streifen:${f.streifen}">
      <div class="oben">
        <select class="kat-wahl" name="kategorie" aria-label="Kategorie">${[{ id: 'alle', name: ALLE_NAME }, ...daten.kategorien].map(c => `<option value="${c.id}" ${c.id === vorgabe ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        <textarea name="frage" class="vorn" rows="1" required placeholder="Frage …" aria-label="Frage oder Begriff (obere Hälfte)">${esc(k?.frage ?? '')}</textarea>
      </div>
      <div class="unten">
        ${antwortFlaeche(bilder, `<div class="hinten" role="textbox" aria-multiline="true" aria-label="Antwort oder Erklärung (untere Hälfte)" data-platzhalter="Antwort …" data-feld="antwort" data-antwort-text>${esc(k?.antwort ?? '')}</div>`, { bearbeiten: true })}
        ${bildLeisteHtml()}
      </div>
    </div>`,
  fd => {
    const frage = fd.get('frage').trim(), antwort = $('#dlg [data-feld="antwort"]').innerText.trim();
    if (!frage || !antwort) return hinweis('Frage und Antwort dürfen nicht leer sein');
    const vorher = k && { ...k };
    if (k) Object.assign(k, { kategorieId: fd.get('kategorie'), frage, antwort, bilder });
    else daten.karten.push({ id: uid(), kategorieId: fd.get('kategorie'), frage, antwort, stand: 'neu', bilder });
    if (!sichern()) {
      if (k) Object.assign(k, vorher); else daten.karten.pop();
      return;
    }
    zeichne(); hinweis('Gespeichert');
  });

  // Beide Hälften wachsen mit dem Text, die Farbe folgt der gewählten Kategorie
  const d = $('#dlg');
  d.className = 'karte-dialog';
  d.setAttribute('aria-label', k ? 'Karte bearbeiten' : 'Neue Karte');
  const anpassen = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
  d.querySelectorAll('.indexkarte textarea').forEach(t => { t.addEventListener('input', () => anpassen(t)); anpassen(t); });
  d.querySelector('.kat-wahl').addEventListener('change', e => {
    const c = farbeVon(e.target.value);
    const karteEl = d.querySelector('#indexkarte');
    karteEl.style.setProperty('--papier', c.papier);
    karteEl.style.setProperty('--streifen', c.streifen);
  });
  bindeBildEditor({ flaeche: d.querySelector('.antwort-flaeche'), bilder, meldung: hinweis });
  d.querySelector('.vorn').focus();
}

function verschiebeDialog(k) {
  const ziele = [{ id: 'alle', name: ALLE_NAME }, ...daten.kategorien].filter(c => c.id !== k.kategorieId);
  if (!ziele.length) return hinweis('Lege zuerst eine weitere Kategorie an');
  zustand.verschiebeKarte = k.id;
  const d = $('#dlg');
  d.className = '';
  d.innerHTML = `<form method="dialog"><h3>Verschieben nach …</h3>
    <div class="ziele">${ziele.map(c => {
      const f = farbeVon(c.id);
      return `<button type="button" class="ziel" style="--chip:${f.chip};--streifen:${f.streifen}" data-aktion="verschieben-nach" data-id="${c.id}">${esc(c.name)}</button>`;
    }).join('')}</div>
    <div class="knoepfe"><button class="btn" value="abbruch" formnovalidate>Abbrechen</button></div></form>`;
  d.showModal();
}

/* ---------- Bedienung ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-aktion]');
  if (!el) return;
  const id = el.dataset.id;
  switch (el.dataset.aktion) {
    case 'kategorie': zustand.kategorieId = id; zustand.entwurf.kategorieId = id; zustand.archiv = false; zustand.training = null; zustand.aktuell = null; zustand.umgedreht = false;
      if (schmal()) zustand.leisteZu = true; // auf dem Handy nach der Wahl wieder zuklappen
      zeichne(); break;
    case 'leiste': zustand.leisteZu = !zustand.leisteZu; speichereLeiste(); zeichneLeiste(); break;
    case 'neue-kategorie': kategorieDialog(); break;
    case 'neue-karte': {
      const feld = $('#schreibkarte textarea[name="frage"]');
      if (feld && feld.offsetParent !== null) { feld.focus(); feld.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      else karteDialog(null);
      break;
    }
    case 'karte-bearbeiten': karteDialog(karte(id)); break;
    case 'karte-loeschen':
      if (confirm('Karte löschen?')) {
        daten.karten = daten.karten.filter(k => k.id !== id);
        const warOffen = zustand.aktuell === id;
        if (warOffen) zustand.aktuell = null;
        sichern(); zeichne();
        if (warOffen && zustand.training) weiter();
      }
      break;
    case 'kategorie-loeschen': {
      const c = kategorie(zustand.kategorieId);
      if (c && confirm(`Kategorie „${c.name}“ mit allen Karten löschen?`)) {
        daten.kategorien = daten.kategorien.filter(k => k.id !== c.id);
        daten.karten = daten.karten.filter(k => k.kategorieId !== c.id);
        zustand.kategorieId = 'alle'; zustand.aktuell = null;
        sichern(); zeichne();
      }
      break;
    }
    case 'alle-ansehen':
      Object.assign(zustand, { uebersicht: true, verwalten: false, archiv: false, aktuell: null, umgedreht: false, training: null });
      zeichne();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    case 'uebersicht-schliessen': zustand.uebersicht = false; zeichne(); break;
    case 'karte-oeffnen':
      Object.assign(zustand, { uebersicht: false, archiv: false, training: null, aktuell: id, umgedreht: false, gesperrt: false, neueKarte: true });
      zeichne();
      break;
    case 'training': startTraining(); break;
    case 'schliessen': schliessen(); break;
    case 'karte-verschieben': verschiebeDialog(karte(id)); break;
    case 'verschieben-nach': {
      const k = karte(zustand.verschiebeKarte), ziel = id === 'alle' ? { name: ALLE_NAME } : kategorie(id);
      $('#dlg').close();
      if (!k || !ziel) break;
      const warOffen = zustand.aktuell === k.id;
      k.kategorieId = id;
      const ok = sichern(); zeichne();
      if (ok) hinweis(`Verschoben nach „${ziel.name}“`);
      // Wurde die offene Karte aus der gewählten Kategorie verschoben, kommt die nächste
      if (warOffen && zustand.kategorieId !== 'alle' && zustand.kategorieId !== id) weiter();
      break;
    }
    case 'verwalten':
      zustand.verwalten = !zustand.verwalten;
      if (zustand.verwalten) { zustand.archiv = false; zustand.uebersicht = false; }
      zeichne(); break;
    case 'archiv':
      zustand.archiv = true; zustand.verwalten = false; zustand.uebersicht = false;
      if (schmal()) zustand.leisteZu = true;
      zeichne(); break;
    case 'zurueck-in-stapel': {
      const k = karte(id);
      if (k) { k.stand = 'neu'; const ok = sichern(); zeichne(); if (ok) hinweis('Zurück im Stapel'); }
      break;
    }
    case 'ziehen': zufallsKarte(); break;
    case 'umdrehen': umdrehen(); break;
    case 'schach-feld': markiereSchachFeld(el.dataset.feld); break;
    case 'bewerten': bewerten(el.dataset.stand); break;
  }
});

document.addEventListener('input', e => {
  if (!e.target.closest?.('#schreibkarte')) return;
  if (e.target.name === 'frage') { zustand.entwurf.frage = e.target.value; wachsen(e.target); }
  if (e.target.dataset.feld === 'antwort') zustand.entwurf.antwort = e.target.innerText;
});

document.addEventListener('change', e => {
  if (!e.target.closest?.('#schreibkarte') || e.target.name !== 'kategorie') return;
  zustand.entwurf.kategorieId = e.target.value;
  const f = farbeVon(e.target.value);
  const karteEl = $('#schreib-karte');
  karteEl.style.setProperty('--papier', f.papier);
  karteEl.style.setProperty('--streifen', f.streifen);
});

document.addEventListener('submit', e => {
  if (e.target.id !== 'schreibkarte') return;
  e.preventDefault();
  speichereEntwurf();
});

document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && e.target.closest?.('#schreibkarte')) { e.preventDefault(); speichereEntwurf(); return; }
  if ($('#dlg').open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return;
  if ((e.key === ' ' || e.key === 'Enter') && e.target.id === 'karte') { e.preventDefault(); umdrehen(); }
  else if (zustand.umgedreht && e.key === '1') bewerten('wiederholen');
  else if (zustand.umgedreht && e.key === '2') bewerten('hin');
  else if (zustand.umgedreht && e.key === '3') bewerten('verstanden');
  else if (e.key === 'r' && !zustand.training && !zustand.archiv) zufallsKarte();
  else if (e.key === 'Escape' && zustand.aktuell) schliessen();
});

// Neue Karten aus einem anderen Tab (zum Beispiel Schach-Fehler aus Anti Brain Fog) sofort übernehmen
window.addEventListener('storage', e => {
  if (e.key !== SCHLUESSEL || e.newValue === null) return;
  const neu = laden();
  daten.kategorien = neu.kategorien;
  daten.karten = neu.karten;
  zeichne();
});

bindeSicherung();
sichern();
zeichne();
