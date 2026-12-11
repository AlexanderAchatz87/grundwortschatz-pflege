import { INHALTE, alleWoerter } from './content/kurs';
import { useFortschritt } from './lib/fortschritt';
import { useRoute } from './lib/route';
import { SPRACHEN, SPRACH_IDS } from './lib/sprache';
import type { Sprache } from './types';
import { Start } from './components/Start';
import { KapitelAnsicht } from './components/KapitelAnsicht';
import { Wortschatz } from './components/Wortschatz';
import { Notfall } from './components/Notfall';
import { Dolmetscher } from './components/Dolmetscher';
import { Bestaetigung } from './components/Bestaetigung';

export function App() {
  const { stand, spracheWaehlen, langsamSetzen } = useFortschritt();
  const [route, gehe] = useRoute();
  const start = () => gehe({ seite: 'start' });
  const kapitel = route.seite === 'kapitel' ? INHALTE[route.nummer] : undefined;
  const faellig = alleWoerter().filter((w) => stand.w[w.id] && stand.w[w.id].faellig <= Date.now()).length;

  return (
    <div className="app">
      <header className="leiste">
        <button className="markenlogo" onClick={start} aria-label="Zur Übersicht">
          <img src="./icon.svg" alt="" />
          <span><strong>Grundwortschatz Pflege</strong><small>Deutsch im Pflegealltag in Österreich</small></span>
        </button>
        <nav className="navi">
          <button className={route.seite === 'start' || route.seite === 'kapitel' ? 'aktiv' : ''} onClick={start}>Kurs</button>
          <button className={route.seite === 'woerter' ? 'aktiv' : ''} onClick={() => gehe({ seite: 'woerter' })}>
            Wörter{faellig > 0 && <span className="zaehler">{faellig}</span>}
          </button>
          <button className={route.seite === 'dolmetscher' ? 'aktiv' : ''} onClick={() => gehe({ seite: 'dolmetscher' })}>Dolmetscher</button>
          <button className={'notfall-navi' + (route.seite === 'notfall' ? ' aktiv' : '')} onClick={() => gehe({ seite: 'notfall' })}>Notfall</button>
          <button className={route.seite === 'bestaetigung' ? 'aktiv' : ''} onClick={() => gehe({ seite: 'bestaetigung' })}>Bestätigung</button>
        </nav>
        <div className="einstellungen">
          <label className="sprach-select" title="Sprache für Übersetzungen">
            <span aria-hidden>🌐</span>
            <select value={stand.sprache} onChange={(e) => spracheWaehlen(e.target.value as Sprache | '')} aria-label="Sprache für Übersetzungen">
              <option value="">Deutsch</option>
              {SPRACH_IDS.map((s) => <option key={s} value={s}>{SPRACHEN[s].kurz} · {SPRACHEN[s].name}</option>)}
            </select>
          </label>
          <button className={'tempo' + (stand.langsam ? ' aktiv' : '')} onClick={() => langsamSetzen(!stand.langsam)} title="Langsam vorlesen" aria-pressed={stand.langsam}>🐢</button>
        </div>
      </header>
      <main className="hauptbereich">
        {route.seite === 'start' && <Start gehe={gehe} />}
        {route.seite === 'kapitel' && (kapitel ? <KapitelAnsicht key={kapitel.nummer} k={kapitel} zurueck={start} /> : <Start gehe={gehe} />)}
        {route.seite === 'woerter' && <Wortschatz />}
        {route.seite === 'dolmetscher' && <Dolmetscher />}
        {route.seite === 'notfall' && <Notfall />}
        {route.seite === 'bestaetigung' && <Bestaetigung zumKurs={start} />}
      </main>
      <footer className="marke-fuss">
        <img src="./logo-asc.png" alt="ASC – Achatz Strategie Consulting" />
        <span>Alexander Achatz BA MA · achatz-consulting.at</span>
      </footer>
    </div>
  );
}
