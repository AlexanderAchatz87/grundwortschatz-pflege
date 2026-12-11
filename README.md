# Grundwortschatz Pflege – Deutsch im Pflegealltag in Österreich

E-Learning für Pflegekräfte in Österreich, deren Muttersprache nicht Deutsch ist, zum Beispiel aus der Slowakei, aus Ungarn oder Rumänien.
Sprachniveau **A2**, Erklärungen in der Du-Form, alle Gespräche mit Patientinnen und Patienten in der Sie-Form.
Durchgängige Geschichte: Pflegerin **Ilona** aus Győr beginnt im Pflegeheim **Haus Lindenhof** (fiktiv, Niederösterreich) und betreut **Frau Huber**.

Läuft im Browser am Desktop und am Handy und lässt sich als App installieren (danach auch offline). Kein Login, keine Datenübertragung.

**Stand:** Kapitel 1 *Mit Patienten sprechen* ist als Demokapitel ausgearbeitet.

## Funktionen

- **Hilfssprache** Slowakisch, Ungarisch oder Rumänisch (oder nur Deutsch), jederzeit umschaltbar
- **Vorlesen** von Wörtern, Beispielsätzen, Dialogen und Hörverstehens-Aufgaben über die Sprachausgabe des Browsers; bevorzugt österreichisches Deutsch, auch langsam (🐢)
- **Artikelfarben:** der = blau, die = rot, das = grün
- **Österreichisches Deutsch und Dialekt:** Patschen, Tuchent, Polster, „Mir is ned guat“ …
- **Wortschatz-Wiederholung** mit wachsenden Abständen und **Wörterbuch** mit Suche in allen Sprachen
- **Gesprächssimulation:** Entscheidungen wirken kapitelübergreifend auf *Vertrauen*, *Verständigung* und *Sicherheit*
- **Rollenspiel mit KI:** Die App erzeugt einen Auftrag. Damit spielt das eigene KI-Tool (ChatGPT, Claude, Gemini, Copilot …) die Patientin, auch im Sprachmodus und mit Dialekt in drei Stufen. Das Feedback kommt in einfachem Deutsch und auf Wunsch übersetzt. Die `ERGEBNIS:`-Zeile wird in die App übernommen.
- **Dolmetscher** (`#/dolmetscher`) zwischen Deutsch und Slowakisch, Ungarisch oder Rumänisch:
  - **Satzbuch:** 47 feste Sätze in 7 Bereichen (Begrüßen, Schmerzen, Pflege, Essen/Toilette, Notfall, Angehörige, „Die Patientin sagt“ mit Dialekt und Warnzeichen). Suche in beiden Sprachen, auch per Sprache. Vorlesen auf Deutsch und **Zeigen**: der Satz bildschirmfüllend groß, etwa bei Schwerhörigkeit. Funktioniert offline, ohne Datenübertragung.
  - **Frei sprechen:** Mikrofon (Spracherkennung des Browsers) oder Tippen, für beide Seiten (Pflegekraft und Patientin). Die Übersetzung läuft **auf dem Gerät** über die Translator API von Chrome (derzeit Chrome am Computer), mit Rückübersetzung zur Kontrolle, automatischem Vorlesen und Zeigen. Wo das nicht geht: passende Sätze aus dem Satzbuch und ein Link zum Google Übersetzer mit Datenschutz-Hinweis. Der Verlauf wird nicht gespeichert.
  - Hinweis in der App: nur für einfache Alltagsgespräche, nicht für Aufklärung, Einwilligung, Diagnosen oder Medikamente.
- **Notfall-Spickzettel** zum Ausdrucken: Notrufnummern, die 5 W, Sätze für den Notruf, Felder für hausinterne Nummern
- **Punkte, Lernserie, Abzeichen** und eine **Teilnahmebestätigung** zum Drucken

## Aufbau eines Kapitels

1. **Situation**: Ausgangslage im Haus Lindenhof, Lernziel
2. **Wörter**: Lernkarten mit Bild, Artikel, Mehrzahl, Aussprache, Beispiel, Österreich-Hinweis und Übersetzung
3. **Lernen**: kurze Abschnitte mit Tabellen, „So kannst du sagen“, Merke- und Vorsicht-Kästen
4. **Sätze**: Lernkarten „Situation → was du sagst“
5. **Üben**: Runden mit 10 Aufgaben (7 aus dem Pool, 3 aus den Wortdaten erzeugt)
6. **Gespräch**: Simulation mit Frau Huber
7. **Rollenspiel** mit KI
8. **Test**: 12 Aufgaben (8 aus dem Pool, 4 Wortaufgaben), bestanden ab 80 %

## Kursplan

1 Mit Patienten sprechen · 2 Körper, Schmerz und Ausscheidung · 3 Medizinische Grundbegriffe · 4 Notfall ·
5 Dokumentation und Dienstübergabe · 6 Empathie und Angehörigengespräche · 7 Medizinische Einrichtungen ·
8 Hilfsdienste und soziale Unterstützung · 9 Rechtlicher Rahmen der Pflege · 10 Alltag im Team

## Entwickeln

Voraussetzung: [Node.js](https://nodejs.org) ab Version 20.

```bash
npm install
npm run dev
```

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver (http://localhost:5176) |
| `npm run check-content` | Inhalte prüfen (Lösungen, IDs, Übersetzungen, Entscheidungen, 200 erzeugte Tests je Kapitel und Sprache) |
| `npm run build` | Web-Version nach `dist/` |

## Veröffentlichen

Jeder Push auf `main` baut die Seite automatisch und veröffentlicht sie unter https://alexanderachatz87.github.io/grundwortschatz-pflege/
(Workflow `.github/workflows/pages.yml`). Einmalig nötig: im Repository unter **Settings → Pages → Source** „GitHub Actions“ wählen.

## Inhalte bearbeiten

| Pfad | Inhalt |
|---|---|
| `src/content/kurs.ts` | Kursplan (10 Kapitel) und Praxisfall |
| `src/content/kapitelNN.ts` | Wörter, Abschnitte, Sätze, Übungen, Entscheidungen, Rollenspiele und Test eines Kapitels |
| `src/lib/generatoren.ts` | Wortaufgaben (Artikel, Bild, Hören, Schreiben, Übersetzen) |
| `src/lib/rollenspiel.ts` | KI-Auftrag, Bewertungsraster, Auslesen der ERGEBNIS-Zeile |
| `src/components/Notfall.tsx` | Notrufnummern und Spickzettel |
| `src/content/satzbuch.ts` | Sätze des Dolmetschers (DE, SK, HU, RO) |
| `src/lib/dolmetscher.ts` | Spracherkennung, Übersetzung auf dem Gerät, Google-Link |

Neues Kapitel: `src/content/kapitelNN.ts` nach dem Muster von Kapitel 1 anlegen, in `kurs.ts` bei `INHALTE` eintragen und `npm run check-content` ausführen.

## Vor dem Einsatz prüfen

- **Übersetzungen** (SK, HU, RO) in Wortschatz und Satzbuch sind ein Entwurf und müssen muttersprachlich geprüft werden.
- **Notrufnummern** und Hinweise auf dem Spickzettel vor dem Ausdrucken prüfen. Angaben in `[eckigen Klammern]` ergänzt die Einrichtung.
- **Datenschutz Dolmetscher:** Spracherkennung schickt Audio an Google (Chrome) bzw. Apple (Safari); der Google-Link schickt Text an Google. Mit der Einrichtung bzw. Datenschutzbeauftragten abklären, ob und wie das im Dienst genutzt werden darf.
- Rechtliche und fachliche Aussagen sind für A2 vereinfacht und sollten von einer Pflegefachperson geprüft werden.

## Rechte

Inhalte und Fallgeschichte: Alexander Achatz BA MA, Achatz Strategie Consulting. Alle Rechte vorbehalten.
Schriften: Lexend und Atkinson Hyperlegible Next (SIL Open Font License), lokal eingebunden, ohne Verbindung zu Google Fonts.
