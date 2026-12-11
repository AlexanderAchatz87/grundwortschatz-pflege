import { zahlLesen } from './zahlen';

/** Für Textvergleiche: Kleinschreibung, ohne Satzzeichen, Bindestriche und Artikel. */
export function normalisieren(s: string): string {
  return s
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/[„“"'.,;:!?()\-–/]/g, ' ')
    .replace(/\b(der|die|das|ein|eine|einen)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Textantwort prüfen; kleine Tippfehler (1 Zeichen ab 5 Buchstaben, 2 ab 10) werden toleriert. */
export function textPruefen(eingabe: string, loesungen: string[]): 'richtig' | 'fast' | 'falsch' {
  const e = normalisieren(eingabe);
  if (!e) return 'falsch';
  let fast = false;
  for (const l of loesungen) {
    const n = normalisieren(l);
    if (n === e) return 'richtig';
    const tol = n.length >= 10 ? 2 : n.length >= 5 ? 1 : 0;
    if (levenshtein(n, e) <= tol) fast = true;
  }
  return fast ? 'fast' : 'falsch';
}

export function zahlPruefen(eingabe: string, loesung: number, toleranz = 0): boolean {
  const z = zahlLesen(eingabe);
  return z !== null && Math.abs(z - loesung) <= toleranz + 1e-9;
}
