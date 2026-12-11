import { useMemo, useState } from 'react';
import type { Sprache, Wort } from '../types';
import { useFortschritt } from '../lib/fortschritt';
import { artikel, ohneArtikel } from '../lib/generatoren';
import { SPRACHEN } from '../lib/sprache';
import { mischen } from '../lib/zufall';
import { sitzt, vorschau } from '../lib/srs';
import { neueKarte } from '../lib/srs';
import { Vorlesen } from './Vorlesen';

/** Wort mit farbigem Artikel: der = blau, die = rot, das = grün. */
export function WortText({ w }: { w: Wort }) {
  const a = artikel(w);
  if (!a) return <span className="wort-de">{w.de}</span>;
  return <span className="wort-de"><span className={'artikel ' + a}>{a}</span> {ohneArtikel(w.de)}</span>;
}

export function Uebersetzung({ w, sprache }: { w: Wort; sprache: Sprache | '' }) {
  if (!sprache) return null;
  return <span className="uebersetzung" lang={sprache}><span className="sprach-kurz">{SPRACHEN[sprache].kurz}</span> {w.ue[sprache]}</span>;
}

/** Alle Angaben zu einem Wort (Rückseite der Lernkarte, Wörterbuch). */
export function WortDetails({ w, sprache }: { w: Wort; sprache: Sprache | '' }) {
  return (
    <div className="wort-details">
      {w.plural && w.plural !== '–' && <p><span className="feld-name">Mehrzahl:</span> {w.plural}</p>}
      {w.formen && <p><span className="feld-name">Formen:</span> {w.formen}</p>}
      <p className="wort-beispiel"><Vorlesen text={w.beispiel} titel="Beispiel vorlesen" /> {w.beispiel}</p>
      {w.oesterreich && <p className="wort-at"><span className="flagge-at" aria-hidden /> <strong>In Österreich:</strong> {w.oesterreich}</p>}
      <Uebersetzung w={w} sprache={sprache} />
    </div>
  );
}

interface Props { woerter: Wort[]; onFertig: () => void; weiter: () => void }

/**
 * Schritt „Wörter“ im Kapitel: Lernkarten mit Bild, Artikel, Aussprache, Beispiel und Übersetzung.
 * Jede Karte kommt in die Wiederholung. Wer ein Wort noch nicht kann, sieht es drei Karten später wieder.
 */
export function WoerterLernen({ woerter, onFertig, weiter }: Props) {
  const { stand, wortBewerten } = useFortschritt();
  const [modus, setModus] = useState<'karten' | 'liste'>('karten');
  const [stapel, setStapel] = useState(() => mischen(woerter));
  const [offen, setOffen] = useState(false);
  const [geschafft, setGeschafft] = useState(0);
  const w = stapel[0];

  const bewerten = (kann: boolean) => {
    setOffen(false);
    wortBewerten(w.id, kann ? 2 : 0);
    if (kann) {
      setGeschafft((g) => g + 1);
      if (stapel.length === 1) onFertig();
      setStapel(stapel.slice(1));
    } else {
      const rest = stapel.slice(1);
      setStapel([...rest.slice(0, 3), w, ...rest.slice(3)]);
    }
  };

  return (
    <>
      <p className="einleitung">
        Schau das Bild an und sag das Wort laut. Dann dreh die Karte um und hör zu. Alle Wörter kommen danach in deine <strong>Wiederholung</strong>.
      </p>
      <div className="umschalter">
        <button className={modus === 'karten' ? 'aktiv' : ''} onClick={() => setModus('karten')}>Lernkarten</button>
        <button className={modus === 'liste' ? 'aktiv' : ''} onClick={() => setModus('liste')}>Alle Wörter ({woerter.length})</button>
      </div>

      {modus === 'liste' && <WortListe woerter={woerter} sprache={stand.sprache} />}

      {modus === 'karten' && w && (
        <>
          <div className="lernkarte wortkarte" onClick={() => !offen && setOffen(true)}>
            <span className="karten-zaehler">{geschafft} / {woerter.length}</span>
            <div className="wort-bild" aria-hidden>{w.bild}</div>
            {offen ? (
              <>
                <div className="wort-zeile"><WortText w={w} /> <Vorlesen text={w.de} /></div>
                <WortDetails w={w} sprache={stand.sprache} />
              </>
            ) : (
              <>
                {stand.sprache && <p className="karte-hinweis">{w.ue[stand.sprache]}</p>}
                <button className="knopf aufdecken" onClick={() => setOffen(true)}>Umdrehen</button>
              </>
            )}
          </div>
          {offen && (
            <div className="bewertung">
              <button className="knopf note-0" onClick={() => bewerten(false)}>Noch nicht</button>
              <button className="knopf note-2" onClick={() => bewerten(true)}>Kann ich ✓</button>
            </div>
          )}
        </>
      )}

      {modus === 'karten' && !w && (
        <div className="ergebnis">
          <div className="ergebnis-zahl">✓</div>
          <p>Super! Du hast alle {woerter.length} Wörter gelernt. Sie sind jetzt in deiner Wiederholung.</p>
          <div className="knopf-reihe">
            <button className="knopf" onClick={() => { setStapel(mischen(woerter)); setGeschafft(0); }}>Noch eine Runde</button>
            <button className="knopf primaer" onClick={weiter}>Weiter: Lernen</button>
          </div>
        </div>
      )}
    </>
  );
}

export function WortListe({ woerter, sprache }: { woerter: Wort[]; sprache: Sprache | '' }) {
  const { stand } = useFortschritt();
  return (
    <ul className="wort-liste">
      {woerter.map((w) => (
        <li key={w.id} className={sitzt(stand.w[w.id]) ? 'sitzt' : ''}>
          <span className="wort-bild klein" aria-hidden>{w.bild}</span>
          <div>
            <div className="wort-zeile"><WortText w={w} /> <Vorlesen text={w.de} />{sitzt(stand.w[w.id]) && <span className="sitzt-marke">sitzt</span>}</div>
            <WortDetails w={w} sprache={sprache} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Wiederholung fälliger Wörter (Karteikarten mit wachsenden Abständen). */
export function Wiederholung({ woerter }: { woerter: (Wort & { kapitel: number })[] }) {
  const { stand, wortBewerten } = useFortschritt();
  const [jetzt] = useState(() => Date.now());
  const faellig = useMemo(
    () => mischen(woerter.filter((w) => stand.w[w.id] && stand.w[w.id].faellig <= jetzt)),
    // Nur beim Öffnen berechnen, damit die Liste während der Runde stabil bleibt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [jetzt],
  );
  const [pos, setPos] = useState(0);
  const [offen, setOffen] = useState(false);
  const w = faellig[pos];
  const gelernt = woerter.filter((x) => stand.w[x.id]).length;

  if (!gelernt) return <p className="hinweis-text">Noch keine Wörter in der Wiederholung. Lerne zuerst die Wörter in einem Kapitel.</p>;
  if (!w) {
    const naechste = woerter.map((x) => stand.w[x.id]?.faellig).filter((f): f is number => !!f && f > Date.now()).sort((a, b) => a - b)[0];
    return (
      <div className="ergebnis">
        <div className="ergebnis-zahl">✓</div>
        <p>{pos ? `Fertig! ${pos} Wörter wiederholt.` : 'Heute ist nichts fällig.'}</p>
        {naechste && <p className="hinweis-text">Nächste Wiederholung: {new Date(naechste).toLocaleString('de-AT', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}</p>}
      </div>
    );
  }
  const karte = stand.w[w.id] ?? neueKarte();
  const note = (n: 0 | 1 | 2 | 3) => { wortBewerten(w.id, n); setOffen(false); setPos(pos + 1); };
  return (
    <>
      <div className="balken"><div className="balken-fuellung" style={{ width: `${(pos / faellig.length) * 100}%` }} /></div>
      <p className="ablauf-info"><span>Wort {pos + 1} von {faellig.length}</span><span>Kapitel {w.kapitel}</span></p>
      <div className="lernkarte wortkarte" onClick={() => !offen && setOffen(true)}>
        <div className="wort-bild" aria-hidden>{w.bild}</div>
        {offen ? (
          <>
            <div className="wort-zeile"><WortText w={w} /> <Vorlesen text={w.de} /></div>
            <WortDetails w={w} sprache={stand.sprache} />
          </>
        ) : (
          <>
            {stand.sprache && <p className="karte-hinweis">{w.ue[stand.sprache]}</p>}
            <button className="knopf aufdecken" onClick={() => setOffen(true)}>Umdrehen</button>
          </>
        )}
      </div>
      {offen && (
        <div className="bewertung vier">
          <button className="knopf note-0" onClick={() => note(0)}>Nochmal<small>{vorschau(karte, 0)}</small></button>
          <button className="knopf note-1" onClick={() => note(1)}>Schwer<small>{vorschau(karte, 1)}</small></button>
          <button className="knopf note-2" onClick={() => note(2)}>Gut<small>{vorschau(karte, 2)}</small></button>
          <button className="knopf note-3" onClick={() => note(3)}>Leicht<small>{vorschau(karte, 3)}</small></button>
        </div>
      )}
    </>
  );
}
