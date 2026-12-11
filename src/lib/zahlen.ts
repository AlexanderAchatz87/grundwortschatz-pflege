// Zahlen lesen und schreiben im österreichischen/deutschen Format.

/** Liest „0,89“, „-6.000 €“, „−6000“, „202 500“, „13 Wochen“. Liefert null, wenn keine Zahl erkennbar ist. */
export function zahlLesen(eingabe: string): number | null {
  let s = eingabe.trim().replace(/[−–]/g, '-').replace(/[€%a-zA-ZäöüÄÖÜß\s ]/g, '');
  if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  if (!/^-?\d*\.?\d+$/.test(s)) return null;
  return Number(s);
}

const fmt = new Map<number, Intl.NumberFormat>();
/** Formatiert mit Tausenderpunkt und Komma, z. B. 202.500 oder 0,89. */
export function zahl(n: number, stellen = 0): string {
  if (!fmt.has(stellen)) fmt.set(stellen, new Intl.NumberFormat('de-AT', { minimumFractionDigits: stellen, maximumFractionDigits: stellen }));
  // de-AT nutzt ein geschütztes Leerzeichen als Tausendertrenner; die Folien verwenden den Punkt.
  return fmt.get(stellen)!.format(n).replace(/[\s\u00a0\u202f]/g, '.');
}

export const euro = (n: number) => `${zahl(n)} €`;

export function runden(n: number, stellen: number): number {
  const f = 10 ** stellen;
  return Math.round(n * f) / f;
}
