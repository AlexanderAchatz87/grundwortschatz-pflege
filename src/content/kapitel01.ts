import type { Aufgabe, Kapitel, Wort } from '../types';
import { auswahl, mischen } from '../lib/zufall';
import { wortAufgaben } from '../lib/generatoren';

// Übersetzungen (SK, HU, RO): Entwurf, vor dem Einsatz muttersprachlich prüfen lassen.
const woerter: Wort[] = [
  {
    id: 'bewohnerin', de: 'die Bewohnerin', wortart: 'nomen', plural: 'die Bewohnerinnen', bild: '👵',
    formen: 'männlich: der Bewohner', beispiel: 'Frau Huber ist Bewohnerin im Haus Lindenhof.',
    ue: { sk: 'obyvateľka (klientka)', hu: 'lakó (nő)', ro: 'rezidenta' },
  },
  {
    id: 'patient', de: 'der Patient', wortart: 'nomen', plural: 'die Patienten', bild: '🧑‍🦳',
    formen: 'weiblich: die Patientin', beispiel: 'Der Patient in Zimmer 5 hat Schmerzen.',
    ue: { sk: 'pacient', hu: 'beteg (páciens)', ro: 'pacientul' },
  },
  {
    id: 'pflegekraft', de: 'die Pflegekraft', wortart: 'nomen', plural: 'die Pflegekräfte', bild: '🧑‍⚕️',
    beispiel: 'Ich bin Ilona, Ihre Pflegekraft heute.',
    ue: { sk: 'ošetrovateľ / ošetrovateľka', hu: 'ápoló', ro: 'asistentul / asistenta (personal de îngrijire)' },
  },
  {
    id: 'angehoerige', de: 'die Angehörigen', wortart: 'nomen', plural: 'nur Mehrzahl', bild: '👨‍👩‍👧',
    beispiel: 'Die Angehörigen kommen am Nachmittag zu Besuch.',
    ue: { sk: 'príbuzní', hu: 'hozzátartozók', ro: 'aparținătorii (rudele)' },
  },
  {
    id: 'arzt', de: 'der Arzt', wortart: 'nomen', plural: 'die Ärzte', bild: '🩺',
    formen: 'weiblich: die Ärztin', beispiel: 'Der Arzt kommt am Dienstag zur Visite.',
    ue: { sk: 'lekár', hu: 'orvos', ro: 'medicul' },
  },
  {
    id: 'zimmer', de: 'das Zimmer', wortart: 'nomen', plural: 'die Zimmer', bild: '🚪',
    beispiel: 'Frau Huber wohnt in Zimmer 12.',
    ue: { sk: 'izba', hu: 'szoba', ro: 'camera' },
  },
  {
    id: 'bett', de: 'das Bett', wortart: 'nomen', plural: 'die Betten', bild: '🛏️',
    beispiel: 'Möchten Sie noch im Bett bleiben?',
    ue: { sk: 'posteľ', hu: 'ágy', ro: 'patul' },
  },
  {
    id: 'klingel', de: 'die Klingel', wortart: 'nomen', plural: 'die Klingeln', bild: '🔔',
    beispiel: 'Bitte drücken Sie die Klingel, wenn Sie etwas brauchen.',
    oesterreich: 'oft auch: der Rufknopf, „läuten“',
    ue: { sk: 'zvonček (privolávacie tlačidlo)', hu: 'nővérhívó (csengő)', ro: 'soneria (butonul de apel)' },
  },
  {
    id: 'brille', de: 'die Brille', wortart: 'nomen', plural: 'die Brillen', bild: '👓',
    beispiel: 'Hier ist Ihre Brille, Frau Huber.',
    ue: { sk: 'okuliare', hu: 'szemüveg', ro: 'ochelarii' },
  },
  {
    id: 'hoergeraet', de: 'das Hörgerät', wortart: 'nomen', plural: 'die Hörgeräte', bild: '🦻',
    beispiel: 'Ich setze Ihnen jetzt das Hörgerät ein.',
    ue: { sk: 'načúvací prístroj', hu: 'hallókészülék', ro: 'aparatul auditiv' },
  },
  {
    id: 'zahnprothese', de: 'die Zahnprothese', wortart: 'nomen', plural: 'die Zahnprothesen', bild: '🦷',
    beispiel: 'Möchten Sie Ihre Zahnprothese jetzt einsetzen?',
    oesterreich: 'auch: das Gebiss, „die Dritten“',
    ue: { sk: 'zubná protéza', hu: 'fogsor (műfogsor)', ro: 'proteza dentară' },
  },
  {
    id: 'hausschuh', de: 'der Hausschuh', wortart: 'nomen', plural: 'die Hausschuhe', bild: '🥿',
    beispiel: 'Bitte ziehen Sie die Hausschuhe an, dann rutschen Sie nicht.',
    oesterreich: 'die Patschen (Mehrzahl): „Wo san meine Patschen?“',
    ue: { sk: 'papuča', hu: 'papucs', ro: 'papucul' },
  },
  {
    id: 'polster', de: 'der Polster', wortart: 'nomen', plural: 'die Polster', bild: '☁️',
    beispiel: 'Soll ich Ihnen noch einen Polster geben?',
    oesterreich: 'In Deutschland sagt man: das Kissen.',
    ue: { sk: 'vankúš', hu: 'párna', ro: 'perna' },
  },
  {
    id: 'tuchent', de: 'die Tuchent', wortart: 'nomen', plural: 'die Tuchenten', bild: '🛌',
    beispiel: 'Ist Ihnen kalt? Ich hole Ihnen eine zweite Tuchent.',
    oesterreich: 'In Deutschland sagt man: die Bettdecke.',
    ue: { sk: 'perina', hu: 'paplan (dunyha)', ro: 'plapuma' },
  },
  {
    id: 'toilette', de: 'die Toilette', wortart: 'nomen', plural: 'die Toiletten', bild: '🚽',
    beispiel: 'Müssen Sie auf die Toilette?',
    oesterreich: 'das WC; Dialekt: das Häusl („I muass aufs Häusl“)',
    ue: { sk: 'toaleta (WC)', hu: 'vécé (mosdó)', ro: 'toaleta' },
  },
  {
    id: 'schmerz', de: 'der Schmerz', wortart: 'nomen', plural: 'die Schmerzen', bild: '🤕',
    beispiel: 'Haben Sie Schmerzen? Wo tut es weh?',
    oesterreich: 'Dialekt: „Des tuat weh“; Kopfweh, Bauchweh, Kreuzweh',
    ue: { sk: 'bolesť', hu: 'fájdalom', ro: 'durerea' },
  },
  {
    id: 'tablette', de: 'die Tablette', wortart: 'nomen', plural: 'die Tabletten', bild: '💊',
    beispiel: 'Hier sind Ihre Tabletten für den Morgen.',
    ue: { sk: 'tabletka', hu: 'tabletta', ro: 'tableta (comprimatul)' },
  },
  {
    id: 'fruehstueck', de: 'das Frühstück', wortart: 'nomen', plural: 'die Frühstücke', bild: '🥐',
    beispiel: 'Möchten Sie zum Frühstück einen Kaffee oder einen Tee?',
    oesterreich: 'Dazu gibt es oft eine Semmel (= Brötchen).',
    ue: { sk: 'raňajky', hu: 'reggeli', ro: 'micul dejun' },
  },
  {
    id: 'fragen', de: 'fragen', wortart: 'verb', bild: '❓', formen: 'ich frage – ich habe gefragt',
    beispiel: 'Ich frage die Stationsleitung.',
    ue: { sk: 'pýtať sa', hu: 'kérdezni', ro: 'a întreba' },
  },
  {
    id: 'erklaeren', de: 'erklären', wortart: 'verb', bild: '🗣️', formen: 'ich erkläre – ich habe erklärt',
    beispiel: 'Ich erkläre Ihnen kurz, was ich jetzt mache.',
    ue: { sk: 'vysvetliť', hu: 'elmagyarázni', ro: 'a explica' },
  },
  {
    id: 'helfen', de: 'helfen', wortart: 'verb', bild: '🤝', formen: 'ich helfe, Sie helfen, er hilft – ich habe geholfen',
    beispiel: 'Darf ich Ihnen beim Anziehen helfen?',
    ue: { sk: 'pomôcť', hu: 'segíteni', ro: 'a ajuta' },
  },
  {
    id: 'wiederholen', de: 'wiederholen', wortart: 'verb', bild: '🔁', formen: 'ich wiederhole – ich habe wiederholt',
    beispiel: 'Können Sie das bitte wiederholen?',
    ue: { sk: 'zopakovať', hu: 'megismételni', ro: 'a repeta' },
  },
  {
    id: 'verstehen', de: 'verstehen', wortart: 'verb', bild: '💡', formen: 'ich verstehe – ich habe verstanden',
    beispiel: 'Entschuldigung, ich habe Sie nicht verstanden.',
    ue: { sk: 'rozumieť', hu: 'érteni', ro: 'a înțelege' },
  },
  {
    id: 'muede', de: 'müde', wortart: 'adjektiv', bild: '😴',
    beispiel: 'Sind Sie noch müde? Haben Sie gut geschlafen?',
    ue: { sk: 'unavený / unavená', hu: 'fáradt', ro: 'obosit / obosită' },
  },
  {
    id: 'schwindlig', de: 'schwindlig', wortart: 'adjektiv', bild: '😵‍💫',
    beispiel: 'Ist Ihnen schwindlig? Dann bleiben Sie bitte sitzen.',
    ue: { sk: 'mať závrat („točí sa mi hlava“)', hu: 'szédül („szédülök“)', ro: 'amețit / amețită' },
  },
  {
    id: 'uebel', de: 'übel', wortart: 'adjektiv', bild: '🤢',
    beispiel: 'Ist Ihnen übel? Haben Sie erbrochen?',
    oesterreich: 'Dialekt: „Mir is ned guat“ oder „Mir is schlecht“',
    ue: { sk: 'nevoľno („je mi nevoľno“)', hu: 'hányingere van („rosszul vagyok“)', ro: 'greață („mi-e greață“)' },
  },
  {
    id: 'wie-bitte', de: 'Wie bitte?', wortart: 'ausdruck', bild: '👂',
    beispiel: 'Wie bitte? Können Sie das noch einmal sagen?',
    ue: { sk: 'Prosím? (Ako, prosím?)', hu: 'Tessék? (Elnézést, hogyan?)', ro: 'Poftim?' },
  },
  {
    id: 'darf-ich', de: 'Darf ich …?', wortart: 'ausdruck', bild: '🙋',
    beispiel: 'Darf ich hereinkommen?',
    ue: { sk: 'Môžem …?', hu: 'Szabad …? (Megengedi, hogy …?)', ro: 'Îmi permiteți să …?' },
  },
  {
    id: 'gruess-gott', de: 'Grüß Gott', wortart: 'ausdruck', bild: '👋',
    beispiel: 'Grüß Gott, Frau Huber! Wie geht es Ihnen?',
    oesterreich: 'Typischer Gruß in Österreich, den ganzen Tag. Auch: Guten Morgen, Guten Tag.',
    ue: { sk: 'Dobrý deň', hu: 'Jó napot (kívánok)', ro: 'Bună ziua' },
  },
  {
    id: 'entschuldigung', de: 'Entschuldigung', wortart: 'ausdruck', bild: '🙏',
    beispiel: 'Entschuldigung, das wollte ich nicht.',
    ue: { sk: 'Prepáčte', hu: 'Elnézést (Bocsánat)', ro: 'Scuzați-mă' },
  },
];

const uebungen: Aufgabe[] = [
  // ---- Begrüßen und Anrede ----
  {
    id: 'anrede-1', typ: 'mc', frage: 'Du gehst am Morgen zu Frau Huber. Was sagst du?',
    optionen: ['„Guten Morgen, Frau Huber!“', '„Guten Morgen, Oma!“', '„Hallo Theresia!“', '„Morgen, Schatzi!“'], loesung: 0,
    erklaerung: 'Patientinnen und Patienten sprichst du mit **Sie**, **Frau/Herr** und dem **Nachnamen** an. „Oma“ oder „Schatzi“ sind respektlos – auch wenn es lieb gemeint ist.',
  },
  {
    id: 'anrede-2', typ: 'mc', frage: 'Welcher Satz ist richtig?',
    optionen: ['„Wie geht es Ihnen, Herr Bauer?“', '„Wie geht es dir, Herr Bauer?“', '„Wie geht es euch, Herr Bauer?“'], loesung: 0, fest: true,
    erklaerung: 'Zu einer Person in der Sie-Form: **Ihnen** (Dativ von „Sie“). „Dir“ ist die Du-Form.',
  },
  {
    id: 'anrede-3', typ: 'mehrfach', frage: 'Was gehört zu einer guten Begrüßung im Patientenzimmer? (mehrere richtig)',
    optionen: ['anklopfen und kurz warten', 'den Namen der Patientin sagen', 'sich mit Namen und Funktion vorstellen', 'sofort das Licht und das Fenster aufmachen', 'laut von der Tür aus rufen'],
    loesungen: [0, 1, 2],
    erklaerung: 'Anklopfen, begrüßen, vorstellen: „Guten Morgen, Frau Huber. Ich bin Ilona, Ihre Pflegekraft heute.“ Erst dann fragst du, ob du Licht oder Fenster aufmachen darfst.',
  },
  {
    id: 'gruss-zeit', typ: 'zuordnen', frage: 'Welcher Gruß passt zu welcher Uhrzeit?',
    paare: [['7:00 Uhr', 'Guten Morgen!'], ['14:00 Uhr', 'Grüß Gott! / Guten Tag!'], ['19:00 Uhr', 'Guten Abend!'], ['21:30 Uhr, beim Hinausgehen', 'Gute Nacht! Schlafen Sie gut.']],
    erklaerung: '„Grüß Gott“ kannst du in Österreich den ganzen Tag sagen.',
  },
  {
    id: 'vorstellen', typ: 'reihenfolge', frage: 'Bring die Sätze in die richtige Reihenfolge.',
    elemente: ['*klopft an die Tür*', '„Guten Morgen, Frau Huber.“', '„Ich bin Ilona, Ihre Pflegekraft heute.“', '„Wie geht es Ihnen?“'],
    erklaerung: 'Anklopfen → Gruß mit Namen → vorstellen → nach dem Befinden fragen.',
  },
  // ---- Erklären und um Erlaubnis fragen ----
  {
    id: 'erlaubnis-1', typ: 'mc', frage: 'Du möchtest Frau Huber beim Waschen helfen. Was ist am besten?',
    optionen: [
      '„Ich möchte Ihnen jetzt beim Waschen helfen. Ist das in Ordnung?“',
      '„So, jetzt waschen wir uns!“',
      'Ohne etwas zu sagen die Decke wegnehmen.',
      '„Schnell, ich habe nicht viel Zeit.“',
    ], loesung: 0,
    erklaerung: 'Immer **erklären** und **um Erlaubnis fragen**. Das „Pflege-Wir“ („Jetzt waschen wir uns“) klingt wie mit einem Kind – das vermeidest du.',
  },
  {
    id: 'erlaubnis-2', typ: 'zuordnen', frage: 'Was sagst du? Ordne zu.',
    paare: [
      ['Du willst ins Zimmer gehen.', '„Darf ich hereinkommen?“'],
      ['Du willst den Blutdruck messen.', '„Ich messe jetzt Ihren Blutdruck.“'],
      ['Du willst das Fenster öffnen.', '„Darf ich das Fenster aufmachen?“'],
      ['Du bist fertig.', '„So, fertig. Danke, Frau Huber!“'],
    ],
  },
  {
    id: 'erlaubnis-3', typ: 'text', frage: 'Ergänze: „___ ich Ihnen beim Aufstehen helfen?“',
    loesungen: ['Darf', 'Kann', 'Soll'], platzhalter: 'ein Wort',
    erklaerung: '**Darf** ich …? / **Soll** ich …? / **Kann** ich …? – Mit diesen Fragen bittest du um Erlaubnis oder bietest Hilfe an.',
  },
  {
    id: 'pflege-wir', typ: 'kategorien', frage: 'Respektvoll oder nicht? Sortiere die Sätze.',
    kategorien: ['respektvoll', 'nicht respektvoll'],
    elemente: [
      ['„Darf ich Ihnen die Haare kämmen?“', 0],
      ['„Jetzt trinken wir brav unser Wasserl.“', 1],
      ['„Möchten Sie lieber Tee oder Kaffee?“', 0],
      ['„Na, Omi, wie geht’s uns heute?“', 1],
      ['„Ich mache jetzt den Vorhang zu.“', 0],
      ['„Du musst jetzt aufstehen.“', 1],
    ],
    erklaerung: 'Respektvoll: Sie-Form, Name, Auswahl anbieten, erklären. Nicht respektvoll: Kindersprache, „wir“ statt „Sie“, Verniedlichungen, Du-Form.',
  },
  // ---- Fragen stellen ----
  {
    id: 'fragen-1', typ: 'zuordnen', frage: 'Welche Frage passt?',
    paare: [
      ['Du willst wissen, wo der Schmerz ist.', '„Wo tut es weh?“'],
      ['Du willst wissen, seit wann.', '„Seit wann haben Sie die Schmerzen?“'],
      ['Du willst wissen, wie stark.', '„Wie stark ist der Schmerz von 0 bis 10?“'],
      ['Du willst wissen, wie die Nacht war.', '„Haben Sie gut geschlafen?“'],
    ],
  },
  {
    id: 'fragen-2', typ: 'kategorien', frage: 'Ja/Nein-Frage oder W-Frage?',
    kategorien: ['Ja/Nein-Frage', 'W-Frage'],
    elemente: [
      ['Haben Sie Schmerzen?', 0], ['Wo tut es weh?', 1], ['Möchten Sie etwas trinken?', 0],
      ['Wann haben Sie zuletzt gegessen?', 1], ['Ist Ihnen kalt?', 0], ['Was brauchen Sie?', 1],
    ],
    erklaerung: 'Ja/Nein-Fragen beginnen mit dem **Verb** (Haben, Ist, Möchten). W-Fragen beginnen mit **W** (Wo, Wann, Was, Wie, Wer, Warum). Für Menschen mit Demenz sind Ja/Nein-Fragen oft leichter.',
  },
  {
    id: 'fragen-3', typ: 'text', frage: 'Ergänze das Fragewort: „___ geht es Ihnen heute?“',
    loesungen: ['Wie'], platzhalter: 'Fragewort',
  },
  {
    id: 'fragen-4', typ: 'mc', frage: 'Frau Huber hat Demenz und ist unsicher. Welche Frage ist am leichtesten für sie?',
    optionen: ['„Möchten Sie Tee?“', '„Was möchten Sie trinken?“', '„Was hätten Sie denn heute gern zum Frühstück, und wann?“'], loesung: 0,
    erklaerung: 'Kurze Frage, eine Sache, mit Ja oder Nein zu beantworten. Noch besser: die Tasse zeigen.',
  },
  {
    id: 'fragen-5', typ: 'reihenfolge', frage: 'Mach aus den Wörtern eine Frage.',
    elemente: ['Haben', 'Sie', 'heute', 'Schmerzen?'],
    erklaerung: 'Ja/Nein-Frage: **Verb zuerst** – „Haben Sie heute Schmerzen?“',
  },
  // ---- Deutlich sprechen ----
  {
    id: 'deutlich-1', typ: 'mehrfach', frage: 'Frau Huber hört links schlecht. Was hilft? (mehrere richtig)',
    optionen: ['von vorne kommen, Blickkontakt', 'langsam und deutlich sprechen', 'kontrollieren, ob das Hörgerät drin und eingeschaltet ist', 'sehr laut schreien', 'von links ins Ohr sprechen'],
    loesungen: [0, 1, 2],
    erklaerung: 'Bei Schwerhörigkeit: von vorne, auf der besseren Seite, langsam, deutlich, etwas tiefer sprechen. Schreien verzerrt die Stimme und wirkt unfreundlich.',
  },
  {
    id: 'deutlich-2', typ: 'mc', frage: 'Welcher Satz ist für eine Patientin am besten zu verstehen?',
    optionen: [
      '„Ich messe jetzt Ihren Blutdruck. Bitte den Arm frei machen.“',
      '„Ich würde jetzt, wenn es Ihnen nichts ausmacht, gerne kurz die Vitalparameter erheben.“',
      '„RR-Kontrolle, bitte.“',
    ], loesung: 0,
    erklaerung: 'Kurze Sätze, Alltagswörter, ein Schritt nach dem anderen. Fachwörter und Abkürzungen (RR, Vitalparameter) sind für das Team – nicht für Patienten.',
  },
  // ---- Nachfragen ----
  {
    id: 'nachfragen-1', typ: 'mc', frage: 'Du hast Frau Huber nicht verstanden. Was machst du?',
    optionen: ['„Entschuldigung, können Sie das bitte noch einmal sagen?“', 'Lächeln und nicken.', '„Ja, ja, passt.“', 'Weggehen.'], loesung: 0,
    erklaerung: 'Niemals so tun, als ob du verstanden hast! Es kann um Schmerzen, Übelkeit oder einen Sturz gehen. Nachfragen ist professionell.',
  },
  {
    id: 'nachfragen-2', typ: 'zuordnen', frage: 'Welcher Satz passt?',
    paare: [
      ['Du hast nichts verstanden.', '„Entschuldigung, können Sie das bitte wiederholen?“'],
      ['Du verstehst ein Wort nicht.', '„Was bedeutet „Häusl“?“'],
      ['Du willst sichergehen.', '„Habe ich richtig verstanden: Ihr Bein tut weh?“'],
      ['Die Patientin spricht zu schnell.', '„Bitte etwas langsamer.“'],
    ],
  },
  {
    id: 'nachfragen-3', typ: 'text', frage: 'Ergänze: „Entschuldigung, ich habe Sie nicht ___.“',
    loesungen: ['verstanden'], platzhalter: 'Partizip', erklaerung: 'verstehen → ich habe **verstanden**.',
  },
  {
    id: 'nachfragen-4', typ: 'reihenfolge', frage: 'Bring den Satz in die richtige Reihenfolge.',
    elemente: ['Können', 'Sie', 'das', 'bitte', 'wiederholen?'],
  },
  // ---- Österreich und Dialekt ----
  {
    id: 'dialekt-1', typ: 'zuordnen', frage: 'Was bedeutet das? Ordne zu.',
    paare: [
      ['„Mir is ned guat.“', 'Mir ist nicht gut / mir ist übel.'],
      ['„I hob Kreuzweh.“', 'Ich habe Rückenschmerzen (unten).'],
      ['„I muass aufs Häusl.“', 'Ich muss auf die Toilette.'],
      ['„Des passt scho.“', 'Das ist in Ordnung.'],
    ],
  },
  {
    id: 'dialekt-2', typ: 'zuordnen', frage: 'Österreichisch – und wie sagt man es in Deutschland?',
    paare: [['die Patschen', 'die Hausschuhe'], ['der Polster', 'das Kissen'], ['die Tuchent', 'die Bettdecke'], ['die Erdäpfel', 'die Kartoffeln'], ['der Jänner', 'der Januar']],
    erklaerung: 'Im Pflegeheim hörst du meistens die österreichischen Wörter – und die Bewohnerinnen verstehen sie am besten.',
  },
  {
    id: 'dialekt-3', typ: 'mc', frage: 'Herr Bauer sagt: „Mei Haxn tuat so weh.“ Was tut ihm weh?',
    optionen: ['das Bein', 'der Kopf', 'der Bauch', 'die Hand'], loesung: 0,
    erklaerung: '**Haxn** (Haxen) = Bein. Frag nach: „Welches Bein? Zeigen Sie mir bitte, wo.“',
  },
  {
    id: 'dialekt-4', typ: 'mc', frage: 'Frau Huber sagt: „Mir is ned guat.“ Was ist die beste Reaktion?',
    optionen: ['„Was ist nicht gut? Haben Sie Schmerzen oder ist Ihnen übel?“', '„Gut, sehr schön!“', '„Das wird schon wieder.“'], loesung: 0,
    erklaerung: 'Achtung: Im Satz steckt das Wort „gut“ – aber es bedeutet: Es geht ihr **schlecht**. Nachfragen und an die Pflegefachkraft weitergeben.',
  },
  {
    id: 'dialekt-5', typ: 'text', frage: 'Frau Huber fragt: „Wo san meine Patschen?“ Was sucht sie? (ein Wort, Hochdeutsch, Mehrzahl)',
    loesungen: ['Hausschuhe', 'die Hausschuhe'], platzhalter: 'z. B. …schuhe',
  },
  // ---- Hörverstehen ----
  {
    id: 'hoeren-1', typ: 'mc', hoeren: 'Guten Morgen, Frau Huber. Ich bin Ilona. Ich helfe Ihnen heute beim Waschen.',
    frage: 'Hör zu: Wobei hilft Ilona heute?',
    optionen: ['beim Waschen', 'beim Essen', 'beim Gehen', 'beim Telefonieren'], loesung: 0,
  },
  {
    id: 'hoeren-2', typ: 'mc', hoeren: 'Ich habe seit gestern Abend Schmerzen im Bauch. Die Schmerzen sind stark, ungefähr sieben.',
    frage: 'Hör zu: Wo hat der Patient Schmerzen, und wie stark?',
    optionen: ['im Bauch, Stärke 7', 'im Kopf, Stärke 7', 'im Bauch, Stärke 3', 'im Rücken, Stärke 10'], loesung: 0,
  },
  {
    id: 'hoeren-3', typ: 'mc', hoeren: 'Mir ist so schwindlig. Ich möchte mich lieber wieder hinlegen.',
    frage: 'Hör zu: Wie geht es der Patientin?',
    optionen: ['Ihr ist schwindlig.', 'Sie ist hungrig.', 'Ihr ist kalt.', 'Sie ist fröhlich.'], loesung: 0,
    erklaerung: 'Bei Schwindel: Patientin hinsetzen oder hinlegen lassen, nicht allein aufstehen lassen (Sturzgefahr!), Pflegefachkraft informieren.',
  },
  {
    id: 'hoeren-4', typ: 'text', hoeren: 'Bitte drücken Sie die Klingel, wenn Sie etwas brauchen.',
    frage: 'Hör zu: Was soll die Patientin drücken? (ein Nomen)', loesungen: ['Klingel', 'die Klingel'], platzhalter: 'Nomen',
  },
  // ---- Weitergeben ----
  {
    id: 'weitergeben-1', typ: 'mc', frage: 'Frau Huber sagt, sie hat in der Nacht zweimal erbrochen. Was machst du?',
    optionen: ['Ich sage es sofort der Pflegefachkraft (DGKP) und schreibe es auf.', 'Ich warte bis morgen.', 'Ich gebe ihr eine Tablette aus meiner Tasche.', 'Ich rufe ihre Tochter an und frage, was ich tun soll.'], loesung: 0,
    erklaerung: 'Wichtige Beobachtungen gibst du **sofort** weiter und **dokumentierst** sie. Medikamente gibst du nur nach ärztlicher Anordnung.',
  },
  {
    id: 'weitergeben-2', typ: 'mehrfach', frage: 'Welche Informationen sind wichtig für die Übergabe? (mehrere richtig)',
    optionen: ['Frau Huber hat zweimal erbrochen.', 'Sie hat nichts gefrühstückt.', 'Sie sagt, ihr ist schwindlig.', 'Ihre Lieblingsfarbe ist Blau.', 'Im Fernsehen läuft ein Krimi.'],
    loesungen: [0, 1, 2],
  },
];

/** Aufgaben, aus denen der Kapiteltest seine festen Aufgaben zieht (8 von diesen + 4 Wortaufgaben). */
const testIds = [
  'anrede-1', 'anrede-2', 'anrede-3', 'vorstellen', 'erlaubnis-1', 'erlaubnis-3', 'pflege-wir', 'fragen-1', 'fragen-2', 'fragen-4',
  'deutlich-1', 'deutlich-2', 'nachfragen-1', 'nachfragen-2', 'dialekt-1', 'dialekt-2', 'dialekt-4', 'hoeren-2', 'hoeren-3', 'weitergeben-1',
];

export const kapitel01: Kapitel = {
  nummer: 1,
  titel: 'Mit Patienten sprechen',
  kurz: 'Patientenkommunikation',
  lernergebnis: 'Du kannst Patientinnen und Patienten höflich begrüßen, dich vorstellen, erklären, was du machst, einfache Fragen stellen und nachfragen, wenn du etwas nicht verstehst – auch bei österreichischem Dialekt.',
  fall: {
    titel: 'Der erste Morgen bei Frau Huber',
    text: `Es ist Montag, 7 Uhr früh, im **Haus Lindenhof**. Ilona hat heute zum ersten Mal Frühdienst im Wohnbereich 2.

Die Stationsleitung, Frau Leitner, sagt: „Ilona, bitte übernimm heute Frau Huber in Zimmer 12. Sie hört links schlecht und spricht starken Dialekt. Seit gestern isst sie wenig. Bitte schau gut, wie es ihr geht, und sag mir Bescheid.“

Ilona ist ein bisschen nervös. Ihr Deutsch aus dem Kurs in Győr ist gut – aber Frau Huber spricht ganz anders als die Lehrerin.`,
    auftrag: `– Lerne die **Wörter** für das erste Gespräch: Bett, Klingel, Hörgerät, Patschen …
– Lerne, wie du **begrüßt, erklärst und fragst** – höflich und einfach.
– Lerne typische Sätze im **österreichischen Dialekt** verstehen.
– Führe das **Gespräch mit Frau Huber** in der Simulation.
– Übe frei mit einer **KI als Patientin** – auch mit Sprechen.
– Mach den **Kapiteltest**.`,
  },
  woerter,
  abschnitte: [
    {
      titel: 'Begrüßen und sich vorstellen',
      text: `Der erste Moment ist wichtig. Die Patientin soll wissen: **Wer bist du? Was machst du?**

So begrüßt du:
– Gruß + **Frau/Herr + Nachname**
– Deinen **Namen** und deine **Funktion** sagen
– nach dem **Befinden** fragen`,
      saetze: [
        'Guten Morgen, Frau Huber!',
        'Ich bin Ilona. Ich bin heute Ihre Pflegekraft.',
        'Wie geht es Ihnen heute?',
        'Haben Sie gut geschlafen?',
      ],
      tabelle: {
        titel: 'Grüßen und verabschieden',
        kopf: ['Wann?', 'Begrüßen', 'Verabschieden'],
        zeilen: [
          ['am Morgen (bis ca. 10 Uhr)', 'Guten Morgen!', 'Bis später!'],
          ['den ganzen Tag', 'Grüß Gott! / Guten Tag!', 'Auf Wiedersehen!'],
          ['am Abend', 'Guten Abend!', 'Gute Nacht! Schlafen Sie gut.'],
        ],
      },
      fall: 'Frau Huber sagt vielleicht „Servus“ oder „Pfiat di“ (= Behüte dich Gott, tschüss). Das sind freundliche Grüße unter Bekannten. Du selbst bleibst bei „Grüß Gott“ und „Auf Wiedersehen“.',
    },
    {
      titel: 'Sie, Name, Respekt',
      text: `In Österreich sprichst du Patientinnen und Patienten **immer mit „Sie“** an – auch sehr alte Menschen, auch Menschen mit Demenz.

– **Frau Huber**, **Herr Bauer** – mit Nachnamen.
– Titel sind in Österreich wichtig: **Herr Doktor Steiner**, **Frau Magister Wagner**. Steht ein Titel auf dem Namensschild? Dann verwende ihn.
– Nur wenn die Person sagt: „Sagen Sie Resi zu mir“, darfst du den Vornamen verwenden. Die Sie-Form bleibt meistens: „Resi, möchten Sie …?“`,
      vorsicht: 'Kein „Oma“, „Opa“, „Schatzi“, „Mausi“. Kein „Pflege-Wir“ („Jetzt essen wir brav“). Das klingt wie mit einem Kind und verletzt die Würde.',
      merke: '**Sie + Name + bitte + danke** – damit machst du fast alles richtig.',
    },
    {
      titel: 'Erst erklären, dann fragen, dann handeln',
      text: 'Vor jeder Pflegehandlung sagst du, **was** du machst – und fragst, ob es **in Ordnung** ist. So fühlt sich die Patientin sicher. Das ist auch rechtlich wichtig: Die Patientin muss zustimmen.',
      folge: true,
      karten: [
        { titel: '1 · Anklopfen', text: 'Klopfen, kurz warten, dann eintreten.' },
        { titel: '2 · Begrüßen', text: '„Guten Morgen, Frau Huber.“' },
        { titel: '3 · Erklären', text: '„Ich möchte Ihnen beim Waschen helfen.“' },
        { titel: '4 · Fragen', text: '„Ist das in Ordnung?“' },
        { titel: '5 · Handeln', text: 'Schritt für Schritt – und dabei sagen, was du machst.' },
        { titel: '6 · Danken', text: '„Danke, Frau Huber. Brauchen Sie noch etwas?“', dunkel: true },
      ],
      saetze: [
        'Darf ich hereinkommen?',
        'Ich möchte jetzt Ihren Blutdruck messen. Ist das in Ordnung?',
        'Ich mache den Vorhang zu, dann sieht Sie niemand.',
        'Soll ich Ihnen beim Aufstehen helfen?',
        'Bitte sagen Sie mir, wenn es weh tut.',
      ],
      merke: 'Intimsphäre schützen: Tür zu, Vorhang zu, nur so viel aufdecken wie nötig.',
    },
    {
      titel: 'Gute Fragen stellen',
      text: `Es gibt zwei Arten von Fragen:

– **Ja/Nein-Fragen** – das Verb steht am Anfang: *Haben Sie Schmerzen?* Leicht zu beantworten – gut bei Demenz oder großer Müdigkeit.
– **W-Fragen** – mit wo, wann, was, wie, wer, warum: *Wo tut es weh?* Du bekommst mehr Informationen.`,
      tabelle: {
        titel: 'Die wichtigsten Fragen im Pflegealltag',
        vorlesen: 0,
        kopf: ['Frage', 'Wofür?'],
        zeilen: [
          ['Wie geht es Ihnen?', 'Befinden'],
          ['Haben Sie Schmerzen?', 'Schmerz – ja oder nein'],
          ['Wo tut es weh?', 'Ort des Schmerzes'],
          ['Wie stark ist der Schmerz – von 0 bis 10?', 'Stärke (0 = kein Schmerz, 10 = sehr stark)'],
          ['Seit wann haben Sie das?', 'Dauer'],
          ['Ist Ihnen übel oder schwindlig?', 'Übelkeit, Schwindel'],
          ['Möchten Sie etwas trinken?', 'Trinken (bei alten Menschen sehr wichtig!)'],
          ['Müssen Sie auf die Toilette?', 'Ausscheidung'],
          ['Brauchen Sie noch etwas?', 'am Ende'],
        ],
      },
      merke: 'Eine Frage – dann warten. Alte Menschen brauchen oft mehr Zeit für die Antwort.',
    },
    {
      titel: 'Einfach und deutlich sprechen',
      karten: [
        { titel: 'Kurze Sätze', text: 'Ein Satz – eine Information. „Ich messe jetzt den Blutdruck.“' },
        { titel: 'Langsam', text: 'Lieber langsam und klar als schnell. Kleine Pausen machen.' },
        { titel: 'Blickkontakt', text: 'Von vorne kommen, auf Augenhöhe gehen, Gesicht zeigen.' },
        { titel: 'Zeigen', text: 'Gesten und Gegenstände helfen: die Tasse zeigen, auf das Bein zeigen.' },
      ],
      text: `**Bei Schwerhörigkeit:** auf der besseren Seite sprechen, etwas tiefer und lauter – aber nicht schreien. Kontrolliere: Ist das **Hörgerät** drin und eingeschaltet?

**Fachwörter** sind für das Team, nicht für Patienten: Sag *Blutdruck* statt *RR*, *Fieber messen* statt *Temperaturkontrolle*.`,
      fall: 'Frau Huber hört links schlecht. Ilona geht zur rechten Seite des Bettes und setzt sich kurz hin. So sind die Augen auf gleicher Höhe.',
    },
    {
      titel: 'Nicht verstanden? Nachfragen!',
      zitat: '„Fragen ist professionell. Nicken ohne Verstehen ist gefährlich.“',
      text: 'Es ist **normal**, dass du nicht alles verstehst – auch Österreicherinnen verstehen nicht jeden Dialekt. Gefährlich ist nur, wenn du so tust, als ob du verstehst. Vielleicht sagt die Patientin gerade: „Ich bin gestürzt“ oder „Ich habe Brustschmerzen“.',
      saetze: [
        'Entschuldigung, ich habe Sie nicht verstanden.',
        'Können Sie das bitte noch einmal sagen?',
        'Bitte etwas langsamer.',
        'Was bedeutet das Wort …?',
        'Habe ich richtig verstanden: Ihr Bein tut weh?',
        'Können Sie mir zeigen, wo?',
      ],
      merke: 'Verstehst du es nach zwei Versuchen immer noch nicht? Hol eine Kollegin – und sag es der Patientin: „Ich hole kurz meine Kollegin, sie hilft uns.“',
    },
    {
      titel: 'So sagen es Patienten in Österreich',
      text: 'Viele ältere Menschen sprechen **Dialekt**. Dazu kommen typisch **österreichische Wörter**, die auch in der Standardsprache normal sind. Du musst Dialekt nicht sprechen – aber verstehen hilft sehr.',
      tabelle: {
        titel: 'Dialekt im Pflegealltag',
        kopf: ['Die Patientin sagt …', 'Das bedeutet …', 'Achtung'],
        zeilen: [
          ['„Mir is ned guat.“', 'Mir ist nicht gut / mir ist übel.', 'Nachfragen und weitergeben!'],
          ['„Mir is schwindlig.“', 'Mir ist schwindlig.', 'Sturzgefahr – sitzen bleiben lassen.'],
          ['„I hob Kreuzweh.“', 'Ich habe Schmerzen im unteren Rücken.', '„Kreuz“ = unterer Rücken'],
          ['„Mei Haxn tuat weh.“', 'Mein Bein tut weh.', '„Haxn“ = Bein'],
          ['„I muass aufs Häusl.“', 'Ich muss auf die Toilette.', 'Schnell helfen!'],
          ['„I hob gspiebn.“', 'Ich habe erbrochen.', 'Wichtig: weitergeben!'],
          ['„Des passt scho.“', 'Das ist in Ordnung.', ''],
          ['„a bissl“', 'ein bisschen', ''],
          ['„Pfiat di!“ / „Servus!“', 'Tschüss! / Hallo!', 'freundlicher Gruß'],
        ],
      },
    },
    {
      titel: 'Österreichische Wörter im Alltag',
      text: 'Diese Wörter sind in Österreich **Standard** – du hörst sie jeden Tag im Pflegeheim.',
      tabelle: {
        vorlesen: 0,
        kopf: ['Österreich', 'Deutschland', 'Beispiel'],
        zeilen: [
          ['die Patschen', 'die Hausschuhe', 'Bitte ziehen Sie die Patschen an.'],
          ['der Polster', 'das Kissen', 'Noch einen Polster unter den Kopf?'],
          ['die Tuchent', 'die Bettdecke', 'Die Tuchent ist zu warm.'],
          ['die Semmel', 'das Brötchen', 'Möchten Sie eine Semmel mit Butter?'],
          ['die Erdäpfel', 'die Kartoffeln', 'Heute gibt es Erdäpfel mit Fisch.'],
          ['die Paradeiser', 'die Tomaten', 'Paradeisersalat'],
          ['das Obers', 'die Sahne', 'Kaffee mit Obers?'],
          ['der Jänner', 'der Januar', 'am 3. Jänner'],
          ['heuer', 'dieses Jahr', 'Heuer ist es kalt.'],
          ['das Sackerl', 'die Tüte', 'Ein Sackerl für die Wäsche.'],
        ],
      },
      merke: 'Sprich mit den Bewohnerinnen in ihren Wörtern: „Patschen“ statt „Hausschuhe“ – dann verstehen sie dich besser.',
    },
  ],
  formulierungen: [
    { id: 'f-begruessen', vorne: 'Du kommst am Morgen ins Zimmer.', hinten: 'Guten Morgen, Frau Huber! Ich bin Ilona, Ihre Pflegekraft heute.' },
    { id: 'f-befinden', vorne: 'Du willst wissen, wie es der Patientin geht.', hinten: 'Wie geht es Ihnen heute? Haben Sie gut geschlafen?' },
    { id: 'f-herein', vorne: 'Du stehst vor der Tür.', hinten: '*klopft* – Darf ich hereinkommen?' },
    { id: 'f-waschen', vorne: 'Du willst beim Waschen helfen.', hinten: 'Ich möchte Ihnen jetzt beim Waschen helfen. Ist das in Ordnung?', warum: 'Erklären + um Erlaubnis fragen.' },
    { id: 'f-aufstehen', vorne: 'Die Patientin will aufstehen.', hinten: 'Warten Sie bitte, ich helfe Ihnen. Ziehen Sie zuerst die Patschen an.', warum: 'Sturzgefahr – nie allein aufstehen lassen, wenn sie unsicher ist.' },
    { id: 'f-schmerz', vorne: 'Die Patientin verzieht das Gesicht.', hinten: 'Haben Sie Schmerzen? Wo tut es weh?' },
    { id: 'f-skala', vorne: 'Du willst wissen, wie stark der Schmerz ist.', hinten: 'Wie stark ist der Schmerz – von 0 bis 10? 0 ist kein Schmerz, 10 ist sehr stark.' },
    { id: 'f-trinken', vorne: 'Du willst etwas zu trinken anbieten.', hinten: 'Möchten Sie etwas trinken? Tee oder Wasser?', warum: 'Zwei Möglichkeiten anbieten ist leichter als eine offene Frage.' },
    { id: 'f-wiederholen', vorne: 'Du hast nichts verstanden.', hinten: 'Entschuldigung, können Sie das bitte noch einmal sagen?' },
    { id: 'f-sichergehen', vorne: 'Du willst sichergehen, dass du richtig verstanden hast.', hinten: 'Habe ich richtig verstanden: Ihnen ist übel?' },
    { id: 'f-weitergeben', vorne: 'Die Patientin hat ein Problem, das die DGKP wissen muss.', hinten: 'Danke, dass Sie mir das sagen. Ich sage es gleich der Schwester Sabine.', warum: 'In Österreich sagen viele Bewohner „Schwester“ zur Pflegekraft.' },
    { id: 'f-ablehnen', vorne: 'Die Patientin will sich jetzt nicht waschen.', hinten: 'Ich verstehe. Möchten Sie lieber später? Ich komme in einer halben Stunde wieder.' },
    { id: 'f-klingel', vorne: 'Du gehst aus dem Zimmer.', hinten: 'Hier ist die Klingel. Bitte läuten Sie, wenn Sie etwas brauchen.' },
    { id: 'f-ende', vorne: 'Du bist fertig mit der Pflege.', hinten: 'So, fertig. Danke, Frau Huber! Brauchen Sie noch etwas?' },
  ],
  uebungen,
  entscheidungen: [
    {
      id: 'k1-tuer', zeitpunkt: '7:05 Uhr · vor Zimmer 12', titel: 'Vor der Tür',
      situation: 'Die Tür von Zimmer 12 ist zu. Frau Huber schläft vielleicht noch. Du hast viel zu tun.',
      optionen: [
        { text: 'Anklopfen, kurz warten, eintreten: „Guten Morgen, Frau Huber. Ich bin Ilona, Ihre Pflegekraft heute.“', bewertung: 'gut', wirkung: { vertrauen: 10, verstaendigung: 5, sicherheit: 0 }, rueckmeldung: 'Perfekt: Frau Huber weiß sofort, wer du bist. Das Zimmer ist ihr Zuhause – Anklopfen zeigt Respekt.' },
        { text: 'Leise hineingehen und das Licht aufdrehen, um sie nicht zu stören.', bewertung: 'schlecht', wirkung: { vertrauen: -10, verstaendigung: -5, sicherheit: 0 }, rueckmeldung: 'Frau Huber erschrickt: Eine fremde Person steht plötzlich im Zimmer. Immer anklopfen und dich vorstellen.' },
        { text: 'Die Tür aufmachen und rufen: „Guten Morgen, Oma! Aufstehen!“', bewertung: 'mittel', wirkung: { vertrauen: -5, verstaendigung: 0, sicherheit: 0 }, rueckmeldung: 'Freundlich gemeint – aber „Oma“ ist respektlos und Frau Huber weiß nicht, wer du bist. Besser: Sie + Name + vorstellen.' },
      ],
    },
    {
      id: 'k1-hoeren', zeitpunkt: '7:07 Uhr · am Bett', titel: 'Frau Huber reagiert nicht',
      situation: 'Frau Huber liegt auf der rechten Seite und schaut zum Fenster. Du sprichst von der linken Seite. Sie reagiert nicht.',
      patient: 'Hä? Wer is denn do?',
      bedeutung: '„Wie bitte? Wer ist denn da?“',
      optionen: [
        { text: 'Lauter von der Tür aus wiederholen: „GUTEN MORGEN!“', bewertung: 'schlecht', wirkung: { vertrauen: -5, verstaendigung: -10, sicherheit: 0 }, rueckmeldung: 'Schreien verzerrt die Stimme und wirkt aggressiv. Frau Huber versteht dich trotzdem nicht.' },
        { text: 'Auf die rechte Seite gehen, auf Augenhöhe, ruhig und deutlich: „Guten Morgen. Ich bin Ilona.“ Dann nach dem Hörgerät fragen.', bewertung: 'gut', wirkung: { vertrauen: 10, verstaendigung: 15, sicherheit: 0 }, rueckmeldung: 'Genau richtig: bessere Seite, Blickkontakt, langsam sprechen – und das Hörgerät nicht vergessen.' },
        { text: 'Ihr einen Zettel mit „Guten Morgen“ geben.', bewertung: 'mittel', wirkung: { vertrauen: 0, verstaendigung: 0, sicherheit: 0 }, rueckmeldung: 'Schriftlich kann helfen – aber Frau Huber hat ihre Brille nicht auf. Zuerst: auf die gute Seite gehen und deutlich sprechen.' },
      ],
    },
    {
      id: 'k1-nedguat', zeitpunkt: '7:10 Uhr · am Bett', titel: '„Mir is ned guat“',
      situation: 'Frau Huber hat jetzt ihr Hörgerät. Du fragst: „Wie geht es Ihnen heute?“',
      patient: 'Ach, mir is ned guat heit.',
      bedeutung: '„Mir ist heute nicht gut.“ – Es geht ihr schlecht!',
      optionen: [
        { text: '„Gut! Sehr schön.“', bewertung: 'schlecht', wirkung: { vertrauen: -10, verstaendigung: -15, sicherheit: -10 }, rueckmeldung: 'Missverständnis! Im Satz steckt „guat“ (= gut), aber „ned guat“ heißt: **nicht gut**. Frau Huber fühlt sich nicht ernst genommen.' },
        { text: '„Das tut mir leid. Was ist nicht gut? Haben Sie Schmerzen, oder ist Ihnen übel?“', bewertung: 'gut', wirkung: { vertrauen: 10, verstaendigung: 10, sicherheit: 10 }, rueckmeldung: 'Sehr gut: Mitgefühl zeigen und mit einfachen Fragen nachfragen.' },
        { text: '„Das wird schon wieder, Frau Huber.“', bewertung: 'mittel', wirkung: { vertrauen: 0, verstaendigung: 0, sicherheit: -5 }, rueckmeldung: 'Freundlich, aber du weißt nicht, was los ist. Frag nach: Schmerzen? Übelkeit? Schwindel?' },
      ],
    },
    {
      id: 'k1-gspiebn', zeitpunkt: '7:12 Uhr · am Bett', titel: 'Ein Wort, das du nicht kennst',
      situation: 'Frau Huber antwortet schnell und im Dialekt.',
      patient: 'I hob heit in da Fruah scho zwoamoi gspiebn.',
      bedeutung: '„Ich habe heute früh schon zweimal erbrochen.“',
      optionen: [
        { text: 'Nicken und lächeln: „Ja, ja.“', bewertung: 'schlecht', wirkung: { vertrauen: -5, verstaendigung: -15, sicherheit: -15 }, rueckmeldung: 'Gefährlich! Frau Huber hat gesagt, dass sie zweimal **erbrochen** hat. Diese Information darf nicht verloren gehen.' },
        { text: '„Entschuldigung, ich habe Sie nicht verstanden. Was haben Sie heute früh gemacht? Können Sie es mir bitte langsam sagen?“', bewertung: 'gut', wirkung: { vertrauen: 5, verstaendigung: 15, sicherheit: 15 }, rueckmeldung: 'Genau so! Frau Huber zeigt auf den Bauch und den Mund und sagt langsam: „Erbrochen. Zweimal.“ Jetzt weißt du es sicher.' },
        { text: 'Ohne etwas zu sagen hinausgehen und eine Kollegin holen.', bewertung: 'mittel', wirkung: { vertrauen: -5, verstaendigung: 5, sicherheit: 5 }, rueckmeldung: 'Hilfe holen ist gut – aber sag es Frau Huber: „Ich hole kurz meine Kollegin.“ Sonst denkt sie, du gehst einfach weg.' },
      ],
    },
    {
      id: 'k1-waschen', zeitpunkt: '7:20 Uhr · am Bett', titel: 'Frau Huber will nicht',
      situation: 'Frau Huber ist müde und es ist ihr übel. Normalerweise hilfst du jetzt beim Waschen.',
      patient: 'Na, i wü mi jetzt ned woschn. Loss mi in Ruah.',
      bedeutung: '„Nein, ich will mich jetzt nicht waschen. Lass mich in Ruhe.“',
      optionen: [
        { text: '„Das müssen Sie aber. Das ist Vorschrift.“', bewertung: 'schlecht', wirkung: { vertrauen: -15, verstaendigung: -5, sicherheit: 0 }, rueckmeldung: 'Druck macht Angst und Ärger. Frau Huber darf selbst entscheiden – Pflege gegen ihren Willen ist grundsätzlich nicht erlaubt.' },
        { text: '„Ich verstehe, Ihnen geht es nicht gut. Möchten Sie lieber später? Ich wasche Ihnen jetzt nur kurz das Gesicht, wenn Sie möchten.“', bewertung: 'gut', wirkung: { vertrauen: 15, verstaendigung: 5, sicherheit: 0 }, rueckmeldung: 'Sehr gut: Gefühl ernst nehmen, Alternative anbieten, Frau Huber entscheiden lassen.' },
        { text: '„Wir machen es ganz schnell, dann ist es vorbei.“', bewertung: 'mittel', wirkung: { vertrauen: -5, verstaendigung: 0, sicherheit: 0 }, rueckmeldung: 'Du hörst ihr „Nein“ nicht. Frag nach, biete eine Alternative an: später, nur Gesicht und Hände, oder eine Kollegin.' },
      ],
    },
    {
      id: 'k1-uebergabe', zeitpunkt: '7:35 Uhr · Dienstzimmer', titel: 'Bescheid sagen',
      situation: 'Frau Leitner, die Stationsleitung, fragt dich: „Und, wie geht es Frau Huber?“',
      optionen: [
        { text: '„Frau Huber hat heute früh zweimal erbrochen. Ihr ist übel, sie ist müde und will nichts essen. Das Waschen machen wir später.“', bewertung: 'gut', wirkung: { vertrauen: 5, verstaendigung: 5, sicherheit: 15 }, rueckmeldung: 'Klar und vollständig: Was? Wie oft? Was hast du gemacht? Frau Leitner kann jetzt handeln (z. B. Blutzucker messen, Arzt informieren). Danach dokumentierst du es.' },
        { text: '„Ihr geht’s nicht so gut.“', bewertung: 'mittel', wirkung: { vertrauen: 0, verstaendigung: 0, sicherheit: 0 }, rueckmeldung: 'Zu ungenau. Sag genau, was du gehört und gesehen hast: zweimal erbrochen, übel, will nichts essen.' },
        { text: '„Alles gut.“ – Du bist nicht ganz sicher und willst nichts Falsches sagen.', bewertung: 'schlecht', wirkung: { vertrauen: -5, verstaendigung: -5, sicherheit: -20 }, rueckmeldung: 'Gefährlich: Frau Huber hat Diabetes. Erbrechen kann ein Notfall sein. Auch unsichere Beobachtungen gibst du weiter: „Ich glaube, sie hat erbrochen – bitte schau es dir an.“' },
      ],
    },
  ],
  rollenspiele: [
    {
      id: 'k1-morgen', titel: 'Guten Morgen, Frau Huber', kurz: 'Begrüßen, vorstellen, Befinden und Frühstück',
      person: 'Du bist Theresia Huber, 84 Jahre, früher Bäuerin im Mostviertel (Niederösterreich). Du lebst seit drei Wochen im Pflegeheim, nach einem Sturz und einer Hüftoperation. Du hörst links schlecht. Du bist freundlich, aber ein bisschen misstrauisch bei neuen Leuten.',
      situation: 'Montag, 7 Uhr früh. Die neue Pflegekraft kommt zum ersten Mal in dein Zimmer. Du bist schon wach.',
      ablauf: [
        'Frag, wer die Person ist und woher sie kommt.',
        'Sag, dass du nicht gut geschlafen hast, weil die Hüfte ein bisschen weh tut.',
        'Frag nach deinen Patschen und deiner Brille.',
        'Wenn die Pflegekraft dir Frühstück anbietet: Du willst Kaffee mit Obers und eine Semmel – sag das mit diesen österreichischen Wörtern.',
      ],
      ziel: 'Begrüße Frau Huber höflich, stell dich vor, frag nach ihrem Befinden (auch nach dem Schmerz: wo, wie stark?) und biete ihr Frühstück an.',
      hilfen: ['Guten Morgen, Frau Huber. Ich bin …', 'Wie geht es Ihnen heute?', 'Wie stark ist der Schmerz – von 0 bis 10?', 'Möchten Sie Kaffee oder Tee?'],
    },
    {
      id: 'k1-nedguat', titel: '„Mir is ned guat“', kurz: 'Beschwerden erfragen, nachfragen, weitergeben',
      person: 'Du bist Theresia Huber, 84 Jahre, Bewohnerin im Pflegeheim. Du hast Diabetes. Du sprichst Mostviertler Dialekt.',
      situation: 'Vormittag. Dir ist seit der Früh übel, du hast zweimal erbrochen und bist schwindlig. Die Pflegekraft kommt ins Zimmer.',
      ablauf: [
        'Sag im Dialekt: „Mir is ned guat.“',
        'Wenn die Pflegekraft nachfragt: Erzähl im Dialekt, dass du „gspiebn“ hast (erbrochen). Erklär es nur einfacher, wenn sie nachfragt.',
        'Sag, dass dir schwindlig ist und du aufs Häusl musst.',
        'Du willst allein aufstehen. Lass dich nur überzeugen, wenn die Pflegekraft freundlich erklärt, warum du warten sollst.',
      ],
      ziel: 'Finde mit einfachen Fragen heraus, was Frau Huber hat. Frag nach, wenn du den Dialekt nicht verstehst. Sorge für Sicherheit beim Aufstehen und sag ihr, dass du die Pflegefachkraft informierst.',
      hilfen: ['Was ist nicht gut?', 'Entschuldigung, was bedeutet …?', 'Bitte warten Sie, ich helfe Ihnen.', 'Ich sage es gleich der Stationsleitung.'],
    },
    {
      id: 'k1-nein', titel: '„I wü ned!“', kurz: 'Ablehnung respektieren, Alternativen anbieten',
      person: 'Du bist Theresia Huber, 84 Jahre, Bewohnerin im Pflegeheim. Du bist heute schlecht gelaunt, weil deine Tochter gestern nicht gekommen ist. Du sprichst Dialekt.',
      situation: 'Morgens. Die Pflegekraft will dir beim Duschen helfen. Du willst nicht.',
      ablauf: [
        'Lehne ab: „Na, i wü heit ned duschn!“',
        'Sag, dass das Wasser immer zu kalt ist und das Bad zu kalt ist.',
        'Erzähl, dass deine Tochter Monika gestern nicht gekommen ist und du traurig bist.',
        'Wenn die Pflegekraft verständnisvoll ist und Möglichkeiten anbietet (später, nur waschen am Waschbecken, Bad vorher warm machen), sag am Ende Ja zu einer Möglichkeit.',
      ],
      ziel: 'Nimm Frau Hubers Nein und ihre Gefühle ernst. Biete Alternativen an und lass sie entscheiden – ohne Druck.',
      hilfen: ['Ich verstehe Sie.', 'Möchten Sie lieber später?', 'Ich mache das Bad vorher schön warm.', 'Das tut mir leid. Sie sind traurig, oder?'],
    },
  ],
  test: (sprache) => {
    const pool = uebungen.filter((a) => testIds.includes(a.id));
    return mischen([...auswahl(pool, 8), ...wortAufgaben(woerter, sprache, 4)]);
  },
};
