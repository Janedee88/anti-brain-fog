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

// Freudige Überraschungen in Pastell und Gold, gezeichnet auf einer Leinwand über der Seite:
// Feuerwerk, Konfettiregen und Sternenschauer, zusammen als Finale.
export function erzeugeFeuerwerk(leinwand) {
  const c = leinwand.getContext('2d');
  const wenigBewegung = matchMedia('(prefers-reduced-motion: reduce)');
  let teile = [];
  let laeuft = false;

  function anpassen() {
    const d = window.devicePixelRatio || 1;
    leinwand.width = innerWidth * d;
    leinwand.height = innerHeight * d;
    c.setTransform(d, 0, 0, d, 0, 0);
  }
  addEventListener('resize', anpassen);
  anpassen();

  function starten() {
    if (!laeuft) { laeuft = true; requestAnimationFrame(schritt); }
  }

  function knall(x, y, anzahl) {
    for (let i = 0; i < anzahl; i++) {
      const winkel = (Math.PI * 2 * i) / anzahl + Math.random() * 0.25;
      const tempo = zufall(2, 5.6);
      teile.push({
        form: 'punkt', x, y, vx: Math.cos(winkel) * tempo, vy: Math.sin(winkel) * tempo,
        leben: 1, zerfall: zufall(0.012, 0.022), radius: zufall(1.6, 3.4), farbe: eines(FARBEN)
      });
    }
    starten();
  }

  function konfettiRegen(anzahl) {
    for (let i = 0; i < anzahl; i++) {
      teile.push({
        form: 'papier', x: zufall(0, innerWidth), y: zufall(-innerHeight * 0.3, -10),
        vx: zufall(-0.6, 0.6), vy: zufall(1.4, 3.2), breite: zufall(6, 11), hoehe: zufall(3, 6),
        winkel: zufall(0, 6.28), drehung: zufall(-0.15, 0.15), pendel: zufall(0, 6.28),
        leben: 1, zerfall: 0.0042, farbe: eines(FARBEN)
      });
    }
    starten();
  }

  function sternenschauer(x, y, anzahl) {
    for (let i = 0; i < anzahl; i++) {
      const richtung = zufall(-Math.PI * 0.95, -Math.PI * 0.05); // nach oben
      const tempo = zufall(2.5, 7);
      teile.push({
        form: 'stern', x, y, vx: Math.cos(richtung) * tempo, vy: Math.sin(richtung) * tempo,
        radius: zufall(4, 9), winkel: zufall(0, 6.28), drehung: zufall(-0.08, 0.08),
        leben: 1, zerfall: 0.012, farbe: eines(GOLD)
      });
    }
    starten();
  }

  function schritt() {
    c.clearRect(0, 0, innerWidth, innerHeight);
    teile = teile.filter(p => p.leben > 0);
    for (const p of teile) {
      p.leben -= p.zerfall;
      c.fillStyle = p.farbe;
      if (p.form === 'punkt') {
        p.x += p.vx; p.y += p.vy;
        p.vy += 0.045; p.vx *= 0.985; p.vy *= 0.985;
        c.globalAlpha = Math.max(p.leben, 0);
        c.beginPath();
        c.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        c.fill();
      } else if (p.form === 'papier') {
        p.pendel += 0.08;
        p.x += p.vx + Math.sin(p.pendel) * 0.8; p.y += p.vy; p.winkel += p.drehung;
        if (p.y > innerHeight + 20) p.leben = 0;
        c.globalAlpha = Math.max(Math.min(p.leben * 4, 1), 0);
        c.save();
        c.translate(p.x, p.y); c.rotate(p.winkel);
        c.scale(1, Math.abs(Math.cos(p.pendel)) * 0.8 + 0.2); // Flattern
        c.fillRect(-p.breite / 2, -p.hoehe / 2, p.breite, p.hoehe);
        c.restore();
      } else {
        p.x += p.vx; p.y += p.vy;
        p.vy += 0.06; p.vx *= 0.99; p.winkel += p.drehung;
        c.globalAlpha = Math.max(Math.min(p.leben * 2, 1), 0);
        c.save();
        c.translate(p.x, p.y); c.rotate(p.winkel);
        zeichneStern(c, p.radius);
        c.restore();
      }
    }
    c.globalAlpha = 1;
    if (teile.length) requestAnimationFrame(schritt);
    else { laeuft = false; c.clearRect(0, 0, innerWidth, innerHeight); }
  }

  const mitte = r => [r.left + r.width / 2, r.top + r.height / 2];

  const effekte = {
    /** Drei Knaller über dem gegebenen Rechteck (z. B. der Karte). */
    zuenden(rechteck) {
      const [mx, my] = mitte(rechteck);
      if (wenigBewegung.matches) return knall(mx, my, 18);
      [[-0.25, -0.2, 0], [0.25, -0.3, 220], [0, -0.45, 440]].forEach(([dx, dy, verzoegerung]) => {
        setTimeout(() => knall(mx + dx * rechteck.width, my + dy * rechteck.height, 46), verzoegerung);
      });
    },
    /** Bunter Papierregen über die ganze Seite. */
    konfetti() { konfettiRegen(wenigBewegung.matches ? 20 : 110); },
    /** Goldene Sterne, die aus der Karte nach oben stieben. */
    sterne(rechteck) {
      const [mx, my] = mitte(rechteck);
      sternenschauer(mx, my, wenigBewegung.matches ? 8 : 30);
    },
    /** Jedes Mal eine andere Überraschung. */
    ueberraschung(rechteck) {
      eines([() => effekte.zuenden(rechteck), () => effekte.konfetti(), () => effekte.sterne(rechteck)])();
    },
    /** Für den ganz großen Moment: alles zusammen. */
    finale(rechteck) {
      effekte.zuenden(rechteck);
      effekte.konfetti();
      setTimeout(() => effekte.sterne(rechteck), 300);
    }
  };
  return effekte;
}
