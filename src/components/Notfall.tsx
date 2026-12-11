import { Vorlesen } from './Vorlesen';

/** Notrufnummern in Österreich. Vor dem Einsatz prüfen; Platzhalter in eckigen Klammern sind von der Einrichtung zu ergänzen. */
const NUMMERN: { nummer: string; name: string; wann: string; wichtig?: boolean }[] = [
  { nummer: '144', name: 'Rettung', wann: 'medizinischer Notfall: Bewusstlosigkeit, Atemnot, Brustschmerz, schwerer Sturz', wichtig: true },
  { nummer: '122', name: 'Feuerwehr', wann: 'Feuer, Rauch, Gasgeruch, eingeklemmte Person', wichtig: true },
  { nummer: '133', name: 'Polizei', wann: 'Gewalt, Einbruch, vermisste Person (z. B. Bewohner mit Demenz weggegangen)', wichtig: true },
  { nummer: '112', name: 'Euro-Notruf', wann: 'in ganz Europa, auch ohne SIM-Karte; wird weitergeleitet', wichtig: true },
  { nummer: '1450', name: 'Gesundheitsberatung', wann: 'kein Notfall, aber du bist unsicher: Was soll ich tun? Wohin soll die Person?' },
  { nummer: '141', name: 'Ärztenotdienst', wann: 'nachts und am Wochenende – nicht in allen Bundesländern, sonst 1450' },
  { nummer: '01 406 43 43', name: 'Vergiftungsinformationszentrale', wann: 'falsche Tabletten, Putzmittel getrunken – rund um die Uhr' },
  { nummer: '142', name: 'Telefonseelsorge', wann: 'Krise, Sorgen, Suizidgedanken – auch für dich selbst' },
  { nummer: 'SMS 0800 133 133', name: 'Gehörlosen-Notruf', wann: 'Notruf per SMS an die Polizei für gehörlose und hörbehinderte Menschen' },
];

const INTERN = [
  { name: 'Hausinterner Notruf', nummer: '[Nummer eintragen]' },
  { name: 'Stationsleitung / diensthabende DGKP', nummer: '[Nummer eintragen]' },
  { name: 'Ärztin / Arzt der Einrichtung', nummer: '[Nummer eintragen]' },
  { name: 'Adresse der Einrichtung (für den Notruf)', nummer: '[Straße, Hausnummer, Ort]' },
];

const ANRUF = [
  'Hier ist Ilona Szabó, Pflegekraft im Pflegeheim Haus Lindenhof.',
  'Die Adresse ist: [Straße, Hausnummer, Ort], Wohnbereich 2, Zimmer 12.',
  'Eine Bewohnerin, 84 Jahre alt, ist gestürzt.',
  'Sie reagiert nicht, aber sie atmet.',
  'Sie atmet nicht. Ich beginne mit der Wiederbelebung.',
  'Meine Telefonnummer für Rückfragen ist …',
];

export function Notfall() {
  return (
    <div className="seite schmal notfall">
      <div className="nicht-drucken">
        <p className="ueberzeile">Notfall-Spickzettel</p>
        <h1>Im Notfall: ruhig bleiben, Hilfe holen, klar sprechen</h1>
        <p className="einleitung">
          Die wichtigsten Nummern und Sätze für einen Notfall. Druck den Zettel aus und trag die Nummern deiner Einrichtung ein.
          Mehr dazu lernst du in <strong>Kapitel 4</strong>.
        </p>
        <div className="knopf-reihe links"><button className="knopf primaer" onClick={() => window.print()}>Drucken / als PDF speichern</button></div>
      </div>

      <article className="spickzettel">
        <h2 className="druck-titel">Notruf in Österreich</h2>
        <div className="notruf-gitter">
          {NUMMERN.filter((n) => n.wichtig).map((n) => (
            <a key={n.nummer} className="notruf" href={`tel:${n.nummer}`}>
              <span className="notruf-nummer">{n.nummer}</span>
              <strong>{n.name}</strong>
              <span>{n.wann}</span>
            </a>
          ))}
        </div>

        <div className="tabelle-rahmen">
          <table className="tabelle">
            <thead><tr><th>Nummer</th><th>Wer?</th><th>Wann?</th></tr></thead>
            <tbody>
              {NUMMERN.filter((n) => !n.wichtig).map((n) => (
                <tr key={n.nummer}><td className="nummer-zelle">{n.nummer}</td><td>{n.name}</td><td>{n.wann}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3>In meiner Einrichtung</h3>
        <div className="tabelle-rahmen">
          <table className="tabelle">
            <tbody>{INTERN.map((n) => <tr key={n.name}><td>{n.name}</td><td className="platzhalter">{n.nummer}</td></tr>)}</tbody>
          </table>
        </div>

        <h3>Notruf richtig machen: die 5 W</h3>
        <ol className="fuenf-w">
          <li><strong>Wo</strong> ist der Notfall? – Adresse, Stock, Zimmer</li>
          <li><strong>Was</strong> ist passiert? – Sturz, Atemnot, bewusstlos …</li>
          <li><strong>Wie viele</strong> Personen sind betroffen?</li>
          <li><strong>Welche</strong> Verletzungen oder Beschwerden? – Atmet die Person?</li>
          <li><strong>Warten</strong> auf Rückfragen – nicht selbst auflegen!</li>
        </ol>

        <h3>Diese Sätze helfen dir am Telefon</h3>
        <ul className="anruf-saetze">
          {ANRUF.map((s) => <li key={s}><span className="nicht-drucken"><Vorlesen text={s.replace(/\[[^\]]+\]/g, '')} /></span> {s}</li>)}
        </ul>

        <div className="kasten merke">
          <strong>Merke:</strong> Zuerst Hilfe holen (Klingel, Kollegin, Notruf) – dann bei der Person bleiben. Die Leitstelle hilft dir am Telefon, zum Beispiel bei der Wiederbelebung.
          Sag immer der Stationsleitung Bescheid und dokumentiere den Notfall.
        </div>
        <p className="hinweis-text">Stand: Dezember 2026. Nummern vor dem Ausdrucken prüfen. Angaben in [eckigen Klammern] trägt deine Einrichtung ein.</p>
      </article>
    </div>
  );
}
