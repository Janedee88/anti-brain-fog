// Feier bei einem neuen Rekord: ein zufälliges Motiv fliegt über den Bildschirm.
// Motive: Konfetti, Luftballons, Sternenschauer, Feuerwerk, Münzregen. Gezeichnet auf einer Leinwand, die sich danach selbst entfernt.
const FARBEN = ['#f6a98a', '#b4a4ee', '#8cc4ec', '#f0d369', '#ee9aa8', '#8fd3b0', '#ffffff'];
const GOLD = ['#f0d369', '#f7e7a1', '#ffffff', '#e8b64a'];

const zufall = (von, bis) => von + Math.random() * (bis - von);
const eines = liste => liste[Math.floor(Math.random() * liste.length)];

function zeichneStern(c, radius) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? radius * 0.45 : radius;
    const winkel = (Math.PI / 5) * i - Math.PI / 2;
    c.lineTo(Math.cos(winkel) * r, Math.sin(winkel) * r);
  }
  c.closePath();
  c.fill();
}

/* ---------- Die Motive: jedes legt Teile an. `neu(teil, verzoegerungMs)` fügt eines hinzu ---------- */
const MOTIVE = {
  konfetti(neu, b, h, n) {
    for (let i = 0; i < n * 5; i++) {
      neu({
        form: 'papier', x: zufall(0, b), y: zufall(-h * 0.3, -10), vx: zufall(-0.6, 0.6), vy: zufall(1.6, 3.4),
        breite: zufall(6, 11), hoehe: zufall(3, 6), winkel: zufall(0, 6.28), drehung: zufall(-0.15, 0.15),
        pendel: zufall(0, 6.28), zerfall: 0.0042, farbe: eines(FARBEN)
      });
    }
  },
  luftballons(neu, b, h, n) {
    for (let i = 0; i < n; i++) {
      const rx = zufall(22, 34);
      neu({
        form: 'ballon', x: zufall(40, b - 40), y: h + 90, vx: 0, vy: -zufall(1.5, 3), rx, ry: rx * 1.25,
        pendel: zufall(0, 6.28), zerfall: 0, farbe: eines(FARBEN.slice(0, 6))
      }, i * 140);
    }
  },
  sternenschauer(neu, b, h, n) {
    for (let i = 0; i < n * 3; i++) {
      const richtung = zufall(-Math.PI * 0.9, -Math.PI * 0.1);
      const tempo = zufall(6, 15);
      neu({
        form: 'stern', x: b / 2 + zufall(-40, 40), y: h * 0.9, vx: Math.cos(richtung) * tempo, vy: Math.sin(richtung) * tempo,
        radius: zufall(5, 11), winkel: zufall(0, 6.28), drehung: zufall(-0.08, 0.08), zerfall: 0.007, farbe: eines(GOLD)
      }, (i % 3) * 120);
    }
  },
  feuerwerk(neu, b, h, n) {
    for (let k = 0; k < 4; k++) {
      const x = zufall(b * 0.15, b * 0.85);
      const y = zufall(h * 0.15, h * 0.5);
      const farbe = eines(FARBEN);
      for (let i = 0; i < n * 2; i++) {
        const winkel = (Math.PI * 2 * i) / (n * 2) + zufall(0, 0.25);
        const tempo = zufall(2, 5.6);
        neu({
          form: 'punkt', x, y, vx: Math.cos(winkel) * tempo, vy: Math.sin(winkel) * tempo,
          radius: zufall(1.6, 3.4), zerfall: zufall(0.012, 0.022), farbe: Math.random() < 0.7 ? farbe : eines(FARBEN)
        }, k * 380);
      }
    }
  },
  muenzregen(neu, b, h, n) {
    for (let i = 0; i < n * 2; i++) {
      neu({
        form: 'muenze', x: zufall(0, b), y: zufall(-h * 0.4, -10), vx: zufall(-0.3, 0.3), vy: zufall(2.2, 4.4),
        radius: zufall(8, 13), pendel: zufall(0, 6.28), zerfall: 0.0038, farbe: eines(GOLD.slice(0, 2).concat('#e8b64a'))
      });
    }
  }
};

export const MOTIV_NAMEN = Object.keys(MOTIVE);

const ZEICHNEN = {
  punkt(c, p) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.985; p.vy *= 0.985;
    c.globalAlpha = Math.max(p.leben, 0);
    c.beginPath(); c.arc(p.x, p.y, p.radius, 0, Math.PI * 2); c.fill();
  },
  papier(c, p, h) {
    p.pendel += 0.08;
    p.x += p.vx + Math.sin(p.pendel) * 0.8; p.y += p.vy; p.winkel += p.drehung;
    if (p.y > h + 20) p.leben = 0;
    c.globalAlpha = Math.max(Math.min(p.leben * 4, 1), 0);
    c.save(); c.translate(p.x, p.y); c.rotate(p.winkel);
    c.scale(1, Math.abs(Math.cos(p.pendel)) * 0.8 + 0.2); // Flattern
    c.fillRect(-p.breite / 2, -p.hoehe / 2, p.breite, p.hoehe);
    c.restore();
  },
  stern(c, p, h) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.vx *= 0.985; p.winkel += p.drehung;
    if (p.y > h + 30) p.leben = 0;
    c.globalAlpha = Math.max(Math.min(p.leben * 2, 1), 0);
    c.save(); c.translate(p.x, p.y); c.rotate(p.winkel); zeichneStern(c, p.radius); c.restore();
  },
  muenze(c, p, h) {
    p.pendel += 0.12;
    p.x += p.vx; p.y += p.vy;
    if (p.y > h + 20) p.leben = 0;
    c.globalAlpha = Math.max(Math.min(p.leben * 4, 1), 0);
    c.save(); c.translate(p.x, p.y); c.scale(Math.max(Math.abs(Math.cos(p.pendel)), 0.12), 1);
    c.beginPath(); c.arc(0, 0, p.radius, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(150, 105, 0, .55)'; c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, 0, p.radius * 0.66, 0, Math.PI * 2); c.stroke();
    c.restore();
  },
  ballon(c, p) {
    p.pendel += 0.03;
    p.y += p.vy;
    p.x += Math.sin(p.pendel) * 0.9;
    if (p.y < -p.ry * 2 - 100) p.leben = 0;
    c.globalAlpha = 1;
    c.strokeStyle = 'rgba(120, 130, 150, .6)'; c.lineWidth = 1.2; // Schnur
    c.beginPath(); c.moveTo(p.x, p.y + p.ry); c.quadraticCurveTo(p.x + Math.sin(p.pendel * 2) * 10, p.y + p.ry + 40, p.x, p.y + p.ry + 80); c.stroke();
    c.beginPath(); c.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2); c.fill(); // Körper
    c.beginPath(); c.moveTo(p.x, p.y + p.ry - 2); c.lineTo(p.x - 5, p.y + p.ry + 7); c.lineTo(p.x + 5, p.y + p.ry + 7); c.closePath(); c.fill(); // Knoten
    c.fillStyle = 'rgba(255, 255, 255, .4)'; // Glanz
    c.beginPath(); c.ellipse(p.x - p.rx * 0.4, p.y - p.ry * 0.4, p.rx * 0.18, p.ry * 0.3, 0.5, 0, Math.PI * 2); c.fill();
  }
};

let letztes = null;

/** Startet ein zufälliges Motiv (nie zweimal dasselbe hintereinander). Gibt dessen Namen zurück. */
export function feiereRekord(motiv) {
  const name = motiv ?? eines(MOTIV_NAMEN.filter(n => n !== letztes));
  letztes = name;
  const wenigBewegung = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const leinwand = document.createElement('canvas');
  leinwand.setAttribute('aria-hidden', 'true');
  leinwand.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1000';
  document.body.append(leinwand);
  const d = window.devicePixelRatio || 1;
  const b = innerWidth;
  const h = innerHeight;
  leinwand.width = b * d;
  leinwand.height = h * d;
  const c = leinwand.getContext('2d');
  c.setTransform(d, 0, 0, d, 0, 0);

  let teile = [];
  let wartend = 0;
  const neu = (teil, verzoegerung = 0) => {
    const t = { leben: 1, ...teil };
    if (!verzoegerung) return teile.push(t);
    wartend++;
    setTimeout(() => { teile.push(t); wartend--; }, verzoegerung);
  };
  MOTIVE[name](neu, b, h, wenigBewegung ? 8 : 24);

  const schritt = () => {
    c.clearRect(0, 0, b, h);
    teile = teile.filter(p => p.leben > 0);
    for (const p of teile) {
      p.leben -= p.zerfall;
      c.fillStyle = p.farbe;
      ZEICHNEN[p.form](c, p, h);
    }
    c.globalAlpha = 1;
    if (teile.length || wartend) requestAnimationFrame(schritt);
    else leinwand.remove();
  };
  requestAnimationFrame(schritt);
  return name;
}
