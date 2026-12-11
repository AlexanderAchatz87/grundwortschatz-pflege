import { useEffect, useRef, useState } from 'react';
import type { Aufgabe } from '../../types';
import { useFortschritt, BESTEHEN } from '../../lib/fortschritt';
import { inline } from '../../lib/format';
import { AufgabeAnzeige, vorbereiten, type Antwort } from './Aufgaben';

interface Eintrag { a: Aufgabe; key: number; wiederholung: boolean }

interface Props {
  aufgaben: Aufgabe[];
  modus: 'training' | 'test';
  onFertig: (richtig: number, gesamt: number) => void;
  onNeustart: () => void;
  weiter?: { text: string; onClick: () => void };
}

/**
 * Spielt eine Aufgabenfolge ab. Im Training kommen falsch beantwortete Aufgaben am Ende noch einmal;
 * im Test zählt jede Aufgabe genau einmal.
 */
export function Ablauf({ aufgaben, modus, onFertig, onNeustart, weiter }: Props) {
  const { punkte } = useFortschritt();
  const [queue, setQueue] = useState<Eintrag[]>(() => aufgaben.map((a, i) => ({ a: vorbereiten(a), key: i, wiederholung: false })));
  const [pos, setPos] = useState(0);
  const [antwort, setAntwort] = useState<Antwort | null>(null);
  const [richtig, setRichtig] = useState(0);
  const [fertig, setFertig] = useState(false);
  const antwortZeit = useRef(0);
  const aktuell = queue[pos];

  const beantworten = (x: Antwort) => {
    antwortZeit.current = performance.now();
    setAntwort(x);
    if (x.ok) {
      if (!aktuell.wiederholung) setRichtig((r) => r + 1);
      punkte(1);
    } else if (modus === 'training' && !aktuell.wiederholung) {
      setQueue((q) => [...q, { a: vorbereiten(aktuell.a), key: q.length + 1000, wiederholung: true }]);
    }
  };

  const naechste = () => {
    setAntwort(null);
    if (pos + 1 >= queue.length) {
      setFertig(true);
      onFertig(richtig, aufgaben.length);
    } else setPos(pos + 1);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      // Die Enter-Taste, mit der eine Eingabe bestätigt wurde, darf nicht gleich weiterblättern.
      if (e.key === 'Enter' && antwort && e.timeStamp > antwortZeit.current + 50) { e.preventDefault(); naechste(); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  if (fertig) {
    const prozent = Math.round((richtig / aufgaben.length) * 100);
    const bestanden = prozent >= BESTEHEN;
    return (
      <div className="ergebnis">
        <div className="ergebnis-zahl">{prozent} %</div>
        <p>{richtig} von {aufgaben.length} Aufgaben beim ersten Mal richtig.</p>
        {modus === 'test' && (bestanden
          ? <p className="gut">Bestanden! Super – das Kapitel ist geschafft.</p>
          : <p className="schlecht">Für das Bestehen sind {BESTEHEN} % nötig. Versuch es noch einmal – du bekommst neue Aufgaben.</p>)}
        <div className="knopf-reihe">
          <button className={'knopf' + (modus === 'test' && !bestanden ? ' primaer' : '')} onClick={onNeustart}>
            {modus === 'test' ? 'Neuer Versuch' : 'Noch einmal üben'}
          </button>
          {weiter && (modus === 'training' || bestanden) && <button className="knopf primaer" onClick={weiter.onClick}>{weiter.text}</button>}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="balken"><div className="balken-fuellung" style={{ width: `${(pos / queue.length) * 100}%` }} /></div>
      <div className="ablauf-info">
        <span>Aufgabe {pos + 1} von {queue.length}</span>
        {aktuell.wiederholung && <span className="marke">Wiederholung</span>}
      </div>
      <AufgabeAnzeige key={aktuell.key} a={aktuell.a} beantwortet={antwort} onAntwort={beantworten} />
      {antwort && (
        <div className={'rueckmeldung ' + (antwort.ok ? 'gut' : 'schlecht')} role="status">
          <div>
            <strong>{antwort.ok ? 'Richtig!' : 'Leider nicht richtig.'}</strong>
            {antwort.hinweis && <div className="erklaerung">{antwort.hinweis}</div>}
            {!antwort.ok && antwort.loesung && <div className="erklaerung">Richtig ist: <strong>{antwort.loesung}</strong></div>}
            {aktuell.a.erklaerung && <div className="erklaerung">{inline(aktuell.a.erklaerung)}</div>}
          </div>
          <button className="knopf primaer" onClick={naechste}>Weiter</button>
        </div>
      )}
    </div>
  );
}
