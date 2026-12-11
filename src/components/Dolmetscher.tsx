import { useEffect, useRef, useState } from 'react';
import type { Sprache } from '../types';
import { SATZBUCH, alleSaetze, type SatzbuchSatz } from '../content/satzbuch';
import { useFortschritt } from '../lib/fortschritt';
import { SPRACHEN, SPRACH_IDS } from '../lib/sprache';
import { vorlesen, hatStimme, type VorleseSprache } from '../lib/vorlesen';
import { kannHoeren, hoeren, geraetStatus, aufGeraetUebersetzen, googleLink, type GeraetStatus } from '../lib/dolmetscher';
import { Vorlesen } from './Vorlesen';

/* ---------- Hilfen ---------- */

const ohneAkzente = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const woerter = (s: string) => ohneAkzente(s).split(/[^\p{L}\d]+/u).filter((w) => w.length >= 3);

/** Satzbuch-Sätze, die zu einem gesprochenen oder getippten Text passen (offline, nach gemeinsamen Wörtern). */
function aehnlicheSaetze(text: string, sprache: VorleseSprache, n = 3) {
  const t = new Set(woerter(text));
  if (!t.size) return [];
  return alleSaetze()
    .map((s) => {
      const vergleich = sprache === 'de' ? `${s.de} ${s.dialekt ?? ''}` : s.ue[sprache];
      const w = woerter(vergleich);
      const treffer = w.filter((x) => t.has(x) || [...t].some((y) => y.length >= 5 && (x.startsWith(y.slice(0, 5)) || y.startsWith(x.slice(0, 5))))).length;
      return { s, punkte: treffer / Math.max(3, w.length) };
    })
    .filter((x) => x.punkte > 0.2)
    .sort((a, b) => b.punkte - a.punkte)
    .slice(0, n)
    .map((x) => x.s);
}

/** Großer Text für die Patientin (z. B. bei Schwerhörigkeit): Bildschirm zum Zeigen. */
function Zeigen({ text, unter, zu }: { text: string; unter?: string; zu: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') zu(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [zu]);
  return (
    <div className="zeigen" role="dialog" aria-modal="true" onClick={zu}>
      <p className="zeigen-text">{text}</p>
      {unter && <p className="zeigen-unter">{unter}</p>}
      <div className="knopf-reihe" onClick={(e) => e.stopPropagation()}>
        <Vorlesen text={text} gross />
        <button className="knopf zeigen-zu" onClick={zu}>Schließen</button>
      </div>
    </div>
  );
}

function Mikro({ sprache, onText, onFertig, klein }: { sprache: VorleseSprache; onText: (t: string) => void; onFertig?: (t: string) => void; klein?: boolean }) {
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState('');
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  if (!kannHoeren()) return null;
  const start = () => {
    setFehler(''); setLaeuft(true);
    stop.current = hoeren(sprache, {
      zwischen: (t) => onText(t),
      fertig: (t) => { setLaeuft(false); if (t) { onText(t); onFertig?.(t); } },
      fehler: (m) => { setLaeuft(false); setFehler(m); },
    });
  };
  return (
    <>
      <button type="button" className={'mikro' + (laeuft ? ' laeuft' : '') + (klein ? ' klein' : '')} onClick={() => (laeuft ? stop.current() : start())}
        aria-label={laeuft ? 'Aufnahme beenden' : 'Sprechen'} title={laeuft ? 'Aufnahme beenden' : 'Sprechen'}>
        {laeuft ? '■' : '🎤'}
      </button>
      {fehler && <p className="schlecht hinweis-text mikro-fehler">{fehler}</p>}
    </>
  );
}

/* ---------- Satzbuch ---------- */

function Satzbuch({ sprache }: { sprache: Sprache }) {
  const [kat, setKat] = useState<string>('alle');
  const [suche, setSuche] = useState('');
  const [suchSprache, setSuchSprache] = useState<VorleseSprache>(sprache);
  const [zeigen, setZeigen] = useState<SatzbuchSatz | null>(null);
  const t = ohneAkzente(suche.trim());
  const passend = t
    ? (() => {
        const direkt = alleSaetze().filter((s) => [s.de, s.dialekt ?? '', s.ue[sprache]].some((x) => ohneAkzente(x).includes(t)));
        return direkt.length ? direkt : aehnlicheSaetze(suche, suchSprache, 6);
      })()
    : alleSaetze().filter((s) => kat === 'alle' || s.kategorie.id === kat);

  return (
    <>
      <p className="einleitung">Feste Sätze für den Pflegealltag. Funktioniert auch ohne Internet. Tippe auf <strong>Zeigen</strong>, dann siehst du den Satz groß – zum Vorzeigen bei Schwerhörigkeit.</p>
      <div className="such-zeile">
        <input className="eingabe suche" value={suche} onChange={(e) => setSuche(e.target.value)}
          placeholder={`Suchen – Deutsch oder ${SPRACHEN[sprache].name}`} />
        <Mikro sprache={suchSprache} onText={setSuche} />
        {kannHoeren() && (
          <select className="sprach-klein" value={suchSprache} onChange={(e) => setSuchSprache(e.target.value as VorleseSprache)} aria-label="Sprache für die Spracheingabe">
            <option value={sprache}>🎤 {SPRACHEN[sprache].kurz}</option>
            <option value="de">🎤 DE</option>
          </select>
        )}
      </div>
      {!t && (
        <div className="optionen-zeile">
          <button className={'chip-knopf' + (kat === 'alle' ? ' aktiv' : '')} onClick={() => setKat('alle')}>Alle</button>
          {SATZBUCH.map((k) => (
            <button key={k.id} className={'chip-knopf' + (kat === k.id ? ' aktiv' : '')} onClick={() => setKat(k.id)}>{k.bild} {k.titel}</button>
          ))}
        </div>
      )}
      {t && !passend.length && <p className="hinweis-text">Kein passender Satz gefunden. Probiere andere Wörter – oder nutze „Frei sprechen“.</p>}
      <ul className="satzbuch">
        {passend.map((s) => (
          <li key={s.id} className={'satzbuch-satz' + (s.wichtig ? ' wichtig' : '')}>
            {s.kategorie.richtung === 'patient' ? (
              <>
                <span className="satz-rolle">Die Patientin sagt</span>
                <p className="satz-dialekt">„{s.dialekt}“</p>
                <p className="satz-de klein">= {s.de} <Vorlesen text={s.de} /></p>
                <p className="satz-ue" lang={sprache}><span className="sprach-kurz">{SPRACHEN[sprache].kurz}</span> {s.ue[sprache]}</p>
                {s.wichtig && <p className="warnung">⚠ Wichtig: sofort der Pflegefachkraft sagen!</p>}
              </>
            ) : (
              <>
                <span className="satz-rolle">{s.kategorie.bild} Du sagst</span>
                <p className="satz-ue" lang={sprache}><span className="sprach-kurz">{SPRACHEN[sprache].kurz}</span> {s.ue[sprache]}</p>
                <p className="satz-de">{s.de} <Vorlesen text={s.de} titel="Auf Deutsch vorlesen" /></p>
                <div className="satz-knoepfe">
                  <button className="chip-knopf" onClick={() => setZeigen(s)}>🔍 Zeigen</button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      {zeigen && <Zeigen text={zeigen.de} zu={() => setZeigen(null)} />}
    </>
  );
}

/* ---------- Frei sprechen ---------- */

interface Eintrag {
  id: number;
  von: 'ich' | 'patient';
  original: string;
  uebersetzung?: string;
  /** Rückübersetzung zur Kontrolle (nur eigene Sätze). */
  rueck?: string;
  status: 'laeuft' | 'fertig' | 'ohne';
}

function FreiSprechen({ sprache }: { sprache: Sprache }) {
  const [status, setStatus] = useState<GeraetStatus | null>(null);
  const [laden, setLaden] = useState<number | null>(null);
  const [eintraege, setEintraege] = useState<Eintrag[]>([]);
  const [text, setText] = useState<Record<'ich' | 'patient', string>>({ ich: '', patient: '' });
  const [auto, setAuto] = useState(true);
  const [zeigen, setZeigen] = useState<string | null>(null);
  const zaehler = useRef(0);
  const ende = useRef<HTMLDivElement>(null);
  const ms = SPRACHEN[sprache];

  useEffect(() => {
    let aktiv = true;
    Promise.all([geraetStatus(sprache, 'de'), geraetStatus('de', sprache)]).then(([a, b]) => {
      if (!aktiv) return;
      const rang: GeraetStatus[] = ['nicht-unterstuetzt', 'nicht-verfuegbar', 'herunterladen', 'bereit'];
      setStatus(rang[Math.min(rang.indexOf(a), rang.indexOf(b))]);
    });
    return () => { aktiv = false; };
  }, [sprache]);

  useEffect(() => { ende.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [eintraege]);

  const geraet = status === 'bereit' || status === 'herunterladen';

  const uebersetzen = async (von: 'ich' | 'patient', gesprochen?: string) => {
    const original = (gesprochen ?? text[von]).trim();
    if (!original) return;
    setText((t) => ({ ...t, [von]: '' }));
    const id = ++zaehler.current;
    const quelle: VorleseSprache = von === 'ich' ? sprache : 'de';
    const ziel: VorleseSprache = von === 'ich' ? 'de' : sprache;
    const aendern = (e: Partial<Eintrag>) => setEintraege((l) => l.map((x) => (x.id === id ? { ...x, ...e } : x)));
    setEintraege((l) => [...l, { id, von, original, status: geraet ? 'laeuft' : 'ohne' }]);
    if (!geraet) return;
    try {
      const u = await aufGeraetUebersetzen(original, quelle, ziel, (a) => setLaden(a < 1 ? a : null));
      setLaden(null);
      aendern({ uebersetzung: u, status: 'fertig' });
      if (auto) vorlesen(u, false, undefined, ziel);
      if (von === 'ich') aendern({ rueck: await aufGeraetUebersetzen(u, 'de', sprache) });
      setStatus('bereit');
    } catch {
      setLaden(null);
      aendern({ status: 'ohne' });
    }
  };

  const seite = (von: 'ich' | 'patient') => {
    const quelle: VorleseSprache = von === 'ich' ? sprache : 'de';
    return (
      <div className={'dolmetsch-seite ' + von}>
        <div className="dolmetsch-kopf">
          <strong>{von === 'ich' ? `Ich spreche ${ms.name}` : 'Die Patientin spricht Deutsch'}</strong>
          <span>{von === 'ich' ? `→ wird Deutsch` : `→ wird ${ms.name}`}</span>
        </div>
        <form className="dolmetsch-eingabe" onSubmit={(e) => { e.preventDefault(); uebersetzen(von); }}>
          <Mikro sprache={quelle} onText={(t) => setText((x) => ({ ...x, [von]: t }))} onFertig={(t) => uebersetzen(von, t)} />
          <textarea className="eingabe" rows={2} value={text[von]} lang={quelle === 'de' ? 'de-AT' : quelle}
            placeholder={von === 'ich' ? `Sprechen oder tippen (${ms.name}) …` : 'Sprechen oder tippen (Deutsch) …'}
            onChange={(e) => setText((x) => ({ ...x, [von]: e.target.value }))}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); uebersetzen(von); } }} />
          <button className="knopf primaer" disabled={!text[von].trim()}>Übersetzen</button>
        </form>
      </div>
    );
  };

  return (
    <>
      <p className="einleitung">Für kurze Alltagsgespräche: Drück auf 🎤 und sprich – oder tippe. Die App übersetzt und liest vor.</p>
      <div className={'motor ' + (geraet ? 'ok' : 'aus')}>
        {status === null && 'Prüfe, ob dieses Gerät übersetzen kann …'}
        {status === 'bereit' && <>✓ <strong>Übersetzung auf dem Gerät</strong> – der Text verlässt dein Gerät nicht.</>}
        {status === 'herunterladen' && <>✓ <strong>Übersetzung auf dem Gerät</strong> möglich. Beim ersten Mal wird das Sprachpaket geladen{laden !== null && ` (${Math.round(laden * 100)} %)`}.</>}
        {(status === 'nicht-unterstuetzt' || status === 'nicht-verfuegbar') && (
          <>Dieser Browser kann nicht selbst übersetzen (das geht derzeit mit <strong>Google Chrome am Computer</strong>). Du bekommst passende Sätze aus dem Satzbuch – oder öffnest den Google Übersetzer.</>
        )}
      </div>
      {!kannHoeren() && <p className="hinweis-text">Dieser Browser erkennt keine Sprache. Tipp: Tippe ins Textfeld und nutze das 🎤 auf deiner Handy-Tastatur.</p>}
      {!hatStimme(sprache) && <p className="hinweis-text">Auf diesem Gerät gibt es keine Stimme für {ms.deutsch}. Übersetzungen in {ms.deutsch} werden nur angezeigt.</p>}

      <div className="dolmetsch-gitter">
        {seite('ich')}
        {seite('patient')}
      </div>
      <label className="schalter"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Übersetzung automatisch vorlesen</label>

      {eintraege.length > 0 && (
        <div className="verlauf">
          {eintraege.map((e) => {
            const ziel: VorleseSprache = e.von === 'ich' ? 'de' : sprache;
            const quelle: VorleseSprache = e.von === 'ich' ? sprache : 'de';
            const vorschlaege = e.status === 'ohne' ? aehnlicheSaetze(e.original, quelle) : [];
            return (
              <div key={e.id} className={'blase ' + e.von}>
                <span className="blase-wer">{e.von === 'ich' ? `Ich · ${ms.kurz}` : 'Patientin · DE'}</span>
                <p className="blase-original">{e.original}</p>
                {e.status === 'laeuft' && <p className="hinweis-text">Übersetze …</p>}
                {e.uebersetzung && (
                  <>
                    <p className="blase-uebersetzung" lang={ziel}>{e.uebersetzung} <Vorlesen text={e.uebersetzung} sprache={ziel} /></p>
                    {e.rueck && <p className="blase-rueck">Kontrolle ({ms.kurz}): {e.rueck}</p>}
                    {ziel === 'de' && <button className="chip-knopf" onClick={() => setZeigen(e.uebersetzung!)}>🔍 Zeigen</button>}
                  </>
                )}
                {e.status === 'ohne' && (
                  <div className="ohne-motor">
                    {vorschlaege.length > 0 && (
                      <>
                        <p className="hinweis-text">Passende Sätze aus dem Satzbuch:</p>
                        <ul>
                          {vorschlaege.map((s) => {
                            const zt = ziel === 'de' ? s.de : s.ue[sprache];
                            return <li key={s.id}>{zt} <Vorlesen text={zt} sprache={ziel} /></li>;
                          })}
                        </ul>
                      </>
                    )}
                    <a className="chip-knopf extern" href={googleLink(e.original, quelle, ziel)} target="_blank" rel="noopener noreferrer">
                      Im Google Übersetzer öffnen ↗
                    </a>
                    <p className="hinweis-text">Achtung: Der Text wird an Google geschickt. Keine Namen und keine Gesundheitsdaten!</p>
                  </div>
                )}
              </div>
            );
          })}
          <div ref={ende} />
          <div className="knopf-reihe"><button className="knopf" onClick={() => setEintraege([])}>Verlauf löschen</button></div>
        </div>
      )}
      <p className="hinweis-text">Der Verlauf wird nicht gespeichert. Wenn du die Seite schließt, ist er weg.</p>
      {zeigen && <Zeigen text={zeigen} zu={() => setZeigen(null)} />}
    </>
  );
}

/* ---------- Seite ---------- */

export function Dolmetscher() {
  const { stand, spracheWaehlen } = useFortschritt();
  const [reiter, setReiter] = useState<'satzbuch' | 'frei'>('satzbuch');
  const sprache = stand.sprache;

  return (
    <div className="seite schmal">
      <p className="ueberzeile">Dolmetscher</p>
      <h1>Verstehen und verstanden werden</h1>

      <details className="kasten vorsicht hinweis-klapp">
        <summary><strong>Wichtig:</strong> nur für einfache Alltagsgespräche · keine Namen und Diagnosen sagen</summary>
        <p>Für Aufklärung, Einwilligung, Diagnosen und Medikamente braucht es die Pflegefachkraft, den Arzt oder eine professionelle Dolmetschung.</p>
        <p>Datenschutz: Das <strong>Satzbuch</strong> funktioniert ganz ohne Datenübertragung. Bei der <strong>Spracherkennung</strong> geht die Aufnahme in Chrome an Google, in Safari an Apple.
        Die <strong>Übersetzung auf dem Gerät</strong> (Chrome am Computer) bleibt auf dem Gerät. Der <strong>Google Übersetzer</strong> bekommt den Text.</p>
      </details>

      {!sprache ? (
        <div className="sprach-band">
          <div><h2>Welche Sprache sprichst du?</h2><p>Der Dolmetscher übersetzt zwischen deiner Sprache und Deutsch.</p></div>
          <div className="sprach-wahl">
            {SPRACH_IDS.map((s) => (
              <button key={s} className="sprach-knopf" onClick={() => spracheWaehlen(s)} lang={s}>
                <strong>{SPRACHEN[s].name}</strong><span>{SPRACHEN[s].deutsch}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="reiter">
            <button className={reiter === 'satzbuch' ? 'aktiv' : ''} onClick={() => setReiter('satzbuch')}>📖 Satzbuch</button>
            <button className={reiter === 'frei' ? 'aktiv' : ''} onClick={() => setReiter('frei')}>🎤 Frei sprechen</button>
          </div>
          {reiter === 'satzbuch' ? <Satzbuch key={sprache} sprache={sprache} /> : <FreiSprechen key={sprache} sprache={sprache} />}
        </>
      )}
    </div>
  );
}
