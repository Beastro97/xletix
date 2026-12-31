# Hinweise für Änderungen

- Statische Web-App, GitHub Pages liefert den Zweig `main` aus. Sprache: Deutsch, du.
- `plan.js` Training, `moves.js` Übungen mit Animation, `essen.js` Ernährungsplan und Einkauf, `nahrung.js`/`tabelle.js`/`rechner.js` Kalorienrechner, `bilder.js` Zeichnungen, `index.html` Oberfläche.
- Nach JEDER Änderung `python3 version.py` ausführen, sonst holen sich installierte Apps die neue Fassung nicht. Dann nach `main` übertragen.
- Einträge liegen nur im localStorage unter `xletixplan` (`{S, dirty}`, je Tag `2027-MM-TT` mit `done`, `kg`, `saetze`, `mz` ...). Diesen Schlüssel und bestehende Kürzel von Übungen und Mahlzeiten nie umbenennen. Neue Übung = neues Kürzel.
- Keine persönlichen Daten (Name, Studio, Gewicht) in dieses öffentliche Verzeichnis schreiben.
