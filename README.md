# Mein Ländle

**Vorarlberger verbessern ihr Ländle.** Eine Bürgerkarte für ganz Vorarlberg: Wer in seiner Gemeinde etwas verbessern will, trägt es auf der Karte ein, andere stimmen dafür. Ab 50 Stimmen gibt es ein Video zum Anliegen.

**Live:** [meinlaendle.pages.dev](https://meinlaendle.pages.dev)

## Was es kann

- Karte mit allen **96 Gemeinden** Vorarlbergs, Filter nach Gemeinde oder „Ganz Vorarlberg“
- Anliegen eintragen, abstimmen und melden, 8 Kategorien
- Die Gemeinde wird beim Speichern **auf dem Server** aus dem Ort ermittelt, nicht vom Browser übernommen
- Teilen-Link öffnet direkt das Anliegen, mit „noch X Stimmen bis zum Video“
- Verwaltung für Moderation (ausblenden, freigeben, löschen), geschützt über einen Schlüssel aus der Umgebung
- Start mit 40 echten Anliegen aus öffentlichen Quellen (ORF, VOL, VN, AK, VCÖ, Petitionen)

## Technik

| | |
|---|---|
| **Frontend** | eine HTML-Datei, Karte im Browser |
| **Backend** | Cloudflare Pages Functions (`site/functions/api`) |
| **Datenbank** | Cloudflare D1 (SQLite), Schema in `site/schema.sql` |
| **Schutz** | eine Stimme pro Anschluss (gesalzener IP-Hash), Meldefunktion, Filter (`_filter.js`) |
| **Build** | `build.py` baut aus `mein-laendle.html` die Seite und den Filter |

```
python build.py
cd site && wrangler pages deploy
```

Geheimnisse (Admin-Schlüssel, Salt) liegen nur in der Umgebung von Cloudflare, nicht im Code.

Die Commits sind nach dem Änderungsdatum der Dateien nachgetragen.
