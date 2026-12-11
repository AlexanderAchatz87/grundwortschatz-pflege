import { useEffect, useMemo, useState } from 'react';
import type {
  Aufgabe, AufgabeKategorien, AufgabeMC, AufgabeMehrfach, AufgabeReihenfolge, AufgabeText, AufgabeZahl, AufgabeZuordnen, Tabelle,
} from '../../types';
import { inline, Text } from '../../lib/format';
import { mischen } from '../../lib/zufall';
import { textPruefen, zahlPruefen } from '../../lib/pruefen';
import { zahl } from '../../lib/zahlen';
import { Vorlesen } from '../Vorlesen';

export interface Antwort { ok: boolean; text: string; hinweis?: string; loesung?: string }
interface P<T> { a: T; beantwortet: Antwort | null; onAntwort: (x: Antwort) => void }

/** Optionen mischen (außer bei fester Reihenfolge) und Lösung mitführen. */
export function vorbereiten(a: Aufgabe): Aufgabe {
  if (a.typ === 'mc' && !a.fest) {
    const idx = mischen(a.optionen.map((_, i) => i));
    return { ...a, optionen: idx.map((i) => a.optionen[i]), loesung: idx.indexOf(a.loesung) };
  }
  if (a.typ === 'mehrfach') {
    const idx = mischen(a.optionen.map((_, i) => i));
    return { ...a, optionen: idx.map((i) => a.optionen[i]), loesungen: a.loesungen.map((l) => idx.indexOf(l)) };
  }
  return a;
}

export function TabelleAnzeige({ t, klein }: { t: Tabelle; klein?: boolean }) {
  return (
    <div className="tabelle-rahmen">
      <table className={'tabelle' + (klein ? ' klein' : '')}>
        {t.titel && <caption>{t.titel}</caption>}
        <thead><tr>{t.kopf.map((k, i) => <th key={i}>{k}</th>)}</tr></thead>
        <tbody>{t.zeilen.map((z, i) => <tr key={i}>{z.map((c, j) => <td key={j}>{inline(c)}{t.vorlesen === j && <> <Vorlesen text={c} /></>}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function AufgabeAnzeige(p: P<Aufgabe>) {
  const { a } = p;
  return (
    <div className="aufgabe">
      {a.bild && <div className="aufgabe-bild" aria-hidden>{a.bild}</div>}
      <p className="frage">{inline(a.frage)}</p>
      {a.hoeren && <Vorlesen text={a.hoeren} gross automatisch />}
      {a.angabe && <div className="angabe"><Text text={a.angabe} /></div>}
      {a.tabelle && <TabelleAnzeige t={a.tabelle} klein />}
      {a.typ === 'mc' && <MC {...p} a={a} />}
      {a.typ === 'mehrfach' && <Mehrfach {...p} a={a} />}
      {a.typ === 'text' && <TextEingabe {...p} a={a} />}
      {a.typ === 'zahl' && <ZahlEingabe {...p} a={a} />}
      {a.typ === 'zuordnen' && <Zuordnen {...p} a={a} />}
      {a.typ === 'kategorien' && <Kategorien {...p} a={a} />}
      {a.typ === 'reihenfolge' && <Reihenfolge {...p} a={a} />}
    </div>
  );
}

function MC({ a, beantwortet, onAntwort }: P<AufgabeMC>) {
  const [wahl, setWahl] = useState<number | null>(null);
  const waehlen = (i: number) => {
    if (beantwortet) return;
    setWahl(i);
    onAntwort({ ok: i === a.loesung, text: a.optionen[i], loesung: a.optionen[a.loesung] });
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      const n = Number(e.key);
      if (n >= 1 && n <= a.optionen.length) waehlen(n - 1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  return (
    <div className="optionen">
      {a.optionen.map((o, i) => {
        let k = 'option';
        if (beantwortet && i === a.loesung) k += ' richtig';
        else if (beantwortet && i === wahl) k += ' falsch';
        return (
          <button key={i} className={k} disabled={!!beantwortet} onClick={() => waehlen(i)}>
            <span className="taste">{i + 1}</span><span>{o}</span>
          </button>
        );
      })}
    </div>
  );
}

function Mehrfach({ a, beantwortet, onAntwort }: P<AufgabeMehrfach>) {
  const [wahl, setWahl] = useState<Set<number>>(new Set());
  const umschalten = (i: number) => {
    if (beantwortet) return;
    const n = new Set(wahl);
    if (n.has(i)) n.delete(i); else n.add(i);
    setWahl(n);
  };
  const pruefen = () => {
    const ok = wahl.size === a.loesungen.length && a.loesungen.every((l) => wahl.has(l));
    onAntwort({ ok, text: [...wahl].map((i) => a.optionen[i]).join('; '), loesung: a.loesungen.map((l) => a.optionen[l]).join('; ') });
  };
  return (
    <>
      <div className="optionen eine-spalte">
        {a.optionen.map((o, i) => {
          let k = 'option';
          if (wahl.has(i)) k += ' aktiv';
          if (beantwortet) k += a.loesungen.includes(i) ? (wahl.has(i) ? ' richtig' : ' fehlt') : wahl.has(i) ? ' falsch' : '';
          return (
            <button key={i} className={k} disabled={!!beantwortet} onClick={() => umschalten(i)} aria-pressed={wahl.has(i)}>
              <span className="kaestchen">{wahl.has(i) ? '✓' : ''}</span><span>{o}</span>
            </button>
          );
        })}
      </div>
      {!beantwortet && <div className="knopf-reihe"><button className="knopf primaer" disabled={!wahl.size} onClick={pruefen}>Prüfen</button></div>}
    </>
  );
}

function EingabeZeile({ platzhalter, einheit, beantwortet, klasse, onPruefen }: {
  platzhalter?: string; einheit?: string; beantwortet: Antwort | null; klasse: string; onPruefen: (w: string) => void;
}) {
  const [wert, setWert] = useState('');
  return (
    <form className="eingabe-zeile" onSubmit={(e) => { e.preventDefault(); if (!beantwortet && wert.trim()) onPruefen(wert); }}>
      <input
        className={'eingabe ' + klasse} value={wert} autoFocus readOnly={!!beantwortet} inputMode={einheit !== undefined ? 'decimal' : undefined}
        placeholder={platzhalter ?? 'Deine Antwort'} onChange={(e) => setWert(e.target.value)} autoComplete="off" spellCheck={false}
      />
      {einheit && <span className="einheit">{einheit}</span>}
      {!beantwortet && <button className="knopf primaer" disabled={!wert.trim()}>Prüfen</button>}
    </form>
  );
}

function TextEingabe({ a, beantwortet, onAntwort }: P<AufgabeText>) {
  return (
    <EingabeZeile
      platzhalter={a.platzhalter} beantwortet={beantwortet}
      klasse={beantwortet ? (beantwortet.ok ? 'richtig' : 'falsch') : ''}
      onPruefen={(w) => {
        const r = textPruefen(w, a.loesungen);
        onAntwort({ ok: r !== 'falsch', text: w, hinweis: r === 'fast' ? `Fast richtig geschrieben: ${a.loesungen[0]}` : undefined, loesung: a.loesungen[0] });
      }}
    />
  );
}

function ZahlEingabe({ a, beantwortet, onAntwort }: P<AufgabeZahl>) {
  const stellen = Number.isInteger(a.loesung) ? 0 : String(a.loesung).split('.')[1].length;
  return (
    <EingabeZeile
      platzhalter={a.platzhalter ?? 'Zahl eingeben'} einheit={a.einheit ?? ''} beantwortet={beantwortet}
      klasse={beantwortet ? (beantwortet.ok ? 'richtig' : 'falsch') : ''}
      onPruefen={(w) => onAntwort({ ok: zahlPruefen(w, a.loesung, a.toleranz), text: w, loesung: `${zahl(a.loesung, stellen)}${a.einheit ? ' ' + a.einheit : ''}` })}
    />
  );
}

function Zuordnen({ a, beantwortet, onAntwort }: P<AufgabeZuordnen>) {
  const rechts = useMemo(() => mischen(a.paare.map((_, i) => i)), [a]);
  const [links, setLinks] = useState<number | null>(null);
  const [fertig, setFertig] = useState<Set<number>>(new Set());
  const [fehler, setFehler] = useState(0);
  const [blitz, setBlitz] = useState<number | null>(null);

  const rechtsKlick = (i: number) => {
    if (links === null || beantwortet) return;
    if (i === links) {
      const n = new Set(fertig).add(i);
      setFertig(n);
      setLinks(null);
      if (n.size === a.paare.length)
        onAntwort({ ok: fehler === 0, text: fehler ? `${fehler} Fehlversuch(e)` : 'alle richtig', hinweis: fehler ? `Alle Paare gefunden, aber mit ${fehler} Fehlversuch(en).` : undefined });
    } else {
      setFehler((f) => f + 1);
      setBlitz(i);
      setTimeout(() => setBlitz(null), 450);
    }
  };
  return (
    <div className="zuordnen">
      <div className="spalte">
        {a.paare.map(([l], i) => (
          <button key={i} className={'option' + (fertig.has(i) ? ' richtig' : links === i ? ' aktiv' : '')} disabled={fertig.has(i) || !!beantwortet} onClick={() => setLinks(i)}>{l}</button>
        ))}
      </div>
      <div className="spalte">
        {rechts.map((i) => (
          <button key={i} className={'option' + (fertig.has(i) ? ' richtig' : blitz === i ? ' falsch' : '')} disabled={fertig.has(i) || !!beantwortet} onClick={() => rechtsKlick(i)}>{a.paare[i][1]}</button>
        ))}
      </div>
    </div>
  );
}

function Kategorien({ a, beantwortet, onAntwort }: P<AufgabeKategorien>) {
  const elemente = useMemo(() => mischen(a.elemente), [a]);
  const [wahl, setWahl] = useState<Record<number, number>>({});
  const alle = elemente.every((_, i) => wahl[i] !== undefined);
  const pruefen = () => {
    const falsch = elemente.filter(([, k], i) => wahl[i] !== k).length;
    onAntwort({ ok: falsch === 0, text: elemente.map(([e], i) => `${e}→${a.kategorien[wahl[i]]}`).join('; '), hinweis: falsch ? `${falsch} von ${elemente.length} falsch eingeordnet – die richtigen Kategorien sind markiert.` : undefined });
  };
  return (
    <>
      <div className="kategorien">
        {elemente.map(([e, k], i) => (
          <div key={i} className={'kat-zeile' + (beantwortet ? (wahl[i] === k ? ' richtig' : ' falsch') : '')}>
            <span className="kat-element">{e}</span>
            <div className="kat-wahl">
              {a.kategorien.map((kat, j) => {
                let c = 'chip-knopf';
                if (wahl[i] === j) c += ' aktiv';
                if (beantwortet && j === k) c += ' loesung';
                return <button key={j} className={c} disabled={!!beantwortet} onClick={() => setWahl({ ...wahl, [i]: j })}>{kat}</button>;
              })}
            </div>
          </div>
        ))}
      </div>
      {!beantwortet && <div className="knopf-reihe"><span className="hinweis-text">{Object.keys(wahl).length} / {elemente.length} eingeordnet</span><button className="knopf primaer" disabled={!alle} onClick={pruefen}>Prüfen</button></div>}
    </>
  );
}

function Reihenfolge({ a, beantwortet, onAntwort }: P<AufgabeReihenfolge>) {
  const [ord, setOrd] = useState<number[]>(() => {
    let r: number[];
    do r = mischen(a.elemente.map((_, i) => i)); while (r.every((x, i) => x === i));
    return r;
  });
  const schieben = (pos: number, d: -1 | 1) => {
    const n = [...ord];
    [n[pos], n[pos + d]] = [n[pos + d], n[pos]];
    setOrd(n);
  };
  const pruefen = () => onAntwort({
    ok: ord.every((x, i) => x === i), text: ord.map((i) => a.elemente[i]).join(' → '),
    loesung: a.elemente.join(' → '),
  });
  return (
    <>
      <ol className="reihenfolge">
        {ord.map((x, pos) => (
          <li key={x} className={beantwortet ? (x === pos ? 'richtig' : 'falsch') : ''}>
            <span className="rf-nr">{pos + 1}</span>
            <span className="rf-text">{a.elemente[x]}</span>
            {!beantwortet && (
              <span className="rf-knoepfe">
                <button aria-label="nach oben" disabled={pos === 0} onClick={() => schieben(pos, -1)}>↑</button>
                <button aria-label="nach unten" disabled={pos === ord.length - 1} onClick={() => schieben(pos, 1)}>↓</button>
              </span>
            )}
          </li>
        ))}
      </ol>
      {!beantwortet && <div className="knopf-reihe"><button className="knopf primaer" onClick={pruefen}>Prüfen</button></div>}
    </>
  );
}
