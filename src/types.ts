// Datenmodell des Kurses. Inhalte stehen in src/content/kapitelNN.ts.

/** Hilfssprachen für Übersetzungen. */
export type Sprache = 'sk' | 'hu' | 'ro';
export type Uebersetzung = Record<Sprache, string>;

/** Eine Tabelle in einem Lernabschnitt; erste Zeile = Kopfzeile. */
export interface Tabelle {
  kopf: string[];
  zeilen: string[][];
  titel?: string;
  /** Spalte (0-basiert), deren Text einen Vorlese-Knopf bekommt. */
  vorlesen?: number;
}

/** Karte in einem Raster, z. B. „1 · Anklopfen“. */
export interface Karte { titel: string; text: string; dunkel?: boolean }

export interface Abschnitt {
  titel: string;
  /** Fließtext; **fett**, *kursiv*, Absätze mit Leerzeile, Listen mit „– “. */
  text?: string;
  karten?: Karte[];
  /** Karten als Pfeilfolge darstellen (Anklopfen → Begrüßen → …). */
  folge?: boolean;
  tabelle?: Tabelle;
  /** Großes Zitat (dunkle Karte), z. B. was eine Patientin sagt. */
  zitat?: string;
  /** Merksatz im farbigen Kasten. */
  merke?: string;
  /** Bezug zum Praxisfall. */
  fall?: string;
  /** Beispielsätze „So kannst du sagen“ – mit Vorlese-Knopf. */
  saetze?: string[];
  /** Achtung-Kasten: Was du vermeiden solltest. */
  vorsicht?: string;
}

export type Wortart = 'nomen' | 'verb' | 'adjektiv' | 'ausdruck';

/** Ein Wort des Grundwortschatzes. */
export interface Wort {
  id: string;
  /** Nomen mit Artikel: „der Schmerz“. */
  de: string;
  wortart: Wortart;
  /** Mehrzahl mit Artikel: „die Schmerzen“; „–“ wenn es keine gibt. */
  plural?: string;
  /** Wichtige Formen bei Verben: „er hilft – er hat geholfen“. */
  formen?: string;
  /** Bild (Emoji). */
  bild: string;
  /** Beispielsatz aus dem Pflegealltag. */
  beispiel: string;
  /** So hörst du es in Österreich (Austriazismus oder Dialekt). */
  oesterreich?: string;
  ue: Uebersetzung;
}

/** Lernkarte: Situation vorne (Du-Form), passender Satz hinten (Sie-Form zum Patienten). */
export interface Formulierung { id: string; vorne: string; hinten: string; warum?: string }

interface AufgabeBasis {
  id: string;
  frage: string;
  /** Zusatz unter der Frage, z. B. ein Zitat (Fließtext-Format). */
  angabe?: string;
  tabelle?: Tabelle;
  /** Text, der vorgelesen wird (Hörverstehen). Wird nicht angezeigt. */
  hoeren?: string;
  /** Großes Bild (Emoji) über der Frage. */
  bild?: string;
  erklaerung?: string;
}
export interface AufgabeMC extends AufgabeBasis { typ: 'mc'; optionen: string[]; loesung: number; fest?: boolean }
/** Mehrfachauswahl: alle richtigen Optionen müssen gewählt werden. */
export interface AufgabeMehrfach extends AufgabeBasis { typ: 'mehrfach'; optionen: string[]; loesungen: number[] }
export interface AufgabeText extends AufgabeBasis { typ: 'text'; loesungen: string[]; platzhalter?: string }
/** Zahl; Toleranz absolut. */
export interface AufgabeZahl extends AufgabeBasis { typ: 'zahl'; loesung: number; toleranz?: number; einheit?: string; platzhalter?: string }
export interface AufgabeZuordnen extends AufgabeBasis { typ: 'zuordnen'; paare: [string, string][] }
/** Elemente in Kategorien einsortieren. */
export interface AufgabeKategorien extends AufgabeBasis { typ: 'kategorien'; kategorien: string[]; elemente: [string, number][] }
/** Elemente in die richtige Reihenfolge bringen (angegeben in richtiger Reihenfolge). */
export interface AufgabeReihenfolge extends AufgabeBasis { typ: 'reihenfolge'; elemente: string[] }

export type Aufgabe =
  | AufgabeMC | AufgabeMehrfach | AufgabeText | AufgabeZahl
  | AufgabeZuordnen | AufgabeKategorien | AufgabeReihenfolge;

/** Wirkung einer Gesprächsentscheidung in Punkten. */
export interface Wirkung { vertrauen: number; verstaendigung: number; sicherheit: number }
export interface Option { text: string; wirkung: Wirkung; bewertung: 'gut' | 'mittel' | 'schlecht'; rueckmeldung: string }
export interface Entscheidung {
  id: string;
  /** Ort und Zeitpunkt im Fall, z. B. „7:10 Uhr · Zimmer 12“. */
  zeitpunkt: string;
  titel: string;
  situation: string;
  /** Was die Patientin wörtlich sagt (wird vorgelesen). */
  patient?: string;
  /** Bedeutung auf Hochdeutsch, wenn die Patientin Dialekt spricht. Wird nach der Antwort gezeigt. */
  bedeutung?: string;
  optionen: Option[];
}

/** Rollenspiel mit einer KI: die KI spielt die Patientin oder Angehörige. */
export interface Rollenspiel {
  id: string;
  titel: string;
  kurz: string;
  /** Wer spricht: Name, Situation, Persönlichkeit – für die KI. */
  person: string;
  situation: string;
  /** Was die KI im Gespräch einbringen soll (in dieser Reihenfolge). */
  ablauf: string[];
  /** Was die Lernenden erreichen sollen. */
  ziel: string;
  /** Hilfreiche Sätze, die die Lernenden vorab sehen. */
  hilfen: string[];
}

export interface Kapitel {
  nummer: number;
  titel: string;
  kurz: string;
  lernergebnis: string;
  fall: { titel: string; text: string; auftrag: string };
  woerter: Wort[];
  abschnitte: Abschnitt[];
  formulierungen: Formulierung[];
  uebungen: Aufgabe[];
  entscheidungen: Entscheidung[];
  rollenspiele: Rollenspiel[];
  /** Erzeugt einen neuen Kapiteltest (feste + aus den Wörtern erzeugte Aufgaben). */
  test: (sprache: Sprache | '') => Aufgabe[];
}

export type SchrittId = 'fall' | 'woerter' | 'lernen' | 'saetze' | 'ueben' | 'gespraech' | 'rollenspiel' | 'test';

/** Ergebnis eines KI-Rollenspiels: Stufen 0–4 je Dimension. */
export interface RollenErgebnis { id: string; stufen: number[]; datum: string }

/** Karteikarte im Wiederholungsplan (vereinfachtes SM-2). */
export interface WortKarte { faellig: number; intervall: number; leichtigkeit: number; wiederholungen: number }

/**
 * s = erledigte Schritte, t = bestes Testergebnis in %, d = Datum des ersten bestandenen Tests,
 * b = gewusste Formulierungen, r = Rollenspiel-Ergebnisse
 */
export interface KapitelStand { s: SchrittId[]; t?: number; d?: string; b?: string[]; r?: RollenErgebnis[] }

export interface Stand {
  v: 1;
  /** Punkte */
  p: number;
  /** Lerntage (JJJJ-MM-TT) für die Lernserie. */
  tage: string[];
  k: Record<number, KapitelStand>;
  /** Gesprächsentscheidungen: Entscheidungs-ID → gewählte Option. */
  e: Record<string, number>;
  /** Wortschatz-Wiederholung: Wort-ID → Karte. */
  w: Record<string, WortKarte>;
  /** Hilfssprache ('' = keine Übersetzung). */
  sprache: Sprache | '';
  /** Vorlesen langsamer. */
  langsam: boolean;
  /** Angaben für die Teilnahmebestätigung. */
  name?: string;
  einrichtung?: string;
}
