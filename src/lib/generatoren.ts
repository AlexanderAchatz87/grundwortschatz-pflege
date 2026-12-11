// Wortschatz-Aufgaben, die automatisch aus den Wortdaten eines Kapitels erzeugt werden.
import type { AufgabeMC, AufgabeText, Aufgabe, Sprache, Wort } from '../types';
import { auswahl, mischen } from './zufall';
import { SPRACHEN } from './sprache';

/** Artikel eines Nomens („der Schmerz“ → „der“); null bei Ausdrücken oder Wörtern nur in der Mehrzahl. */
export function artikel(w: Wort): 'der' | 'die' | 'das' | null {
  if (w.wortart !== 'nomen' || w.plural === 'nur Mehrzahl') return null;
  const m = w.de.match(/^(der|die|das) /);
  return m ? (m[1] as 'der' | 'die' | 'das') : null;
}

/** Wort ohne Artikel: „der Schmerz“ → „Schmerz“. */
export const ohneArtikel = (de: string) => de.replace(/^(der|die|das) /, '');

function falsche(w: Wort, pool: Wort[], n: number, gleicheArt = true): Wort[] {
  const andere = pool.filter((x) => x.id !== w.id && (!gleicheArt || x.wortart === w.wortart));
  const reserve = pool.filter((x) => x.id !== w.id && !andere.includes(x));
  return [...auswahl(andere, n), ...auswahl(reserve, n)].slice(0, n);
}

function mc(id: string, w: Wort, frage: string, richtig: string, falscheTexte: string[], extra: Partial<AufgabeMC> = {}): AufgabeMC {
  const optionen = mischen([richtig, ...falscheTexte]);
  return { id, typ: 'mc', frage, optionen, loesung: optionen.indexOf(richtig), ...extra, erklaerung: extra.erklaerung ?? erklaerung(w) };
}

const erklaerung = (w: Wort) =>
  `**${w.de}**${w.plural && w.plural !== '–' && w.plural !== 'nur Mehrzahl' ? ` · Mehrzahl: ${w.plural}` : ''}${w.formen ? ` · ${w.formen}` : ''} – *${w.beispiel}*`;

export function artikelAufgabe(w: Wort): AufgabeMC | null {
  const a = artikel(w);
  if (!a) return null;
  return {
    id: `w-art-${w.id}`, typ: 'mc', fest: true, bild: w.bild,
    frage: `**der**, **die** oder **das**? – ___ ${ohneArtikel(w.de)}`,
    optionen: ['der', 'die', 'das'], loesung: ['der', 'die', 'das'].indexOf(a),
    erklaerung: `Es heißt **${w.de}**. Tipp: Lerne jedes Nomen immer mit Artikel.`,
  };
}

export function bildAufgabe(w: Wort, pool: Wort[]): AufgabeMC {
  return mc(`w-bild-${w.id}`, w, 'Was passt zum Bild?', w.de, falsche(w, pool, 3).map((x) => x.de), { bild: w.bild });
}

export function hoerAufgabe(w: Wort, pool: Wort[]): AufgabeMC {
  return mc(`w-hoer-${w.id}`, w, 'Hör gut zu: Welches Wort hörst du?', w.de, falsche(w, pool, 3).map((x) => x.de), { hoeren: w.de });
}

export function uebersetzAufgabe(w: Wort, pool: Wort[], s: Sprache): AufgabeMC {
  return mc(`w-ue-${w.id}`, w, `Was heißt **„${w.ue[s]}“** (${SPRACHEN[s].deutsch}) auf Deutsch?`, w.de, falsche(w, pool, 3).map((x) => x.de));
}

export function schreibAufgabe(w: Wort, s: Sprache | ''): AufgabeText {
  return {
    id: `w-schreib-${w.id}`, typ: 'text', bild: w.bild, hoeren: w.de,
    frage: `Hör zu und schreib das Wort${s ? ` (${SPRACHEN[s].kurz}: *${w.ue[s]}*)` : ''}.`,
    loesungen: [w.de, ohneArtikel(w.de)], platzhalter: 'Wort eingeben',
    erklaerung: erklaerung(w),
  };
}

/** Erzeugt n Wortaufgaben zu verschiedenen Wörtern, gemischt aus allen Arten. */
export function wortAufgaben(woerter: Wort[], s: Sprache | '', n: number): Aufgabe[] {
  return auswahl(woerter, n).map((w) => {
    const arten: (() => Aufgabe | null)[] = [
      () => artikelAufgabe(w),
      () => bildAufgabe(w, woerter),
      () => hoerAufgabe(w, woerter),
      () => schreibAufgabe(w, s),
    ];
    if (s) arten.push(() => uebersetzAufgabe(w, woerter, s), () => uebersetzAufgabe(w, woerter, s));
    for (const f of mischen(arten)) { const a = f(); if (a) return a; }
    return bildAufgabe(w, woerter);
  });
}
