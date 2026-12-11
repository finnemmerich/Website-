# Webseite Finn Emmerich

Statische Webseite aus HTML, CSS und etwas JavaScript, gehostet mit GitHub Pages.

## Aufbau

| Datei | Seite |
|---|---|
| `index.html` | Startseite |
| `projects.html` | Übersicht der Projekte |
| `project-toka.html`, `project-eastbound.html` | einzelne Projekte (Vorlage für weitere) |
| `portraits.html` | Porträts |
| `journal.html` | Journal |
| `about.html` | About |
| `imprint.html` | Impressum und Datenschutz |
| `css/style.css` | Gestaltung (Farben, Abstände, Schriften) |
| `js/site.js` | Hell/Dunkel, Datum, Bildansicht |
| `images/` | alle Fotos |
| `fonts/` | Schriften (Instrument Sans, Geist Mono – SIL Open Font License) |

## Bild hinzufügen

1. Bild vorher verkleinern: etwa 2000 px an der langen Seite, als JPG, möglichst unter 500 KB.
2. Dateiname klein, ohne Leerzeichen und Umlaute, z. B. `demo-hannover-01.jpg`.
3. Auf GitHub in den Ordner `images/` gehen → „Add file“ → „Upload files“.
4. In der passenden HTML-Datei einen vorhandenen Bild-Block kopieren und anpassen:
   - `src` = Dateiname
   - `width` / `height` = Pixelmaße des Bildes
   - `alt` = kurze Bildbeschreibung
   - Titel in der Bildunterschrift

## Position und Größe eines Bildes

Jedes Bild hat im HTML eine Zeile wie `style="--at:5; --w:8"`:

- `--at` = in welcher Spalte das Bild beginnt (1 bis 12, auf Projektseiten 1 bis 8)
- `--w` = wie viele Spalten das Bild breit ist
- `--mt` = optionaler Abstand nach oben, z. B. `--mt:8vw`

Bilder, deren Spalten sich nicht überschneiden, stehen nebeneinander. Am Handy stehen alle Bilder untereinander.

## Platzhalter

Alle Stellen mit `xy` durch echte Angaben ersetzen (About, Impressum, Projekttexte, Journal). Die Bildtitel sind Beispiele.
