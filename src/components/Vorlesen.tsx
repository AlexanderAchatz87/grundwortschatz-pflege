import { useEffect, useState } from 'react';
import { kannVorlesen, vorlesen, stoppen, type VorleseSprache } from '../lib/vorlesen';
import { useFortschritt } from '../lib/fortschritt';

interface Props {
  text: string;
  /** Großer Knopf mit Beschriftung (Hörverstehen). */
  gross?: boolean;
  /** Beim Erscheinen einmal vorlesen. */
  automatisch?: boolean;
  titel?: string;
  /** Sprache der Stimme (Standard: Deutsch). */
  sprache?: VorleseSprache;
}

/** Lautsprecher-Knopf: liest den Text vor; zweiter Knopf (Schnecke) liest langsam. */
export function Vorlesen({ text, gross, automatisch, titel = 'Vorlesen', sprache = 'de' }: Props) {
  const { stand } = useFortschritt();
  const [laeuft, setLaeuft] = useState(false);
  const ok = kannVorlesen();
  const los = (langsam: boolean) => { setLaeuft(true); vorlesen(text, langsam, () => setLaeuft(false), sprache); };

  useEffect(() => {
    if (automatisch && ok) { const t = setTimeout(() => los(stand.langsam), 250); return () => { clearTimeout(t); stoppen(); }; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  if (!ok) return gross ? <p className="hinweis-text">Dein Browser kann leider nicht vorlesen.</p> : null;
  if (gross) {
    return (
      <div className="hoeren-knoepfe">
        <button type="button" className={'knopf hoeren' + (laeuft ? ' laeuft' : '')} onClick={() => los(stand.langsam)}>🔊 Anhören</button>
        <button type="button" className="knopf hoeren" onClick={() => los(true)} title="Langsam vorlesen">🐢 Langsam</button>
      </div>
    );
  }
  return (
    <button
      type="button" className={'vorlesen' + (laeuft ? ' laeuft' : '')} title={titel} aria-label={`${titel}: ${text}`}
      onClick={(e) => { e.stopPropagation(); los(stand.langsam); }}
    >🔊</button>
  );
}
