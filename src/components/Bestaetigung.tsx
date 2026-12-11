import { useState } from 'react';
import { KAPITEL, INHALTE, verfuegbar } from '../content/kurs';
import { useFortschritt, BESTEHEN, datumText, heute } from '../lib/fortschritt';

/**
 * Teilnahmebestätigung zum Ausdrucken oder als PDF speichern.
 * Freigeschaltet, sobald alle ausgearbeiteten Kapiteltests bestanden sind.
 */
export function Bestaetigung({ zumKurs }: { zumKurs: () => void }) {
  const { stand, angaben } = useFortschritt();
  const [name, setName] = useState(stand.name ?? '');
  const [betrieb, setBetrieb] = useState(stand.einrichtung ?? '');
  const pflicht = verfuegbar();
  const offen = pflicht.filter((k) => (stand.k[k.nummer]?.t ?? 0) < BESTEHEN);
  const vollstaendig = pflicht.length === KAPITEL.length;
  const daten = pflicht.map((k) => stand.k[k.nummer]?.d).filter(Boolean) as string[];
  const datum = daten.length ? daten.sort().at(-1)! : heute();
  const speichern = () => angaben(name.trim(), betrieb.trim());

  if (offen.length) {
    return (
      <div className="seite schmal">
        <p className="ueberzeile">Teilnahmebestätigung</p>
        <h1>Noch {offen.length === 1 ? 'ein Kapiteltest' : `${offen.length} Kapiteltests`} offen</h1>
        <p className="einleitung">Du bekommst die Teilnahmebestätigung, wenn du alle Kapiteltests mit mindestens {BESTEHEN} % bestanden hast.</p>
        <ul className="pruefliste">
          {pflicht.map((k) => {
            const t = stand.k[k.nummer]?.t;
            const ok = (t ?? 0) >= BESTEHEN;
            return <li key={k.nummer} className={ok ? 'gut' : ''}>{ok ? '✓' : '○'} Kapitel {k.nummer}: {k.titel}{t !== undefined && ` – bestes Ergebnis ${t} %`}</li>;
          })}
        </ul>
        <div className="knopf-reihe links"><button className="knopf primaer" onClick={zumKurs}>Zur Übersicht</button></div>
      </div>
    );
  }

  return (
    <div className="seite schmal">
      <div className="nicht-drucken">
        <p className="ueberzeile">Teilnahmebestätigung</p>
        <h1>Gratulation – geschafft!</h1>
        <p className="einleitung">Schreib deinen Namen hinein. Dann kannst du die Bestätigung drucken oder als PDF speichern („Drucken“ → „Als PDF sichern“).</p>
        <div className="formular">
          <label className="feld"><span className="feld-name">Vor- und Nachname</span>
            <input className="eingabe" value={name} onChange={(e) => setName(e.target.value)} onBlur={speichern} placeholder="z. B. Ilona Szabó" /></label>
          <label className="feld"><span className="feld-name">Einrichtung (optional)</span>
            <input className="eingabe" value={betrieb} onChange={(e) => setBetrieb(e.target.value)} onBlur={speichern} placeholder="z. B. Pflegeheim, Ort" /></label>
        </div>
        <div className="knopf-reihe links">
          <button className="knopf primaer" disabled={!name.trim()} onClick={() => { speichern(); window.print(); }}>Drucken / als PDF speichern</button>
        </div>
        {!vollstaendig && <p className="hinweis-text">Demo-Version: Die Bestätigung enthält die Kapitel, die schon fertig sind.</p>}
      </div>

      <article className="urkunde">
        <div className="urkunde-kopf">
          <img src="./logo-asc.png" alt="ASC – Achatz Strategie Consulting" />
        </div>
        <p className="ueberzeile glut">Deutsch im Pflegealltag</p>
        <h2 className="urkunde-titel">Teilnahmebestätigung</h2>
        <p className="urkunde-text">Hiermit wird bestätigt, dass</p>
        <p className="urkunde-name">{name.trim() || '[Vor- und Nachname]'}</p>
        {betrieb.trim() && <p className="urkunde-betrieb">{betrieb.trim()}</p>}
        <p className="urkunde-text">
          das E-Learning <strong>„Grundwortschatz Pflege – Deutsch im Pflegealltag in Österreich“</strong> erfolgreich absolviert hat.
          Alle Kapiteltests wurden mit mindestens {BESTEHEN} % bestanden.
        </p>
        <table className="urkunde-tabelle">
          <thead><tr><th>Kapitel</th><th>Ergebnis</th><th>bestanden am</th></tr></thead>
          <tbody>
            {pflicht.map((k) => (
              <tr key={k.nummer}>
                <td>{k.nummer} · {INHALTE[k.nummer].titel}</td>
                <td>{stand.k[k.nummer]?.t} %</td>
                <td>{stand.k[k.nummer]?.d ? datumText(stand.k[k.nummer]!.d!) : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="urkunde-inhalte">
          Inhalte: {KAPITEL.map((k) => k.kurz).join(' · ')}
        </p>
        <div className="urkunde-fuss">
          <div><span className="linie" />Ort, Datum: {datumText(datum)}</div>
          <div><span className="linie" />Alexander Achatz BA MA<br />Achatz Strategie Consulting</div>
        </div>
      </article>
    </div>
  );
}
