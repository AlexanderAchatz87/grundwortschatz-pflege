import { Fragment, type ReactNode } from 'react';

/** Minimale Auszeichnung: **fett**, *kursiv*. */
export function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((teil, i) => {
    if (teil.startsWith('**') && teil.length > 4) return <strong key={i}>{teil.slice(2, -2)}</strong>;
    if (teil.startsWith('*') && teil.length > 2) return <em key={i}>{teil.slice(1, -1)}</em>;
    return <Fragment key={i}>{teil}</Fragment>;
  });
}

/** Absätze durch Leerzeile; Zeilen mit „– “ werden zu Listen, andere Zeilen zu Absätzen. */
export function Text({ text }: { text: string }) {
  const bloecke: ReactNode[] = [];
  text.split(/\n\n/).forEach((absatz, i) => {
    let liste: string[] = [];
    let normal: string[] = [];
    const flush = (k: string) => {
      if (normal.length) bloecke.push(<p key={k + 'p'}>{normal.flatMap((z, j) => (j ? [<br key={j} />, ...inline(z)] : inline(z)))}</p>);
      if (liste.length) bloecke.push(<ul key={k + 'u'}>{liste.map((z, j) => <li key={j}>{inline(z)}</li>)}</ul>);
      normal = []; liste = [];
    };
    absatz.split('\n').forEach((z, j) => {
      if (z.startsWith('– ')) {
        if (normal.length) flush(`${i}-${j}`);
        liste.push(z.slice(2));
      } else {
        if (liste.length) flush(`${i}-${j}`);
        normal.push(z);
      }
    });
    flush(`${i}-e`);
  });
  return <>{bloecke}</>;
}
