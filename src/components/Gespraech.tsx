import { useState } from 'react';
import type { Entscheidung, Wirkung } from '../types';
import { INHALTE, FALL } from '../content/kurs';
import { useFortschritt } from '../lib/fortschritt';
import { inline } from '../lib/format';
import { Vorlesen } from './Vorlesen';

export const START: Wirkung = { vertrauen: 50, verstaendigung: 50, sicherheit: 50 };
const grenze = (n: number) => Math.max(0, Math.min(100, n));

/** Feste, aber gemischte Reihenfolge der Optionen je Entscheidung (damit die beste Antwort nicht immer an derselben Stelle steht). */
function reihenfolge(e: Entscheidung): number[] {
  const h = (t: string) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return e.optionen.map((_, i) => i).sort((a, b) => h(e.id + a) - h(e.id + b));
}

const WERTE: { id: keyof Wirkung; name: string; text: string }[] = [
  { id: 'vertrauen', name: 'Vertrauen', text: 'Fühlt sich die Patientin wohl und respektiert?' },
  { id: 'verstaendigung', name: 'Verständigung', text: 'Versteht ihr euch?' },
  { id: 'sicherheit', name: 'Sicherheit', text: 'Gehen wichtige Informationen nicht verloren?' },
];

/** Summe aller bisher getroffenen Gesprächsentscheidungen über alle Kapitel. */
export function useGespraech() {
  const { stand } = useFortschritt();
  const summe: Wirkung = { vertrauen: 0, verstaendigung: 0, sicherheit: 0 };
  let anzahl = 0;
  for (const k of Object.values(INHALTE)) {
    for (const e of k.entscheidungen) {
      const wahl = stand.e[e.id];
      if (wahl === undefined) continue;
      const w = e.optionen[wahl].wirkung;
      summe.vertrauen += w.vertrauen; summe.verstaendigung += w.verstaendigung; summe.sicherheit += w.sicherheit;
      anzahl++;
    }
  }
  return {
    werte: {
      vertrauen: grenze(START.vertrauen + summe.vertrauen),
      verstaendigung: grenze(START.verstaendigung + summe.verstaendigung),
      sicherheit: grenze(START.sicherheit + summe.sicherheit),
    } as Wirkung,
    anzahl,
  };
}

/** Drei Anzeigen: Vertrauen, Verständigung, Sicherheit. */
export function GespraechAnzeige({ kompakt }: { kompakt?: boolean }) {
  const { werte, anzahl } = useGespraech();
  const stufe = (n: number) => (n >= 70 ? 'gruen' : n >= 45 ? 'gelb' : 'rot');
  return (
    <div className={'sim' + (kompakt ? ' kompakt' : '')}>
      {WERTE.map((w) => (
        <div key={w.id} className={'sim-wert ' + stufe(werte[w.id])} title={w.text}>
          <span className="sim-titel">{w.name}</span>
          <strong>{werte[w.id]} %</strong>
          <span className="sim-balken"><span style={{ width: `${werte[w.id]}%` }} /></span>
        </div>
      ))}
      {kompakt && <p className="hinweis-text">{anzahl} {anzahl === 1 ? 'Entscheidung' : 'Entscheidungen'} bisher</p>}
    </div>
  );
}

interface Props { entscheidungen: Entscheidung[]; onFertig: () => void; weiter: () => void }

export function Entscheidungen({ entscheidungen, onFertig, weiter }: Props) {
  const { stand, entscheiden, entscheidungenLoeschen } = useFortschritt();
  const offen = entscheidungen.find((e) => stand.e[e.id] === undefined);
  const erledigt = entscheidungen.filter((e) => stand.e[e.id] !== undefined);
  const [zuletzt, setZuletzt] = useState<string | null>(null);

  const waehlen = (e: Entscheidung, i: number) => {
    entscheiden(e.id, i);
    setZuletzt(e.id);
    if (entscheidungen.every((x) => x.id === e.id || stand.e[x.id] !== undefined)) onFertig();
  };

  return (
    <>
      <p className="einleitung">
        Du bist <strong>{FALL.pflegerin}</strong> und arbeitest mit <strong>{FALL.patientin}</strong>. Wähle in jeder Situation eine Antwort.
        Jede Antwort wirkt auf <strong>Vertrauen</strong>, <strong>Verständigung</strong> und <strong>Sicherheit</strong> – über alle Kapitel.
      </p>
      <GespraechAnzeige />

      {erledigt.map((e) => {
        const wahl = stand.e[e.id];
        const o = e.optionen[wahl];
        const beste = e.optionen.findIndex((x) => x.bewertung === 'gut');
        return (
          <details key={e.id} className="entscheidung erledigt" open={e.id === zuletzt || undefined}>
            <summary>
              <span className="zeitpunkt">{e.zeitpunkt}</span> {e.titel}
              <span className={'bewertung-marke ' + o.bewertung}>{o.bewertung === 'gut' ? 'sehr gut' : o.bewertung === 'mittel' ? 'geht so' : 'ungünstig'}</span>
            </summary>
            {e.patient && <p className="patient-klein">{FALL.patientin}: <em>„{e.patient}“</em>{e.bedeutung && <> → {e.bedeutung}</>}</p>}
            <p>Deine Antwort: <strong>{o.text}</strong></p>
            <p>{inline(o.rueckmeldung)}</p>
            <p className="wirkung">
              {WERTE.map((w) => <Wert key={w.id} n={o.wirkung[w.id]} name={w.name} />)}
            </p>
            {wahl !== beste && <p className="hinweis">Besser: <strong>{e.optionen[beste].text}</strong> – {inline(e.optionen[beste].rueckmeldung)}</p>}
          </details>
        );
      })}

      {offen && (
        <div className="entscheidung">
          <span className="zeitpunkt">{offen.zeitpunkt}</span>
          <h3>{offen.titel}</h3>
          <p>{inline(offen.situation)}</p>
          {offen.patient && (
            <blockquote className="kundenzitat">
              <span className="sprecher">{FALL.patientin} sagt: <Vorlesen text={offen.patient} /></span>
              „{offen.patient}“
            </blockquote>
          )}
          <p className="frage">Was machst du?</p>
          <div className="optionen eine-spalte">
            {reihenfolge(offen).map((i, pos) => (
              <button key={i} className="option" onClick={() => waehlen(offen, i)}>
                <span className="taste">{String.fromCharCode(65 + pos)}</span><span>{offen.optionen[i].text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {!offen && (
        <div className="knopf-reihe">
          <button className="knopf" onClick={() => entscheidungenLoeschen(entscheidungen.map((e) => e.id))}>Noch einmal spielen</button>
          <button className="knopf primaer" onClick={weiter}>Weiter: Rollenspiel</button>
        </div>
      )}
    </>
  );
}

function Wert({ n, name }: { n: number; name: string }) {
  if (!n) return null;
  return <span className={n > 0 ? 'plus' : 'minus'}>{n > 0 ? '+' : '−'}{Math.abs(n)} {name}</span>;
}
