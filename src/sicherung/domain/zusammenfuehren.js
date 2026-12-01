// Sichern und Laden: alles, was die App auf einem Gerät speichert, in eine Datei packen und auf einem anderen Gerät
// mit dem dortigen Stand zusammenführen. Nichts wird überschrieben, was nur auf einem Gerät liegt.
//
// Regeln beim Zusammenführen:
//   Karteikarten: Kategorien und Karten nach ihrer Kennung vereint. Gibt es eine Karte auf beiden Geräten, gilt die aus der Datei
//                 (so wandert der Lernstand mit). Gelöschte Karten kommen zurück, wenn das andere Gerät sie noch hat.
//   Ergebnisse:   alle Runden beider Geräte, ohne doppelte, nach Zeit sortiert (höchstens die letzten 400).
//   Notizen, Rätsel des Tages, gesehene Einführungen, Tipp-Schwächen: vereint.
export const FORMAT = 'karteikarten-sicherung';
export const VERSION = 1;

export const SCHLUESSEL = {
  karten: 'karteikarten.entwurf',
  ergebnisse: 'anti-brain-fog.ergebnisse.v1',
  notizen: 'anti-brain-fog.notizen.v1',
  raetsel: 'anti-brain-fog.tagesraetsel.v1',
  einfuehrung: 'schach-lernen.einfuehrung-gesehen',
  schwaechen: 'zehn-finger.schwaechen'
};
const MAX_ERGEBNISSE = 400;

const istObjekt = x => x && typeof x === 'object' && !Array.isArray(x);
const nachId = (liste, id = x => x.id) => new Map(liste.filter(x => x && id(x) !== undefined).map(x => [id(x), x]));
const rundenId = e => e.id ?? `${e.spiel}|${e.stufe}|${e.zeitpunkt}`;

/** Die Sicherungsdatei aus den gespeicherten Werten (Schlüssel → schon gelesene Daten). */
export function paket(daten, jetzt = new Date()) {
  return { format: FORMAT, version: VERSION, erstellt: jetzt.toISOString(), daten };
}

/** Prüft eine geladene Datei. Liefert die Daten oder wirft einen verständlichen Fehler. */
export function pruefePaket(p) {
  if (!istObjekt(p) || p.format !== FORMAT) throw new Error('Das ist keine Sicherung dieser App.');
  if (p.version > VERSION) throw new Error('Diese Sicherung stammt aus einer neueren Version der App. Lade erst die App neu.');
  if (!istObjekt(p.daten)) throw new Error('Die Sicherung ist leer oder beschädigt.');
  const k = p.daten[SCHLUESSEL.karten];
  if (k !== undefined && k !== null && (!Array.isArray(k.kategorien) || !Array.isArray(k.karten))) throw new Error('Die Karteikarten in der Sicherung sind beschädigt.');
  const e = p.daten[SCHLUESSEL.ergebnisse];
  if (e !== undefined && e !== null && !Array.isArray(e)) throw new Error('Die Ergebnisse in der Sicherung sind beschädigt.');
  return p.daten;
}

/** hier: Stand dieses Geräts, dort: Stand aus der Datei. Liefert den neuen Stand und was dazugekommen ist. */
export function zusammenfuehren(hier, dort) {
  const neu = {};
  const zaehler = { karten: 0, kategorien: 0, runden: 0 };

  const kh = hier[SCHLUESSEL.karten], kd = dort[SCHLUESSEL.karten];
  if (kh || kd) {
    const a = kh ?? { kategorien: [], karten: [] }, b = kd ?? { kategorien: [], karten: [] };
    const kategorien = nachId(a.kategorien), karten = nachId(a.karten);
    for (const c of b.kategorien) { if (!kategorien.has(c.id)) zaehler.kategorien++; kategorien.set(c.id, c); }
    for (const c of b.karten) { if (!karten.has(c.id)) zaehler.karten++; karten.set(c.id, c); }
    neu[SCHLUESSEL.karten] = { ...b, ...a, kategorien: [...kategorien.values()], karten: [...karten.values()] };
  }

  const eh = hier[SCHLUESSEL.ergebnisse] ?? [], ed = dort[SCHLUESSEL.ergebnisse] ?? [];
  if (eh.length || ed.length) {
    const runden = nachId(eh, rundenId);
    for (const r of ed) {
      const id = rundenId(r);
      if (!runden.has(id)) zaehler.runden++;
      runden.set(id, { ...runden.get(id), ...r }); // so bleibt auch ein Rekordname erhalten
    }
    neu[SCHLUESSEL.ergebnisse] = [...runden.values()].sort((x, y) => x.zeitpunkt - y.zeitpunkt).slice(-MAX_ERGEBNISSE);
  }

  const vereint = (schluessel, hierGewinnt = false) => {
    const h = hier[schluessel], d = dort[schluessel];
    if (!istObjekt(h) && !istObjekt(d)) return;
    neu[schluessel] = hierGewinnt ? { ...d, ...h } : { ...h, ...d };
  };
  vereint(SCHLUESSEL.notizen);
  vereint(SCHLUESSEL.schwaechen);
  vereint(SCHLUESSEL.raetsel, true); // beim Rätsel des Tages zählt der erste Versuch, also der schon vorhandene

  const gh = hier[SCHLUESSEL.einfuehrung], gd = dort[SCHLUESSEL.einfuehrung];
  if (Array.isArray(gh) || Array.isArray(gd)) neu[SCHLUESSEL.einfuehrung] = [...new Set([...(gh ?? []), ...(gd ?? [])])];

  return { daten: neu, zaehler };
}
