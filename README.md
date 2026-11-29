# Projekt-Fragebogen für Website-Anfragen

Ein kleiner interaktiver Fragebogen, mit dem Kundinnen und Kunden ihr Website-Projekt beschreiben können: Was soll entstehen, welche Ziele gibt es, welche Seiten und Funktionen werden gebraucht, was ist an Inhalten schon da, und wie sehen Zeitrahmen und Budget aus.

- Reines HTML, CSS und JavaScript – kein Build, keine Abhängigkeiten, keine Fremddienste, keine Cookies
- Antworten bleiben im Browser (localStorage), bis sie am Ende selbst abgeschickt werden
- Übersicht mit „Ändern“ je Abschnitt, Versand per E-Mail-Programm, als Text kopieren, als Datei speichern (Markdown) oder drucken
- Bedingte Fragen (z. B. alte Adresse nur bei einer Neuauflage, Sprachen nur bei Mehrsprachigkeit)
- Seitenplaner: Vorschläge antippen, eigene Seiten ergänzen, je Seite eine kurze Notiz
- Tastatur- und Screenreader-tauglich, für Handys optimiert

## Anpassen

| Datei | Inhalt |
| --- | --- |
| `config.js` | Name, Empfängeradresse, optionaler Versand-Endpunkt, Links zu Impressum/Datenschutz, Farben |
| `fragen.js` | Alle Abschnitte und Fragen – Texte und Antwortmöglichkeiten frei änderbar |
| `stil.css` | Gestaltung |
| `app.js` | Logik (muss normalerweise nicht angefasst werden) |

### Versand

Ohne weitere Einrichtung öffnet „Anfrage senden“ das E-Mail-Programm mit der fertig ausgefüllten Anfrage an `empfaenger`.

Wer die Antworten direkt empfangen möchte, trägt unter `endpunkt` eine eigene Adresse ein. Dorthin geht ein `POST` mit JSON:

```json
{ "betreff": "Projektanfrage …", "text": "# Projektanfrage … (Markdown)", "antworten": { … }, "gesendet": "2026-11-29T10:00:00.000Z" }
```

## Lokal ansehen

```sh
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen. Für GitHub Pages reicht es, Pages für den Hauptzweig zu aktivieren.

## Lizenz

Code: MIT, siehe `LICENSE`. Die Schrift Schibsted Grotesk steht unter der SIL Open Font License (`schrift/schibsted-grotesk-OFL.txt`).
