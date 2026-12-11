// Wiederholungsplan für Wörter: vereinfachtes SM-2-Verfahren (wie im Lateinkurs).
import type { WortKarte } from '../types';

const TAG = 24 * 60 * 60 * 1000;

export function neueKarte(jetzt = Date.now()): WortKarte {
  return { faellig: jetzt, intervall: 0, leichtigkeit: 2.5, wiederholungen: 0 };
}

/** Bewertung: 0 = noch nicht, 1 = schwer, 2 = gewusst, 3 = leicht. */
export function bewerten(k: WortKarte, note: 0 | 1 | 2 | 3, jetzt = Date.now()): WortKarte {
  let { intervall, leichtigkeit, wiederholungen } = k;
  if (note === 0) return { faellig: jetzt + 10 * 60 * 1000, intervall: 0, leichtigkeit: Math.max(1.3, leichtigkeit - 0.2), wiederholungen: 0 };
  if (note === 1) {
    intervall = Math.max(1, intervall * 1.2);
    leichtigkeit = Math.max(1.3, leichtigkeit - 0.15);
  } else {
    if (wiederholungen === 0) intervall = 1;
    else if (wiederholungen === 1) intervall = 3;
    else intervall = intervall * leichtigkeit;
    if (note === 3) { intervall *= 1.3; leichtigkeit += 0.15; }
  }
  intervall = Math.round(intervall * 10) / 10;
  return { faellig: jetzt + intervall * TAG, intervall, leichtigkeit, wiederholungen: wiederholungen + 1 };
}

export function vorschau(k: WortKarte, note: 0 | 1 | 2 | 3): string {
  if (note === 0) return '10 Min.';
  const t = bewerten(k, note).intervall;
  return t < 1.5 ? '1 Tag' : `${Math.round(t)} Tage`;
}

/** „Sitzt“: ab drei erfolgreichen Wiederholungen in Folge. */
export const sitzt = (k?: WortKarte) => !!k && k.wiederholungen >= 3;
