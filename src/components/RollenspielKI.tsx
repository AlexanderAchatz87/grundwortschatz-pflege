import { useMemo, useState } from 'react';
import type { Rollenspiel } from '../types';
import { useFortschritt, heute, datumText } from '../lib/fortschritt';
import { DIMENSIONEN, STUFEN, SCHWIERIGKEIT, rollenPrompt, ergebnisLesen, type Schwierigkeit } from '../lib/rollenspiel';
import { SPRACHEN } from '../lib/sprache';
import { Vorlesen } from './Vorlesen';

async function kopieren(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* Fallback unten */ }
  try {
    const t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  } catch { return false; }
}

interface Props { kapitel: number; rollenspiele: Rollenspiel[]; weiter: () => void }

/** Rollenspiel mit dem eigenen KI-Tool: Auftrag kopieren, Gespräch führen, Ergebnis zurückholen. */
export function RollenspielKI({ kapitel, rollenspiele, weiter }: Props) {
  const f = useFortschritt();
  const bisher = f.stand.k[kapitel]?.r ?? [];
  const [wahl, setWahl] = useState(rollenspiele[0].id);
  const [schwierigkeit, setSchwierigkeit] = useState<Schwierigkeit>('leicht');
  const [sprache, setSprache] = useState(true);
  const [kopiert, setKopiert] = useState<null | 'ok' | 'fehler'>(null);
  const [antwort, setAntwort] = useState('');
  const [stufen, setStufen] = useState<(number | null)[]>(DIMENSIONEN.map(() => null));
  const [gespeichert, setGespeichert] = useState(false);
  const ms = f.stand.sprache;
  const r = rollenspiele.find((x) => x.id === wahl)!;
  const prompt = useMemo(() => rollenPrompt(r, { schwierigkeit, sprache, muttersprache: ms }), [r, schwierigkeit, sprache, ms]);
  const alle = stufen.every((s) => s !== null);

  const lesen = (text: string) => {
    setAntwort(text);
    const e = ergebnisLesen(text);
    if (e) setStufen(e);
  };
  const speichern = () => {
    f.rollenspielErgebnis(kapitel, { id: r.id, stufen: stufen as number[], datum: heute() });
    setGespeichert(true);
  };
  const neu = () => { setAntwort(''); setStufen(DIMENSIONEN.map(() => null)); setGespeichert(false); setKopiert(null); };
  const keinErgebnis = antwort.trim().length > 0 && !ergebnisLesen(antwort);
  const max = DIMENSIONEN.length * 4;

  return (
    <>
      <p className="einleitung">
        Übe ein echtes Gespräch: Eine KI spielt die Patientin. Du kannst ChatGPT, Claude, Gemini, Copilot oder ein anderes KI-Tool verwenden.
        Am Handy geht das auch im <strong>Sprachmodus</strong>: Du sprichst, die KI antwortet mit Stimme. So trainierst du Hören und Sprechen.
      </p>

      <h3><span className="schritt-kreis">1</span> Situation wählen</h3>
      <div className="szenario-gitter">
        {rollenspiele.map((x) => (
          <button key={x.id} className={'szenario' + (wahl === x.id ? ' aktiv' : '')} onClick={() => { setWahl(x.id); neu(); }}>
            <span className="szenario-titel">{x.titel}</span>
            <span className="szenario-text">{x.kurz}</span>
            {bisher.some((b) => b.id === x.id) && <span className="haken">✓ geübt</span>}
          </button>
        ))}
      </div>
      <div className="optionen-zeile">
        <span className="feld-name">Deutsch der Patientin:</span>
        {(Object.keys(SCHWIERIGKEIT) as Schwierigkeit[]).map((s) => (
          <button key={s} className={'chip-knopf' + (schwierigkeit === s ? ' aktiv' : '')} onClick={() => setSchwierigkeit(s)} title={SCHWIERIGKEIT[s].text}>{SCHWIERIGKEIT[s].name}</button>
        ))}
        <label className="schalter"><input type="checkbox" checked={sprache} onChange={(e) => setSprache(e.target.checked)} /> Ich spreche (Sprachmodus)</label>
      </div>
      <p className="hinweis-text">{SCHWIERIGKEIT[schwierigkeit].text}{ms ? ` Das Feedback bekommst du auf Deutsch und auf ${SPRACHEN[ms].name}.` : ' Tipp: Wähle oben deine Sprache – dann bekommst du das Feedback auch übersetzt.'}</p>
      <div className="kasten fall"><strong>Dein Ziel:</strong> {r.ziel}</div>
      <div className="kasten saetze">
        <strong>Diese Sätze helfen dir:</strong>
        <ul>{r.hilfen.map((h, i) => <li key={i}>{h} <Vorlesen text={h} /></li>)}</ul>
      </div>

      <h3><span className="schritt-kreis">2</span> Auftrag kopieren und Gespräch führen</h3>
      <ol className="anleitung">
        <li>Drück auf <strong>„Auftrag kopieren“</strong>. Öffne dein KI-Tool und füge den Text in einen <strong>neuen Chat</strong> ein.</li>
        <li>Die KI beginnt als Patientin. Antworte so, wie du es im echten Dienst machst.</li>
        <li>Nach etwa acht Antworten – oder wenn du <strong>FEEDBACK</strong> schreibst – bekommst du eine Bewertung.</li>
      </ol>
      <div className="knopf-reihe links">
        <button className="knopf primaer" onClick={async () => setKopiert((await kopieren(prompt)) ? 'ok' : 'fehler')}>Auftrag kopieren</button>
        {kopiert === 'ok' && <span className="gut kopiert">✓ Kopiert – jetzt im KI-Tool einfügen</span>}
        {kopiert === 'fehler' && <span className="schlecht kopiert">Kopieren geht nicht – bitte den Text unten markieren und kopieren.</span>}
      </div>
      <details className="vorschau">
        <summary>Auftrag ansehen ({prompt.length.toLocaleString('de-AT')} Zeichen)</summary>
        <textarea className="prompt-vorschau" readOnly value={prompt} onFocus={(ev) => ev.target.select()} />
      </details>

      <h3><span className="schritt-kreis">3</span> Ergebnis speichern</h3>
      <p>Kopiere die Bewertung der KI hier hinein – oder nur die letzte Zeile mit „ERGEBNIS:“. Du kannst die Stufen auch selbst wählen.</p>
      <textarea
        className="eingabe ergebnis-feld" rows={3} value={antwort} disabled={gespeichert}
        placeholder={`ERGEBNIS: ${DIMENSIONEN.map((d) => `${d.id}=3`).join('; ')}`}
        onChange={(ev) => lesen(ev.target.value)}
      />
      {keinErgebnis && <p className="hinweis-text">Keine ERGEBNIS-Zeile gefunden – wähle die Stufen unten selbst.</p>}
      <div className="raster">
        {DIMENSIONEN.map((d, i) => (
          <div key={d.id} className="raster-zeile">
            <div><strong>{d.name}</strong><span className="raster-text">{d.text}</span></div>
            <div className="stufen">
              {STUFEN.map((s, j) => (
                <button key={j} disabled={gespeichert} className={'stufe' + (stufen[i] === j ? ' aktiv s' + j : '')} title={s}
                  onClick={() => setStufen(stufen.map((x, k) => (k === i ? j : x)))}>{j}</button>
              ))}
            </div>
          </div>
        ))}
        <p className="hinweis-text">{STUFEN.map((s, i) => `${i} = ${s}`).join(' · ')}</p>
      </div>
      <div className="knopf-reihe">
        {!gespeichert && <button className="knopf primaer" disabled={!alle} onClick={speichern}>Ergebnis speichern</button>}
        {gespeichert && (
          <>
            <span className="gut">✓ Gespeichert – {Math.round(((stufen as number[]).reduce((a, b) => a + b, 0) / max) * 100)} %</span>
            <button className="knopf" onClick={neu}>Noch ein Gespräch</button>
            <button className="knopf primaer" onClick={weiter}>Weiter: Kapiteltest</button>
          </>
        )}
      </div>

      {bisher.length > 0 && (
        <>
          <h3>Deine bisherigen Gespräche</h3>
          <div className="tabelle-rahmen">
            <table className="tabelle klein">
              <thead><tr><th>Datum</th><th>Situation</th>{DIMENSIONEN.map((d) => <th key={d.id}>{d.name}</th>)}</tr></thead>
              <tbody>
                {bisher.slice().reverse().map((b, i) => (
                  <tr key={i}>
                    <td>{datumText(b.datum)}</td>
                    <td>{rollenspiele.find((x) => x.id === b.id)?.titel ?? b.id}</td>
                    {b.stufen.map((s, j) => <td key={j}>{s} – {STUFEN[s]}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!gespeichert && <div className="knopf-reihe"><button className="knopf" onClick={weiter}>Weiter: Kapiteltest</button></div>}
        </>
      )}
    </>
  );
}
