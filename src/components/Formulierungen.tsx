import { useEffect, useState } from 'react';
import type { Formulierung } from '../types';
import { inline } from '../lib/format';
import { mischen } from '../lib/zufall';
import { Vorlesen } from './Vorlesen';

interface Props {
  karten: Formulierung[];
  gewusst: string[];
  onGewusst: (ids: string[]) => void;
  onFertig: () => void;
  weiter: () => void;
}

/**
 * Lernkarten „Sätze für den Alltag“: vorne die Situation, hinten der passende Satz (mit Vorlesen).
 * Wer den Satz noch nicht sicher kann, bekommt die Karte drei Karten später wieder.
 */
export function Formulierungen({ karten, gewusst, onGewusst, onFertig, weiter }: Props) {
  const [modus, setModus] = useState<'karten' | 'liste'>('karten');
  const [stapel, setStapel] = useState(() => mischen(karten));
  const [offen, setOffen] = useState(false);
  const [runde, setRunde] = useState<string[]>([]);
  const karte = stapel[0];

  const bewerten = (ok: boolean) => {
    setOffen(false);
    if (ok) {
      setRunde((r) => [...r, karte.id]);
      onGewusst([karte.id]);
      if (stapel.length === 1) onFertig();
      setStapel(stapel.slice(1));
    } else {
      const rest = stapel.slice(1);
      setStapel([...rest.slice(0, 3), karte, ...rest.slice(3)]);
    }
  };

  useEffect(() => {
    if (modus !== 'karten' || !karte) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === ' ' && !offen) { e.preventDefault(); setOffen(true); }
      else if (offen && (e.key === 'ArrowRight' || e.key === 'j')) bewerten(true);
      else if (offen && (e.key === 'ArrowLeft' || e.key === 'n')) bewerten(false);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  return (
    <>
      <div className="umschalter">
        <button className={modus === 'karten' ? 'aktiv' : ''} onClick={() => setModus('karten')}>Lernkarten</button>
        <button className={modus === 'liste' ? 'aktiv' : ''} onClick={() => setModus('liste')}>Alle Sätze ({karten.length})</button>
      </div>

      {modus === 'liste' && (
        <dl className="satz-liste">
          {karten.map((b) => (
            <div key={b.id} className={gewusst.includes(b.id) ? 'gewusst' : ''}>
              <dt>{b.vorne}</dt>
              <dd>
                <span className="satz">{inline(b.hinten)} <Vorlesen text={b.hinten} /></span>
                {b.warum && <span className="warum">{inline(b.warum)}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {modus === 'karten' && karte && (
        <>
          <div className="lernkarte" onClick={() => !offen && setOffen(true)}>
            <span className="karten-zaehler">{runde.length} / {karten.length} sitzen</span>
            <span className="karten-rolle">Situation</span>
            <div className="karte-vorne">{karte.vorne}</div>
            {offen ? (
              <div className="karte-rueckseite">
                <span className="karten-rolle">Du sagst:</span>
                <p className="satz">{inline(karte.hinten)} <Vorlesen text={karte.hinten} /></p>
                {karte.warum && <p className="warum">{inline(karte.warum)}</p>}
              </div>
            ) : (
              <button className="knopf aufdecken" onClick={() => setOffen(true)}>Satz zeigen <span className="kbd">Leertaste</span></button>
            )}
          </div>
          {offen && (
            <div className="bewertung">
              <button className="knopf note-0" onClick={() => bewerten(false)}>Noch nicht <span className="kbd">←</span></button>
              <button className="knopf note-2" onClick={() => bewerten(true)}>Kann ich ✓ <span className="kbd">→</span></button>
            </div>
          )}
          <p className="hinweis-text zentriert">Sag den Satz zuerst laut – dann aufdecken, anhören und vergleichen.</p>
        </>
      )}

      {modus === 'karten' && !karte && (
        <div className="ergebnis">
          <div className="ergebnis-zahl">✓</div>
          <p>Super! Alle {karten.length} Sätze geschafft.</p>
          <div className="knopf-reihe">
            <button className="knopf" onClick={() => { setStapel(mischen(karten)); setRunde([]); }}>Noch eine Runde</button>
            <button className="knopf primaer" onClick={weiter}>Weiter: Üben</button>
          </div>
        </div>
      )}
    </>
  );
}
