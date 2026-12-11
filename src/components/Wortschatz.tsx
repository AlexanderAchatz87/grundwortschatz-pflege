import { useState } from 'react';
import { alleWoerter } from '../content/kurs';
import { useFortschritt } from '../lib/fortschritt';
import { normalisieren } from '../lib/pruefen';
import { sitzt } from '../lib/srs';
import { WortListe, Wiederholung } from './Woerter';

/** Seite „Wörter“: Wiederholung fälliger Wörter und Wörterbuch mit Suche. */
export function Wortschatz() {
  const { stand } = useFortschritt();
  const alle = alleWoerter();
  const faellig = alle.filter((w) => stand.w[w.id] && stand.w[w.id].faellig <= Date.now()).length;
  const gelernt = alle.filter((w) => stand.w[w.id]).length;
  const sicher = alle.filter((w) => sitzt(stand.w[w.id])).length;
  const [reiter, setReiter] = useState<'wiederholen' | 'woerterbuch'>(faellig ? 'wiederholen' : 'woerterbuch');
  const [suche, setSuche] = useState('');
  const s = normalisieren(suche);
  const treffer = s
    ? alle.filter((w) => [w.de, w.oesterreich ?? '', ...Object.values(w.ue)].some((t) => normalisieren(t).includes(s)))
    : alle;

  return (
    <div className="seite schmal">
      <p className="ueberzeile">Wörter</p>
      <h1>Dein Wortschatz</h1>
      <div className="held-kennzahlen hell">
        <div className="kennzahl"><span>{gelernt}</span> Wörter gelernt</div>
        <div className="kennzahl"><span>{sicher}</span> Wörter sitzen</div>
        <div className="kennzahl"><span>{faellig}</span> heute fällig</div>
      </div>
      <div className="reiter">
        <button className={reiter === 'wiederholen' ? 'aktiv' : ''} onClick={() => setReiter('wiederholen')}>Wiederholen{faellig > 0 && ` (${faellig})`}</button>
        <button className={reiter === 'woerterbuch' ? 'aktiv' : ''} onClick={() => setReiter('woerterbuch')}>Wörterbuch</button>
      </div>
      {reiter === 'wiederholen' && (
        <>
          <p className="einleitung">Wörter, die du schon gelernt hast, kommen hier wieder – zuerst nach einem Tag, dann nach 3 Tagen, dann immer später. So bleiben sie im Kopf.</p>
          <Wiederholung woerter={alle} />
        </>
      )}
      {reiter === 'woerterbuch' && (
        <>
          <input className="eingabe suche" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Suchen – Deutsch, Slovenčina, Magyar, Română …" />
          <p className="hinweis-text">{treffer.length} Wörter</p>
          <WortListe woerter={treffer} sprache={stand.sprache} />
        </>
      )}
    </div>
  );
}
