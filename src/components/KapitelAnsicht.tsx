import { useEffect, useRef, useState } from 'react';
import type { Abschnitt, Aufgabe, Kapitel, SchrittId } from '../types';
import { useFortschritt, BESTEHEN } from '../lib/fortschritt';
import { Text, inline } from '../lib/format';
import { auswahl, mischen } from '../lib/zufall';
import { wortAufgaben } from '../lib/generatoren';
import { TabelleAnzeige } from './aufgaben/Aufgaben';
import { Ablauf } from './aufgaben/Ablauf';
import { Formulierungen } from './Formulierungen';
import { Entscheidungen } from './Gespraech';
import { RollenspielKI } from './RollenspielKI';
import { WoerterLernen } from './Woerter';
import { Vorlesen } from './Vorlesen';
import { FALL } from '../content/kurs';

export const SCHRITTE: { id: SchrittId; titel: string; info: string }[] = [
  { id: 'fall', titel: 'Situation', info: `${FALL.pflegerin} und ${FALL.patientin}` },
  { id: 'woerter', titel: 'Wörter', info: 'Bild, Artikel, Aussprache' },
  { id: 'lernen', titel: 'Lernen', info: 'Einfach erklärt' },
  { id: 'saetze', titel: 'Sätze', info: 'Für den Alltag' },
  { id: 'ueben', titel: 'Üben', info: 'Aufgaben in Runden' },
  { id: 'gespraech', titel: 'Gespräch', info: 'Simulation' },
  { id: 'rollenspiel', titel: 'Rollenspiel', info: 'Mit KI sprechen' },
  { id: 'test', titel: 'Test', info: `Bestanden ab ${BESTEHEN} %` },
];

const RUNDE = 10;
const WORT_AUFGABEN = 3;

export function KapitelAnsicht({ k, zurueck }: { k: Kapitel; zurueck: () => void }) {
  const f = useFortschritt();
  const ks = f.stand.k[k.nummer] ?? { s: [] };
  const [schritt, setSchritt] = useState<SchrittId>(() => SCHRITTE.find((s) => !ks.s.includes(s.id))?.id ?? 'fall');
  const navi = useRef<HTMLOListElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    navi.current?.querySelector('.aktiv')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [schritt]);

  const fertig = (s: SchrittId) => f.schrittFertig(k.nummer, s);
  const gehe = (s: SchrittId) => setSchritt(s);
  const nach = (s: SchrittId) => SCHRITTE[SCHRITTE.findIndex((x) => x.id === s) + 1]?.id;
  const fertigUndWeiter = (s: SchrittId) => { fertig(s); const n = nach(s); if (n) gehe(n); };
  const weiterNach = (s: SchrittId) => () => { const n = nach(s); if (n) gehe(n); };

  return (
    <div className="kapitel">
      <aside className="schritte">
        <button className="zurueck" onClick={zurueck}>← Übersicht</button>
        <div className="kapitel-nr">Kapitel {k.nummer}</div>
        <h2 className="kapitel-titel">{k.titel}</h2>
        <ol ref={navi}>
          {SCHRITTE.map((s, i) => {
            const erledigt = ks.s.includes(s.id);
            return (
              <li key={s.id}>
                <button className={'schritt' + (schritt === s.id ? ' aktiv' : '') + (erledigt ? ' erledigt' : '')} onClick={() => gehe(s.id)}>
                  <span className="schritt-nr">{erledigt ? '✓' : i + 1}</span>
                  <span><span className="schritt-titel">{s.titel}</span><span className="schritt-info">{s.info}</span></span>
                </button>
              </li>
            );
          })}
        </ol>
        {ks.t !== undefined && <p className="bestwert">Bester Test: <strong className={ks.t >= BESTEHEN ? 'gut' : ''}>{ks.t} %</strong></p>}
      </aside>

      <div className="inhalt">
        <div className="inhalt-innen">
          {schritt === 'fall' && (
            <>
              <p className="ueberzeile">Situation</p>
              <h1>{k.fall.titel}</h1>
              <div className="fall-karte">
                <div className="vorlesen-ecke"><Vorlesen text={k.fall.text.replace(/\n+/g, ' ')} titel="Text vorlesen" /></div>
                <Text text={k.fall.text} />
              </div>
              <h3>Das lernst du in diesem Kapitel</h3>
              <Text text={k.fall.auftrag} />
              <div className="lernziel"><strong>Ziel:</strong> {k.lernergebnis}</div>
              <div className="knopf-reihe"><button className="knopf primaer" onClick={() => fertigUndWeiter('fall')}>Los geht’s</button></div>
            </>
          )}

          {schritt === 'woerter' && (
            <>
              <p className="ueberzeile">Wörter</p>
              <h1>{k.woerter.length} Wörter für dieses Kapitel</h1>
              <WoerterLernen woerter={k.woerter} onFertig={() => fertig('woerter')} weiter={() => gehe('lernen')} />
              {ks.s.includes('woerter') && <div className="knopf-reihe"><button className="knopf" onClick={() => gehe('lernen')}>Weiter: Lernen</button></div>}
            </>
          )}

          {schritt === 'lernen' && (
            <>
              <p className="ueberzeile">Lernen</p>
              <h1>{k.titel}</h1>
              <nav className="inhaltsverzeichnis">
                {k.abschnitte.map((a, i) => <a key={i} href={`#a${i}`} onClick={(e) => { e.preventDefault(); document.getElementById(`a${i}`)?.scrollIntoView({ behavior: 'smooth' }); }}>{a.titel}</a>)}
              </nav>
              {k.abschnitte.map((a, i) => <AbschnittAnzeige key={i} a={a} id={`a${i}`} />)}
              <div className="knopf-reihe"><button className="knopf primaer" onClick={() => fertigUndWeiter('lernen')}>Weiter: Sätze für den Alltag</button></div>
            </>
          )}

          {schritt === 'saetze' && (
            <>
              <p className="ueberzeile">Sätze für den Alltag</p>
              <h1>{k.formulierungen.length} Sätze, die du jeden Tag brauchst</h1>
              <Formulierungen
                karten={k.formulierungen} gewusst={ks.b ?? []}
                onGewusst={(ids) => f.formulierungenGewusst(k.nummer, ids)}
                onFertig={() => fertig('saetze')} weiter={() => gehe('ueben')}
              />
            </>
          )}

          {schritt === 'ueben' && <Ueben k={k} onFertig={() => fertig('ueben')} weiter={weiterNach('ueben')} />}

          {schritt === 'gespraech' && (
            <>
              <p className="ueberzeile">Gespräch</p>
              <h1>Simulation: Dein Morgen bei {FALL.patientin}</h1>
              <Entscheidungen entscheidungen={k.entscheidungen} onFertig={() => fertig('gespraech')} weiter={weiterNach('gespraech')} />
            </>
          )}

          {schritt === 'rollenspiel' && (
            <>
              <p className="ueberzeile">Rollenspiel mit KI</p>
              <h1>Sprich mit {FALL.patientin} – die KI spielt sie</h1>
              <RollenspielKI kapitel={k.nummer} rollenspiele={k.rollenspiele} weiter={() => gehe('test')} />
            </>
          )}

          {schritt === 'test' && <Test k={k} zurueck={zurueck} />}
        </div>
      </div>
    </div>
  );
}

export function AbschnittAnzeige({ a, id }: { a: Abschnitt; id?: string }) {
  return (
    <section className="abschnitt" id={id}>
      <h2>{a.titel}</h2>
      {a.zitat && <blockquote className="zitat-gross">{a.zitat}</blockquote>}
      {a.text && <Text text={a.text} />}
      {a.karten && (
        <div className={'karten' + (a.folge ? ' folge' : '') + (a.karten.length === 4 ? ' vier' : '')}>
          {a.karten.map((c, i) => (
            <div key={i} className={'karte' + (c.dunkel ? ' dunkel' : '')}>
              <strong>{inline(c.titel)}</strong>
              <span>{inline(c.text)}</span>
            </div>
          ))}
        </div>
      )}
      {a.saetze && (
        <div className="kasten saetze">
          <strong>So kannst du sagen:</strong>
          <ul>{a.saetze.map((s, i) => <li key={i}>{inline(s)} <Vorlesen text={s} /></li>)}</ul>
        </div>
      )}
      {a.tabelle && <TabelleAnzeige t={a.tabelle} />}
      {a.fall && <div className="kasten fall"><strong>Im Haus Lindenhof:</strong> {inline(a.fall)}</div>}
      {a.vorsicht && <div className="kasten vorsicht"><strong>Vorsicht:</strong> {inline(a.vorsicht)}</div>}
      {a.merke && <div className="kasten merke"><strong>Merke:</strong> {inline(a.merke)}</div>}
    </section>
  );
}

function Ueben({ k, onFertig, weiter }: { k: Kapitel; onFertig: () => void; weiter: () => void }) {
  const { stand } = useFortschritt();
  const neueRunde = (): Aufgabe[] => mischen([...auswahl(k.uebungen, RUNDE - WORT_AUFGABEN), ...wortAufgaben(k.woerter, stand.sprache, WORT_AUFGABEN)]);
  const [runde, setRunde] = useState(0);
  const [aufgaben, setAufgaben] = useState(neueRunde);
  return (
    <>
      <p className="ueberzeile">Üben</p>
      <h1>Üben macht sicher</h1>
      <p className="einleitung">
        Jede Runde hat {RUNDE} Aufgaben: zum Thema, zum Hören und zu den Wörtern. Falsche Aufgaben kommen am Ende noch einmal.
      </p>
      <Ablauf
        key={runde} aufgaben={aufgaben} modus="training"
        onFertig={onFertig}
        onNeustart={() => { setAufgaben(neueRunde()); setRunde(runde + 1); }}
        weiter={{ text: 'Weiter: Gespräch', onClick: weiter }}
      />
    </>
  );
}

function Test({ k, zurueck }: { k: Kapitel; zurueck: () => void }) {
  const f = useFortschritt();
  const [lauf, setLauf] = useState(0);
  const [aufgaben, setAufgaben] = useState<Aufgabe[] | null>(null);
  const bester = f.stand.k[k.nummer]?.t;
  const starten = () => { setAufgaben(k.test(f.stand.sprache)); setLauf(lauf + 1); };

  if (!aufgaben) {
    return (
      <>
        <p className="ueberzeile">Kapiteltest</p>
        <h1>Kapitel {k.nummer} abschließen</h1>
        <div className="fall-karte">
          <p>Der Test hat <strong>12 Aufgaben</strong>: Situationen, Hören und Wörter.</p>
          <ul>
            <li>Bestanden ab <strong>{BESTEHEN} %</strong>. Jede Aufgabe zählt einmal.</li>
            <li>Du kannst den Test so oft machen, wie du willst. Es zählt dein bestes Ergebnis.</li>
            <li>Der bestandene Test zählt für deine <strong>Teilnahmebestätigung</strong>.</li>
          </ul>
          {bester !== undefined && <p>Dein bestes Ergebnis bisher: <strong className={bester >= BESTEHEN ? 'gut' : ''}>{bester} %</strong></p>}
        </div>
        <div className="knopf-reihe"><button className="knopf primaer" onClick={starten}>Test starten</button></div>
      </>
    );
  }
  return (
    <>
      <p className="ueberzeile">Kapiteltest</p>
      <h1>Kapitel {k.nummer}: {k.kurz}</h1>
      <Ablauf
        key={lauf} aufgaben={aufgaben} modus="test"
        onFertig={(r, g) => f.testErgebnis(k.nummer, Math.round((r / g) * 100))}
        onNeustart={starten}
        weiter={{ text: 'Zur Übersicht', onClick: zurueck }}
      />
    </>
  );
}
