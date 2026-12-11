import { KAPITEL, INHALTE, FALL, alleWoerter } from '../content/kurs';
import { useFortschritt, BESTEHEN, serie } from '../lib/fortschritt';
import { SPRACHEN, SPRACH_IDS } from '../lib/sprache';
import { sitzt } from '../lib/srs';
import { SCHRITTE } from './KapitelAnsicht';
import { GespraechAnzeige } from './Gespraech';
import type { Route } from '../lib/route';
import type { Stand } from '../types';

/** Abzeichen werden aus dem Lernstand berechnet. */
function abzeichen(s: Stand) {
  const woerter = alleWoerter();
  const n = serie(s.tage);
  return [
    { symbol: '🚀', name: 'Losgelegt', text: 'Den ersten Schritt geschafft.', hat: Object.values(s.k).some((k) => k.s.length > 0) },
    { symbol: '📚', name: '25 Wörter', text: '25 Wörter in der Wiederholung.', hat: woerter.filter((w) => s.w[w.id]).length >= 25 },
    { symbol: '🧠', name: 'Wörter sitzen', text: '10 Wörter dreimal richtig wiederholt.', hat: woerter.filter((w) => sitzt(s.w[w.id])).length >= 10 },
    { symbol: '🗣️', name: 'Mutig gesprochen', text: 'Ein Rollenspiel mit KI gemacht.', hat: Object.values(s.k).some((k) => (k.r ?? []).length > 0) },
    { symbol: '🔥', name: '3 Tage in Folge', text: 'An drei Tagen hintereinander gelernt.', hat: n >= 3 },
    { symbol: '🏆', name: 'Eine Woche', text: 'An sieben Tagen hintereinander gelernt.', hat: n >= 7 },
    ...KAPITEL.filter((k) => INHALTE[k.nummer]).map((k) => ({
      symbol: k.bild, name: `Kapitel ${k.nummer}`, text: `Test „${k.titel}“ bestanden.`, hat: (s.k[k.nummer]?.t ?? 0) >= BESTEHEN,
    })),
  ];
}

export function Start({ gehe }: { gehe: (r: Route) => void }) {
  const { stand, zuruecksetzen, spracheWaehlen } = useFortschritt();
  const bestanden = KAPITEL.filter((k) => (stand.k[k.nummer]?.t ?? 0) >= BESTEHEN).length;
  const woerter = alleWoerter();
  const gelernt = woerter.filter((w) => stand.w[w.id]).length;
  const faellig = woerter.filter((w) => stand.w[w.id] && stand.w[w.id].faellig <= Date.now()).length;
  const tage = serie(stand.tage);

  return (
    <div className="seite">
      <section className="held">
        <div className="held-text">
          <p className="ueberzeile hell">Grundwortschatz Pflege · Österreich</p>
          <h1>Deutsch im Pflegealltag.</h1>
          <p className="held-unter">
            Für Pflegekräfte aus der Slowakei, aus Ungarn, Rumänien und vielen anderen Ländern. Einfaches Deutsch (A2), mit Vorlesen, Übersetzungen und echten Situationen aus Österreich.
          </p>
          <div className="held-kennzahlen">
            <div className="kennzahl"><span>{bestanden} / {KAPITEL.length}</span> Kapitel bestanden</div>
            <div className="kennzahl"><span>{gelernt}</span> Wörter gelernt</div>
            <div className="kennzahl"><span>{tage}</span> {tage === 1 ? 'Tag' : 'Tage'} in Folge</div>
            <div className="kennzahl"><span>{stand.p}</span> Punkte</div>
          </div>
        </div>
        <div className="held-bild" aria-hidden>
          <span>🧑‍⚕️</span><span>💬</span><span>👵</span><span>🩺</span><span>🏥</span><span>🤝</span>
        </div>
      </section>

      <section className="sprach-band">
        <div>
          <h2>Deine Sprache</h2>
          <p>Wörter werden auch in deiner Sprache gezeigt. Du kannst das jederzeit oben ändern.</p>
        </div>
        <div className="sprach-wahl">
          {SPRACH_IDS.map((s) => (
            <button key={s} className={'sprach-knopf' + (stand.sprache === s ? ' aktiv' : '')} onClick={() => spracheWaehlen(s)} lang={s}>
              <strong>{SPRACHEN[s].name}</strong><span>{SPRACHEN[s].deutsch}</span>
            </button>
          ))}
          <button className={'sprach-knopf' + (stand.sprache === '' ? ' aktiv' : '')} onClick={() => spracheWaehlen('')}>
            <strong>Nur Deutsch</strong><span>ohne Übersetzung</span>
          </button>
        </div>
      </section>

      <section className="fall-ueberblick">
        <div>
          <p className="ueberzeile">Die Geschichte im Kurs</p>
          <h2>{FALL.pflegerin} beginnt im {FALL.haus}</h2>
          <dl className="fakten">
            <div><dt>Pflegekraft</dt><dd>{FALL.pflegerinText}</dd></div>
            <div><dt>Einrichtung</dt><dd>{FALL.hausText}</dd></div>
            <div><dt>Bewohnerin</dt><dd>{FALL.patientinText}</dd></div>
            <div><dt>Familie</dt><dd>{FALL.angehoerige}</dd></div>
            <div><dt>Team</dt><dd>{FALL.team}</dd></div>
          </dl>
        </div>
        <div>
          <p className="ueberzeile">Deine Gespräche mit Frau Huber</p>
          <GespraechAnzeige kompakt />
        </div>
      </section>

      <section>
        <h2 className="abschnitt-titel">Die zehn Kapitel</h2>
        <div className="kapitel-gitter">
          {KAPITEL.map((k) => {
            const da = INHALTE[k.nummer];
            const ks = stand.k[k.nummer];
            const anteil = da && ks ? ks.s.length / SCHRITTE.length : 0;
            const ok = (ks?.t ?? 0) >= BESTEHEN;
            return (
              <button key={k.nummer} className={'kapitel-kachel' + (da ? '' : ' bald') + (ok ? ' bestanden' : '')} disabled={!da} onClick={() => gehe({ seite: 'kapitel', nummer: k.nummer })}>
                <span className="kachel-kopf"><span className="nummer">{String(k.nummer).padStart(2, '0')}</span><span className="kachel-symbol" aria-hidden>{k.bild}</span></span>
                <span className="kachel-titel">{k.titel}</span>
                <span className="kachel-leitsatz">{k.leitsatz}</span>
                <span className="kachel-themen">{k.themen}</span>
                <span className="kachel-status">
                  {!da ? 'kommt bald' : ok ? `✓ bestanden (${ks!.t} %)` : anteil ? `${Math.round(anteil * 100)} % gemacht` : 'Starten →'}
                </span>
                {da && <span className="kachel-balken"><span style={{ width: `${anteil * 100}%` }} /></span>}
              </button>
            );
          })}
        </div>
      </section>

      <section className="werkzeug-reihe">
        <div className="werkzeug-band">
          <div>
            <p className="ueberzeile hell">Jeden Tag 5 Minuten</p>
            <h2>Wörter wiederholen</h2>
            <p>{faellig ? `Heute ${faellig === 1 ? 'ist 1 Wort' : `sind ${faellig} Wörter`} fällig.` : gelernt ? 'Heute ist nichts fällig – super!' : 'Lerne zuerst die Wörter in Kapitel 1.'}</p>
          </div>
          <button className="knopf primaer" onClick={() => gehe({ seite: 'woerter' })}>Wörter öffnen</button>
        </div>
        <div className="werkzeug-band dolmetsch-band">
          <div>
            <p className="ueberzeile hell">Im Dienst</p>
            <h2>Dolmetscher</h2>
            <p>Satzbuch mit festen Sätzen – und frei sprechen mit Übersetzung.</p>
          </div>
          <button className="knopf primaer" onClick={() => gehe({ seite: 'dolmetscher' })}>Dolmetscher öffnen</button>
        </div>
        <div className="werkzeug-band notfall-band">
          <div>
            <p className="ueberzeile hell">Zum Ausdrucken</p>
            <h2>Notfall-Spickzettel</h2>
            <p>144, 122, 133, 112 – und die richtigen Sätze am Telefon.</p>
          </div>
          <button className="knopf primaer" onClick={() => gehe({ seite: 'notfall' })}>Spickzettel öffnen</button>
        </div>
      </section>

      <section>
        <h2 className="abschnitt-titel">Deine Abzeichen</h2>
        <div className="abzeichen-gitter">
          {abzeichen(stand).map((a) => (
            <div key={a.name} className={'abzeichen' + (a.hat ? ' hat' : '')}>
              <span className="abzeichen-symbol" aria-hidden>{a.hat ? a.symbol : '🔒'}</span>
              <strong>{a.name}</strong>
              <span>{a.text}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className="fusszeile">
        <p>
          Dein Lernstand wird nur in diesem Browser auf diesem Gerät gespeichert – ohne Anmeldung, ohne Datenübertragung.
          Die <button className="link-knopf" onClick={() => gehe({ seite: 'bestaetigung' })}>Teilnahmebestätigung</button> bekommst
          du, wenn du alle Kapiteltests bestanden hast.
        </p>
        <p>Alle Namen, Personen und Einrichtungen im Kurs sind erfunden. Angaben in [eckigen Klammern] sind Platzhalter und werden vor dem Einsatz ergänzt.</p>
        <button className="link-knopf" onClick={() => { if (confirm('Gesamten Lernstand löschen?')) zuruecksetzen(); }}>Lernstand löschen</button>
      </footer>
    </div>
  );
}
