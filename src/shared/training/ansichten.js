// Gemeinsame Darstellung für alle Spiele: Texte, Formatierung, Info-Block und Ergebnis-Bildschirm.
export const BEWERTUNG = {
  klar: { titel: 'Klare Sicht', text: 'Dein Kopf ist frei und schnell.' },
  dunst: { titel: 'Leichter Dunst', text: 'Noch etwas Nebel im Kopf. Eine weitere Runde wärmt auf.' },
  nebel: { titel: 'Dichter Nebel', text: 'Kein Problem. Mit jeder Runde wird es klarer.' }
};

export const esc = s => String(s).replace(/[&<>"']/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));

export const sekunden = ms => `${(ms / 1000).toFixed(1).replace('.', ',')} s`;

/** Ein Wert mit Einheit: 'sekunden' (Millisekunden → s), 'ms', 'ziffern' oder 'richtig'. */
export function formatWert(einheit, wert) {
  switch (einheit) {
    case 'sekunden': return sekunden(wert);
    case 'ms': return `${Math.round(wert)} ms`;
    case 'ziffern': return `${Math.round(wert)} Ziffern`;
    case 'richtig': return `${Math.round(wert)} richtig`;
    default: return String(wert);
  }
}

/** Veränderung mit Vorzeichen, zum Beispiel „+8,0 s“ oder „−1“. */
export function formatDelta(einheit, delta) {
  const vorzeichen = delta > 0 ? '+' : delta < 0 ? '−' : '±';
  const betrag = Math.abs(delta);
  switch (einheit) {
    case 'sekunden': return `${vorzeichen}${(betrag / 1000).toFixed(1).replace('.', ',')} s`;
    case 'ms': return `${vorzeichen}${Math.round(betrag)} ms`;
    default: return `${vorzeichen}${Math.round(betrag)}`;
  }
}

const linie = pfade => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pfade}</svg>`;

// Schlichte Linien-Symbole statt Emojis. Unbekannte Zeichen (zum Beispiel Schachfiguren) erscheinen als Text.
const SYMBOLE = {
  '🧠': linie('<path d="M9.5 4.5A3 3 0 0 0 6.5 7v.3A3 3 0 0 0 4.5 10a3 3 0 0 0 1.1 2.3A3.2 3.2 0 0 0 6.5 16a3 3 0 0 0 3 3.5Z"/><path d="M14.5 4.5A3 3 0 0 1 17.5 7v.3A3 3 0 0 1 19.5 10a3 3 0 0 1-1.1 2.3 3.2 3.2 0 0 1-.9 3.7 3 3 0 0 1-3 3.5Z"/><path d="M9.5 9H8M14.5 9H16M9.5 14H8.5M14.5 14h1"/>'),
  '📈': linie('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
  '🛡️': linie('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>'),
  '💡': linie('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.7.6 1 1.2 1 2.1h5c0-.9.3-1.5 1-2.1A6 6 0 0 0 12 3z"/>'),
  '🔬': linie('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 15h9"/>'),
  '📊': linie('<path d="M4 20V11M10 20V4M16 20v-6M2 20h20"/>'),
  '👑': linie('<path d="M4 18h16M5 18L4 8l4 3 4-6 4 6 4-3-1 10"/>')
};

/** Ein Linien-Symbol (oder das Zeichen selbst, wenn es kein Linien-Symbol dafür gibt). */
export const symbolHtml = zeichen => SYMBOLE[zeichen] ?? esc(zeichen);

/** Kleines Bergprofil für jede Etappe: je höher die Stufe, desto höher der Gipfel. Die Farbe kommt aus `color`. */
export function stufenBild(schluessel) {
  const berge = {
    leicht: '<path d="M0 38 C10 24 20 22 32 28 C42 33 52 26 64 38 Z"/>',
    mittel: '<path d="M0 38 L16 18 L28 30 L42 14 L64 38 Z"/>',
    schwer: '<path d="M0 38 L10 22 L18 30 L30 8 L40 26 L48 18 L64 38 Z"/>',
    profi: '<path d="M0 38 L24 20 L32 7 L40 20 L64 38 Z"/><path d="M32 7V0" stroke="#c18a00" fill="none"/><path d="M32 0L39 2.5L32 5Z" fill="#c18a00"/>'
  };
  return `<svg class="stufen-bild" viewBox="0 0 64 40" fill="currentColor" aria-hidden="true">${berge[schluessel] ?? ''}</svg>`;
}

/**
 * Nice to know als schmale Karten zum seitlichen Wischen. Die Pfeile und der Zähler sitzen oben rechts,
 * damit sie keinen Text verdecken. info = { karten: [{ symbol, kopf, text }] }
 */
export function infoHtml(info) {
  if (!info?.karten?.length) return '';
  const n = info.karten.length;
  return `
    <section class="info" aria-label="Nice to know">
      <div class="info-kopf">
        <span class="info-titel">${SYMBOLE['💡']} Nice to know</span>
        <span class="info-nav">
          <button class="info-pfeil" data-info="weiter" data-richtung="-1" aria-label="Vorherige Info" disabled>‹</button>
          <span class="info-zaehler">1 / ${n}</span>
          <button class="info-pfeil" data-info="weiter" data-richtung="1" aria-label="Nächste Info" ${n < 2 ? 'disabled' : ''}>›</button>
        </span>
      </div>
      <div class="info-spur" tabindex="0">
        ${info.karten.map(k => `
          <article class="info-karte">
            <span class="info-symbol" aria-hidden="true">${SYMBOLE[k.symbol] ?? esc(k.symbol)}</span>
            <div class="info-text"><h4>${esc(k.kopf)}</h4><p>${esc(k.text)}</p></div>
          </article>`).join('')}
      </div>
      <div class="info-punkte">${info.karten.map((_, i) => `<button class="info-punkt ${i === 0 ? 'aktiv' : ''}" data-info="punkt" data-i="${i}" aria-label="Info ${i + 1}"></button>`).join('')}</div>
    </section>`;
}

function aktuellerIndex(spur) {
  const nullpunkt = spur.children[0].offsetLeft;
  let beste = 0;
  let abstand = Infinity;
  [...spur.children].forEach((karte, i) => {
    const d = Math.abs(karte.offsetLeft - nullpunkt - spur.scrollLeft);
    if (d < abstand) { abstand = d; beste = i; }
  });
  return beste;
}

function markiere(info, i) {
  info.querySelectorAll('.info-punkt').forEach((p, k) => p.classList.toggle('aktiv', k === i));
  const n = info.querySelectorAll('.info-karte').length;
  info.querySelector('.info-zaehler').textContent = `${i + 1} / ${n}`;
  const pfeile = info.querySelectorAll('.info-pfeil');
  pfeile[0].disabled = i === 0;
  pfeile[1].disabled = i === n - 1;
}

function blaettere(spur, richtung) {
  const ziel = Math.max(0, Math.min(spur.children.length - 1, aktuellerIndex(spur) + richtung));
  spur.scrollTo({ left: spur.children[ziel].offsetLeft - spur.children[0].offsetLeft, behavior: 'smooth' });
}

/** Einmal pro Seite aufrufen: hält Punkte und Zähler beim Wischen aktuell und bedient Pfeile, Punkte und die Pfeiltasten der Tastatur. */
export function bindeInfo() {
  document.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const spur = [...document.querySelectorAll('.info-spur')].find(s => s.offsetParent !== null);
    if (!spur) return;
    e.preventDefault();
    blaettere(spur, e.key === 'ArrowRight' ? 1 : -1);
  });

  document.addEventListener('scroll', e => {
    const spur = e.target;
    if (!spur.classList?.contains('info-spur')) return;
    markiere(spur.closest('.info'), aktuellerIndex(spur));
  }, true);

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-info]');
    if (!el) return;
    const spur = el.closest('.info').querySelector('.info-spur');
    if (el.dataset.info === 'weiter') return blaettere(spur, Number(el.dataset.richtung));
    spur.scrollTo({ left: spur.children[Number(el.dataset.i)].offsetLeft - spur.children[0].offsetLeft, behavior: 'smooth' });
  });
}

/** zeilen = [[Beschriftung, Wert], …]. Die Knöpfe werden vom Menü von Anti Brain Fog bedient. */
export function ergebnisHtml({ kopfzeile, haupt, bewertung, neuerBestwert, zeilen, info }) {
  const b = BEWERTUNG[bewertung];
  return `
    <div class="ergebnis ${bewertung}">
      <p class="klein">${esc(kopfzeile)}</p>
      <div class="gross">${esc(haupt)}</div>
      <p class="bewertung">${b.titel}</p>
      <p class="muted">${b.text}</p>
      ${neuerBestwert ? '<p class="rekord">Neuer Bestwert!</p>' : ''}
      <ul class="zahlen">${zeilen.map(([name, wert]) => `<li><span>${esc(name)}</span><b>${esc(wert)}</b></li>`).join('')}</ul>
    </div>
    ${infoHtml(info)}
    <div class="row-knoepfe" style="margin-top:18px">
      <button class="btn gross" data-aktion="nochmal">Nochmal</button>
      <button class="btn gross" data-aktion="stufen">Andere Stufe</button>
      <button class="btn gross" data-aktion="spiele">Anderes Spiel</button>
    </div>`;
}
