// Nebelige Silhouetten am unteren Bildrand. Je höher die Klarheit (0 bis 1), desto schärfer, farbiger und heller werden die
// Berge, der Nebel zieht ab und am Ende zeigt sich die Sonne. Die Darstellung steuert nur die CSS-Variable --klarheit.
const BERGE = [
  'M0 150 L70 95 L130 125 L210 55 L290 115 L360 75 L440 130 L520 60 L600 120 L690 80 L760 125 L800 100 V200 H0Z',
  'M0 170 L90 120 L160 150 L240 90 L320 145 L400 105 L480 160 L570 100 L660 150 L740 115 L800 150 V200 H0Z',
  'M0 182 C90 150 170 168 260 155 C350 142 420 172 520 160 C620 148 700 170 800 158 V200 H0Z',
  'M0 194 C120 178 230 190 350 183 C470 176 570 192 690 186 C740 183 780 187 800 188 V200 H0Z'
];

export function zeichneLandschaft() {
  const el = document.createElement('div');
  el.className = 'landschaft';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="sonne"></div>' + BERGE.map((pfad, i) =>
    `<svg class="ebene e${i + 1}" viewBox="0 0 800 200" preserveAspectRatio="none"><path d="${pfad}"/></svg><div class="nebel n${i + 1}"></div>`).join('');
  const himmel = document.querySelector('.himmel');
  if (himmel) himmel.after(el); else document.body.prepend(el);
  return { setzeKlarheit(klarheit) { document.documentElement.style.setProperty('--klarheit', String(klarheit)); } };
}
