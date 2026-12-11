import type { Kapitel } from '../types';
import { kapitel01 } from './kapitel01';

export interface KapitelInfo { nummer: number; titel: string; kurz: string; themen: string; leitsatz: string; bild: string }

/** Kursplan: zehn Kapitel. Die sieben Themenbereiche des Auftrags plus drei Ergänzungen (2, 5, 10). */
export const KAPITEL: KapitelInfo[] = [
  {
    nummer: 1, titel: 'Mit Patienten sprechen', kurz: 'Patientenkommunikation', bild: '💬',
    leitsatz: 'Erst fragen, dann handeln.',
    themen: 'Begrüßen und vorstellen, Sie und Name, erklären und um Erlaubnis fragen, Fragen stellen, nachfragen, Dialekt verstehen',
  },
  {
    nummer: 2, titel: 'Körper, Schmerz und Ausscheidung', kurz: 'Körper', bild: '🫀',
    leitsatz: 'Wo tut es weh – und wie stark?',
    themen: 'Körperteile (Bildwörterbuch), Schmerzen erfragen (Skala 0–10), Toilette, Inkontinenz, Haut, respektvolle Wörter',
  },
  {
    nummer: 3, titel: 'Medizinische Grundbegriffe', kurz: 'Grundbegriffe', bild: '🩺',
    leitsatz: 'Fachwort für das Team, einfaches Wort für den Patienten.',
    themen: 'Vitalzeichen (Blutdruck, Puls, Temperatur), Medikamente, Hilfsmittel, häufige Krankheiten, Fachwort ↔ Alltagswort',
  },
  {
    nummer: 4, titel: 'Notfall: Nummern und richtig handeln', kurz: 'Notfall', bild: '🚑',
    leitsatz: 'Ruhig bleiben. Hilfe holen. Klar sprechen.',
    themen: 'Notrufnummern 144, 122, 133, 112, 1450, Notruf absetzen (5 W), Sturz, Atemnot, Bewusstlosigkeit, interne Abläufe',
  },
  {
    nummer: 5, titel: 'Dokumentation und Dienstübergabe', kurz: 'Übergabe', bild: '📋',
    leitsatz: 'Was nicht dokumentiert ist, ist nicht passiert.',
    themen: 'Pflegebericht schreiben, Übergabe, Telefonat mit dem Arzt (SBAR), Zahlen und Uhrzeiten, Abkürzungen',
  },
  {
    nummer: 6, titel: 'Empathie und Angehörigengespräche', kurz: 'Soziale Kompetenz', bild: '🤝',
    leitsatz: 'Gefühle ernst nehmen – auch wenn die Sprache fehlt.',
    themen: 'Empathie zeigen, aktives Zuhören, schwierige Gespräche mit Angehörigen, Beschwerden, Demenz, Trauer, Grenzen setzen',
  },
  {
    nummer: 7, titel: 'Medizinische Einrichtungen in Österreich', kurz: 'Einrichtungen', bild: '🏥',
    leitsatz: 'Wer macht was – und wohin geht der Patient?',
    themen: 'Krankenhaus, Ambulanz, Hausarzt, Facharzt, Pflegeheim, Reha, Hospiz, e-card und Sozialversicherung',
  },
  {
    nummer: 8, titel: 'Hilfsdienste und soziale Unterstützung', kurz: 'Hilfsdienste', bild: '🏠',
    leitsatz: 'Niemand muss alles allein schaffen.',
    themen: 'Caritas, Hilfswerk, Volkshilfe, Rotes Kreuz, Diakonie, mobile Pflege, Essen auf Rädern, Pflegegeld, 24-Stunden-Betreuung',
  },
  {
    nummer: 9, titel: 'Rechtlicher Rahmen der Pflege', kurz: 'Recht', bild: '⚖️',
    leitsatz: 'Deine Rechte und Pflichten kennen gibt Sicherheit.',
    themen: 'GuKG und Berufsgruppen, Nostrifizierung, Verschwiegenheit, Datenschutz, Patientenverfügung, Heimaufenthaltsgesetz, Arbeitsrecht',
  },
  {
    nummer: 10, titel: 'Alltag im Team', kurz: 'Team', bild: '👥',
    leitsatz: 'Gute Zusammenarbeit beginnt mit einer klaren Frage.',
    themen: 'Dienstplan, Krankmeldung, um Hilfe bitten, Kritik und Missverständnisse, Small Talk, Kolleginnen aus vielen Ländern',
  },
];

export const INHALTE: Record<number, Kapitel> = { 1: kapitel01 };

export const verfuegbar = () => KAPITEL.filter((k) => INHALTE[k.nummer]);

/** Der durchgängige Praxisfall. Alle Namen und Orte sind erfunden. */
export const FALL = {
  pflegerin: 'Ilona',
  pflegerinText: 'Ilona Szabó (34) aus Győr in Ungarn, Pflegefachassistentin, seit zwei Wochen in Österreich',
  haus: 'Haus Lindenhof',
  hausText: 'Pflegeheim (fiktiv) in Ybbsfeld, Niederösterreich – 60 Bewohnerinnen und Bewohner',
  patientin: 'Frau Huber',
  patientinText: 'Theresia Huber (84), früher Bäuerin im Mostviertel. Sie spricht Dialekt, hört links schlecht und hat Diabetes. Nach einem Sturz und einer Hüftoperation lebt sie seit drei Wochen im Lindenhof.',
  team: 'Stationsleitung Sabine Leitner (DGKP) · Kollege Patrik aus Bratislava · Kollegin Ioana aus Cluj',
  angehoerige: 'Tochter Monika Lechner (56) besucht ihre Mutter fast jeden Tag.',
};

/** Alle Wörter aller ausgearbeiteten Kapitel, mit Kapitelnummer. */
export const alleWoerter = () => Object.values(INHALTE).flatMap((k) => k.woerter.map((w) => ({ ...w, kapitel: k.nummer })));
