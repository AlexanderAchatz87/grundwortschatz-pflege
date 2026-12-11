export const ganzzahl = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

export function mischen<T>(a: readonly T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export const auswahl = <T,>(a: readonly T[], n: number) => mischen(a).slice(0, n);
export const eines = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
