// Port: Speicher für abgeschlossene Runden aller Spiele.
// Ein Ergebnis hat mindestens: spiel, stufe, wert, kleinerIstBesser, bewertung, zeitpunkt.
export class ErgebnisRepository {
  alle() { throw new Error('nicht implementiert'); }
  speichern(ergebnis) { throw new Error('nicht implementiert'); }
  /** Ergänzt Felder (zum Beispiel den Namen des Rekordhalters) bei der Runde mit diesem Zeitpunkt. */
  aktualisieren(zeitpunkt, felder) { throw new Error('nicht implementiert'); }
}
