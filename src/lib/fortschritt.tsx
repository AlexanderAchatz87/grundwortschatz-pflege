import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { RollenErgebnis, SchrittId, Sprache, Stand } from '../types';
import { bewerten, neueKarte } from './srs';

const SCHLUESSEL = 'grundwortschatz-pflege-stand';
export const BESTEHEN = 80;

const leer = (): Stand => ({ v: 1, p: 0, tage: [], k: {}, e: {}, w: {}, sprache: '', langsam: false });

function laden(): Stand {
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    if (roh) {
      const s = JSON.parse(roh) as Stand;
      if (s.v === 1) return { ...leer(), ...s };
    }
  } catch { /* beschädigt oder kein Speicher: neu beginnen */ }
  return leer();
}

export function heute(d = new Date()): string {
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

export const datumText = (iso: string) => {
  const [j, m, t] = iso.split('-');
  return `${t}.${m}.${j}`;
};

/** Tage in Folge bis heute (oder bis gestern, wenn heute noch nicht gelernt wurde). */
export function serie(tage: string[]): number {
  const set = new Set(tage);
  const d = new Date();
  if (!set.has(heute(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(heute(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

interface Kontext {
  stand: Stand;
  punkte: (n: number) => void;
  schrittFertig: (kapitel: number, s: SchrittId) => void;
  testErgebnis: (kapitel: number, prozent: number) => void;
  formulierungenGewusst: (kapitel: number, ids: string[]) => void;
  rollenspielErgebnis: (kapitel: number, r: RollenErgebnis) => void;
  entscheiden: (id: string, option: number) => void;
  entscheidungenLoeschen: (ids: string[]) => void;
  /** Wort in die Wiederholung aufnehmen bzw. bewerten. */
  wortBewerten: (id: string, note: 0 | 1 | 2 | 3) => void;
  spracheWaehlen: (s: Sprache | '') => void;
  langsamSetzen: (l: boolean) => void;
  angaben: (name: string, einrichtung: string) => void;
  zuruecksetzen: () => void;
}

const Ctx = createContext<Kontext | null>(null);

export function FortschrittProvider({ children }: { children: ReactNode }) {
  const [stand, setStand] = useState<Stand>(laden);
  const erst = useRef(true);

  useEffect(() => {
    if (erst.current) { erst.current = false; return; }
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(stand)); } catch { /* privater Modus */ }
  }, [stand]);

  /** Jede Änderung mit Punkten zählt als Lerntag. */
  const aendern = useCallback((f: (s: Stand) => Stand) => setStand((alt) => {
    const neu = f(alt);
    if (neu.p > alt.p && !neu.tage.includes(heute())) return { ...neu, tage: [...neu.tage, heute()].slice(-400) };
    return neu;
  }), []);
  const kap = (s: Stand, n: number) => s.k[n] ?? { s: [] };

  const k: Kontext = {
    stand,
    punkte: (n) => aendern((s) => ({ ...s, p: s.p + n })),
    schrittFertig: (n, schritt) => aendern((s) => {
      const m = kap(s, n);
      if (m.s.includes(schritt)) return s;
      return { ...s, p: s.p + 10, k: { ...s.k, [n]: { ...m, s: [...m.s, schritt] } } };
    }),
    testErgebnis: (n, prozent) => aendern((s) => {
      const m = kap(s, n);
      const bestanden = prozent >= BESTEHEN;
      const neuBestanden = bestanden && (m.t ?? 0) < BESTEHEN;
      const schritte = bestanden && !m.s.includes('test') ? [...m.s, 'test' as const] : m.s;
      return {
        ...s, p: s.p + (neuBestanden ? 50 : 0),
        k: { ...s.k, [n]: { ...m, s: schritte, t: Math.max(m.t ?? 0, prozent), d: m.d ?? (bestanden ? heute() : undefined) } },
      };
    }),
    formulierungenGewusst: (n, ids) => aendern((s) => {
      const m = kap(s, n);
      return { ...s, k: { ...s.k, [n]: { ...m, b: [...new Set([...(m.b ?? []), ...ids])] } } };
    }),
    rollenspielErgebnis: (n, r) => aendern((s) => {
      const m = kap(s, n);
      const schritte = m.s.includes('rollenspiel') ? m.s : [...m.s, 'rollenspiel' as const];
      return { ...s, p: s.p + 15, k: { ...s.k, [n]: { ...m, s: schritte, r: [...(m.r ?? []), r] } } };
    }),
    entscheiden: (id, option) => aendern((s) => (id in s.e ? s : { ...s, e: { ...s.e, [id]: option } })),
    entscheidungenLoeschen: (ids) => aendern((s) => {
      const e = { ...s.e };
      for (const id of ids) delete e[id];
      return { ...s, e };
    }),
    wortBewerten: (id, note) => aendern((s) => ({
      ...s, p: s.p + (note > 0 ? 1 : 0),
      w: { ...s.w, [id]: bewerten(s.w[id] ?? neueKarte(), note) },
    })),
    spracheWaehlen: (sprache) => aendern((s) => ({ ...s, sprache })),
    langsamSetzen: (langsam) => aendern((s) => ({ ...s, langsam })),
    angaben: (name, einrichtung) => aendern((s) => ({ ...s, name, einrichtung })),
    zuruecksetzen: () => aendern(() => leer()),
  };

  return <Ctx.Provider value={k}>{children}</Ctx.Provider>;
}

export function useFortschritt() {
  const k = useContext(Ctx);
  if (!k) throw new Error('FortschrittProvider fehlt');
  return k;
}
