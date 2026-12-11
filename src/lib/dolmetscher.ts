// Dolmetscher: Spracherkennung und Übersetzung mit dem, was der Browser selbst mitbringt – ohne eigenen Server.
//
// – Spracherkennung: Web Speech API (Chrome, Edge, Safari). Achtung Datenschutz: Chrome schickt die Aufnahme
//   zur Erkennung an Google, Safari an Apple. Firefox kann es nicht – dort hilft das Mikrofon der Handy-Tastatur.
// – Übersetzung auf dem Gerät: Translator API von Chrome (ab Version 138, derzeit am Computer). Text bleibt auf dem Gerät;
//   das Sprachpaket wird beim ersten Mal geladen.
// – Notlösung: Google Übersetzer in einem neuen Fenster (bewusste Entscheidung der Nutzerin, Datenschutz-Hinweis).
import { LOCALE, type VorleseSprache } from './vorlesen';

type Sprache = VorleseSprache;

/* ---------- Spracherkennung ---------- */

interface ErkennungErgebnis { 0: { transcript: string }; isFinal: boolean }
interface ErkennungEvent { resultIndex: number; results: ArrayLike<ErkennungErgebnis> }
interface Erkennung {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  onresult: ((e: ErkennungEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}
type ErkennungKlasse = new () => Erkennung;

function erkennungsKlasse(): ErkennungKlasse | undefined {
  const w = window as unknown as { SpeechRecognition?: ErkennungKlasse; webkitSpeechRecognition?: ErkennungKlasse };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export const kannHoeren = () => typeof window !== 'undefined' && !!erkennungsKlasse();

export interface HoerRueckruf {
  /** Zwischenergebnis während des Sprechens. */
  zwischen: (text: string) => void;
  /** Endgültiger Text (kann leer sein). */
  fertig: (text: string) => void;
  fehler: (meldung: string) => void;
}

const FEHLER: Record<string, string> = {
  'not-allowed': 'Das Mikrofon ist gesperrt. Bitte erlaube den Zugriff auf das Mikrofon in den Browser-Einstellungen.',
  'service-not-allowed': 'Die Spracherkennung ist in diesem Browser gesperrt.',
  'no-speech': 'Ich habe nichts gehört. Bitte noch einmal – näher am Mikrofon sprechen.',
  'audio-capture': 'Kein Mikrofon gefunden.',
  network: 'Die Spracherkennung braucht eine Internetverbindung.',
  'language-not-supported': 'Diese Sprache kann der Browser leider nicht erkennen.',
};

/** Startet die Spracherkennung. Gibt eine Funktion zum Beenden zurück. */
export function hoeren(sprache: Sprache, r: HoerRueckruf): () => void {
  const K = erkennungsKlasse();
  if (!K) { r.fehler('Dein Browser kann keine Sprache erkennen. Tipp: Tippe ins Textfeld und nutze das Mikrofon deiner Handy-Tastatur.'); return () => {}; }
  const e = new K();
  e.lang = LOCALE[sprache];
  e.interimResults = true;
  e.continuous = false;
  e.maxAlternatives = 1;
  let endgueltig = '';
  let zwischen = '';
  e.onresult = (ev) => {
    zwischen = '';
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const t = ev.results[i][0].transcript;
      if (ev.results[i].isFinal) endgueltig += t; else zwischen += t;
    }
    r.zwischen((endgueltig + ' ' + zwischen).trim());
  };
  e.onerror = (ev) => { if (ev.error !== 'aborted') r.fehler(FEHLER[ev.error] ?? `Spracherkennung: ${ev.error}`); };
  e.onend = () => r.fertig((endgueltig || zwischen).trim());
  try { e.start(); } catch { r.fehler('Die Spracherkennung konnte nicht starten.'); }
  return () => { try { e.stop(); } catch { /* schon beendet */ } };
}

/* ---------- Übersetzung auf dem Gerät (Chrome Translator API) ---------- */

interface UebersetzerInstanz { translate(text: string): Promise<string> }
interface UebersetzerApi {
  availability(o: { sourceLanguage: string; targetLanguage: string }): Promise<'unavailable' | 'downloadable' | 'downloading' | 'available'>;
  create(o: {
    sourceLanguage: string; targetLanguage: string;
    monitor?: (m: EventTarget) => void;
  }): Promise<UebersetzerInstanz>;
}

const api = (): UebersetzerApi | undefined => (globalThis as unknown as { Translator?: UebersetzerApi }).Translator;

export type GeraetStatus = 'nicht-unterstuetzt' | 'nicht-verfuegbar' | 'herunterladen' | 'bereit';

/** Kann dieses Gerät das Sprachpaar selbst übersetzen? */
export async function geraetStatus(von: Sprache, nach: Sprache): Promise<GeraetStatus> {
  const T = api();
  if (!T) return 'nicht-unterstuetzt';
  try {
    // Manche Browser antworten nie – nach 4 Sekunden gilt die Übersetzung auf dem Gerät als nicht verfügbar.
    const a = await Promise.race([
      T.availability({ sourceLanguage: von, targetLanguage: nach }),
      new Promise<'unavailable'>((r) => setTimeout(() => r('unavailable'), 4000)),
    ]);
    return a === 'available' ? 'bereit' : a === 'unavailable' ? 'nicht-verfuegbar' : 'herunterladen';
  } catch { return 'nicht-unterstuetzt'; }
}

const instanzen = new Map<string, Promise<UebersetzerInstanz>>();

/** Übersetzt auf dem Gerät. Beim ersten Mal wird das Sprachpaket geladen (Fortschritt 0–1). */
export async function aufGeraetUebersetzen(text: string, von: Sprache, nach: Sprache, fortschritt?: (anteil: number) => void): Promise<string> {
  const T = api();
  if (!T) throw new Error('Übersetzung auf dem Gerät nicht verfügbar');
  const schluessel = `${von}>${nach}`;
  let p = instanzen.get(schluessel);
  if (!p) {
    p = T.create({
      sourceLanguage: von, targetLanguage: nach,
      monitor: (m) => m.addEventListener('downloadprogress', (ev) => fortschritt?.((ev as unknown as { loaded: number }).loaded)),
    });
    instanzen.set(schluessel, p);
    p.catch(() => instanzen.delete(schluessel));
  }
  return (await p).translate(text);
}

/* ---------- Notlösung: Google Übersetzer ---------- */

export const googleLink = (text: string, von: Sprache, nach: Sprache) =>
  `https://translate.google.com/?sl=${von}&tl=${nach}&text=${encodeURIComponent(text)}&op=translate`;
