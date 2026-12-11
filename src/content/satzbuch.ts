import type { Uebersetzung } from '../types';

// Satzbuch für den Dolmetscher: feste Sätze mit Übersetzung – funktioniert offline und ohne Datenübertragung.
// Übersetzungen (SK, HU, RO): Entwurf, vor dem Einsatz muttersprachlich prüfen lassen.
// Weibliche Formen (z. B. SK „ošetrovateľka“) passend zur Pflegerin im Kurs; bei Bedarf anpassen.

export interface SatzbuchSatz {
  id: string;
  de: string;
  ue: Uebersetzung;
  /** So sagt es die Patientin im Dialekt (nur bei „Patientin sagt“). */
  dialekt?: string;
  /** Warnzeichen: sofort weitergeben. */
  wichtig?: boolean;
}

export interface SatzbuchKategorie {
  id: string;
  titel: string;
  bild: string;
  /** ich = Pflegekraft sagt es auf Deutsch; patient = Patientin sagt es, du brauchst die Bedeutung. */
  richtung: 'ich' | 'patient';
  saetze: SatzbuchSatz[];
}

export const SATZBUCH: SatzbuchKategorie[] = [
  {
    id: 'begruessen', titel: 'Begrüßen und verstehen', bild: '👋', richtung: 'ich',
    saetze: [
      { id: 'sb-morgen', de: 'Guten Morgen! Ich bin heute Ihre Pflegerin.', ue: { sk: 'Dobré ráno! Dnes som vaša ošetrovateľka.', hu: 'Jó reggelt! Ma én vagyok az ápolója.', ro: 'Bună dimineața! Astăzi sunt asistenta dumneavoastră.' } },
      { id: 'sb-befinden', de: 'Wie geht es Ihnen?', ue: { sk: 'Ako sa máte?', hu: 'Hogy van?', ro: 'Cum vă simțiți?' } },
      { id: 'sb-geschlafen', de: 'Haben Sie gut geschlafen?', ue: { sk: 'Spali ste dobre?', hu: 'Jól aludt?', ro: 'Ați dormit bine?' } },
      { id: 'sb-langsam', de: 'Ich verstehe Sie nicht. Bitte sprechen Sie langsam.', ue: { sk: 'Nerozumiem vám. Hovorte, prosím, pomaly.', hu: 'Nem értem. Kérem, beszéljen lassan.', ro: 'Nu vă înțeleg. Vă rog să vorbiți rar.' } },
      { id: 'sb-wiederholen', de: 'Können Sie das bitte wiederholen?', ue: { sk: 'Môžete to, prosím, zopakovať?', hu: 'Megismételné, kérem?', ro: 'Puteți repeta, vă rog?' } },
      { id: 'sb-zeigen', de: 'Können Sie mir zeigen, wo?', ue: { sk: 'Môžete mi ukázať, kde?', hu: 'Meg tudja mutatni, hol?', ro: 'Puteți să-mi arătați unde?' } },
      { id: 'sb-kollegin', de: 'Ich hole kurz meine Kollegin. Sie hilft uns.', ue: { sk: 'Hneď zavolám kolegyňu. Pomôže nám.', hu: 'Szólok a kolléganőmnek. Ő segít nekünk.', ro: 'O chem imediat pe colega mea. Ne va ajuta.' } },
    ],
  },
  {
    id: 'befinden', titel: 'Schmerzen und Befinden', bild: '🤕', richtung: 'ich',
    saetze: [
      { id: 'sb-schmerzen', de: 'Haben Sie Schmerzen?', ue: { sk: 'Máte bolesti?', hu: 'Vannak fájdalmai?', ro: 'Aveți dureri?' } },
      { id: 'sb-wo', de: 'Wo tut es weh?', ue: { sk: 'Kde vás to bolí?', hu: 'Hol fáj?', ro: 'Unde vă doare?' } },
      { id: 'sb-skala', de: 'Wie stark ist der Schmerz – von 0 bis 10?', ue: { sk: 'Aká silná je bolesť – od 0 do 10?', hu: 'Mennyire erős a fájdalom 0-tól 10-ig?', ro: 'Cât de puternică este durerea, de la 0 la 10?' } },
      { id: 'sb-seit', de: 'Seit wann haben Sie das?', ue: { sk: 'Odkedy to máte?', hu: 'Mióta tart ez?', ro: 'De când aveți asta?' } },
      { id: 'sb-uebel', de: 'Ist Ihnen übel?', ue: { sk: 'Je vám nevoľno?', hu: 'Hányingere van?', ro: 'Vă este greață?' } },
      { id: 'sb-schwindel', de: 'Ist Ihnen schwindlig?', ue: { sk: 'Točí sa vám hlava?', hu: 'Szédül?', ro: 'Aveți amețeli?' } },
      { id: 'sb-atem', de: 'Bekommen Sie gut Luft?', ue: { sk: 'Dýcha sa vám dobre?', hu: 'Jól kap levegőt?', ro: 'Respirați bine?' } },
      { id: 'sb-kalt', de: 'Ist Ihnen kalt?', ue: { sk: 'Je vám zima?', hu: 'Fázik?', ro: 'Vă este frig?' } },
    ],
  },
  {
    id: 'pflege', titel: 'Pflege und Hilfe', bild: '🧼', richtung: 'ich',
    saetze: [
      { id: 'sb-herein', de: 'Darf ich hereinkommen?', ue: { sk: 'Môžem vojsť?', hu: 'Bejöhetek?', ro: 'Pot să intru?' } },
      { id: 'sb-waschen', de: 'Ich möchte Ihnen beim Waschen helfen. Ist das in Ordnung?', ue: { sk: 'Rada by som vám pomohla s umývaním. Je to v poriadku?', hu: 'Szeretnék segíteni a mosakodásban. Rendben van így?', ro: 'Aș vrea să vă ajut la spălat. Sunteți de acord?' } },
      { id: 'sb-blutdruck', de: 'Ich messe jetzt Ihren Blutdruck.', ue: { sk: 'Teraz vám zmeriam krvný tlak.', hu: 'Most megmérem a vérnyomását.', ro: 'Acum vă măsor tensiunea.' } },
      { id: 'sb-seite', de: 'Bitte drehen Sie sich auf die Seite.', ue: { sk: 'Otočte sa, prosím, na bok.', hu: 'Kérem, forduljon az oldalára.', ro: 'Vă rog să vă întoarceți pe o parte.' } },
      { id: 'sb-aufstehen', de: 'Bitte warten Sie. Ich helfe Ihnen beim Aufstehen.', ue: { sk: 'Počkajte, prosím. Pomôžem vám vstať.', hu: 'Kérem, várjon. Segítek felállni.', ro: 'Vă rog să așteptați. Vă ajut să vă ridicați.' } },
      { id: 'sb-tabletten', de: 'Hier sind Ihre Tabletten.', ue: { sk: 'Tu sú vaše tabletky.', hu: 'Itt vannak a tablettái.', ro: 'Iată pastilele dumneavoastră.' } },
      { id: 'sb-weh', de: 'Bitte sagen Sie mir, wenn es weh tut.', ue: { sk: 'Povedzte mi, prosím, ak to bude bolieť.', hu: 'Kérem, szóljon, ha fáj.', ro: 'Vă rog să-mi spuneți dacă vă doare.' } },
      { id: 'sb-fertig', de: 'So, fertig. Brauchen Sie noch etwas?', ue: { sk: 'Tak, hotovo. Potrebujete ešte niečo?', hu: 'Kész is vagyunk. Szüksége van még valamire?', ro: 'Gata. Mai aveți nevoie de ceva?' } },
    ],
  },
  {
    id: 'essen', titel: 'Essen, Trinken, Toilette', bild: '🥤', richtung: 'ich',
    saetze: [
      { id: 'sb-trinken', de: 'Möchten Sie etwas trinken? Tee oder Wasser?', ue: { sk: 'Chcete sa napiť? Čaj alebo vodu?', hu: 'Szeretne inni valamit? Teát vagy vizet?', ro: 'Doriți să beți ceva? Ceai sau apă?' } },
      { id: 'sb-hunger', de: 'Haben Sie Hunger?', ue: { sk: 'Máte hlad?', hu: 'Éhes?', ro: 'Vă este foame?' } },
      { id: 'sb-toilette', de: 'Müssen Sie auf die Toilette?', ue: { sk: 'Potrebujete ísť na toaletu?', hu: 'Ki kell mennie a mosdóba?', ro: 'Trebuie să mergeți la toaletă?' } },
      { id: 'sb-klingel', de: 'Bitte drücken Sie die Klingel, wenn Sie etwas brauchen.', ue: { sk: 'Ak niečo potrebujete, stlačte, prosím, zvonček.', hu: 'Ha szüksége van valamire, kérem, nyomja meg a csengőt.', ro: 'Dacă aveți nevoie de ceva, vă rog să apăsați soneria.' } },
    ],
  },
  {
    id: 'notfall', titel: 'Notfall', bild: '🚑', richtung: 'ich',
    saetze: [
      { id: 'sb-ruhig', de: 'Bleiben Sie bitte ruhig. Hilfe kommt.', ue: { sk: 'Zostaňte, prosím, pokojne. Pomoc už ide.', hu: 'Kérem, maradjon nyugodt. Jön a segítség.', ro: 'Vă rog să rămâneți calm. Vine ajutorul.' } },
      { id: 'sb-hoeren', de: 'Können Sie mich hören?', ue: { sk: 'Počujete ma?', hu: 'Hall engem?', ro: 'Mă auziți?' } },
      { id: 'sb-gestuerzt', de: 'Sind Sie gestürzt?', ue: { sk: 'Spadli ste?', hu: 'Elesett?', ro: 'Ați căzut?' } },
      { id: 'sb-liegen', de: 'Bitte bleiben Sie liegen. Nicht aufstehen.', ue: { sk: 'Zostaňte, prosím, ležať. Nevstávajte.', hu: 'Kérem, maradjon fekve. Ne álljon fel.', ro: 'Vă rog să rămâneți întins. Nu vă ridicați.' } },
      { id: 'sb-arzt', de: 'Ich rufe jetzt den Arzt.', ue: { sk: 'Teraz zavolám lekára.', hu: 'Most hívom az orvost.', ro: 'Acum chem medicul.' } },
      { id: 'sb-rettung', de: 'Ich rufe jetzt die Rettung.', ue: { sk: 'Teraz volám záchranku.', hu: 'Most hívom a mentőket.', ro: 'Acum chem ambulanța.' } },
    ],
  },
  {
    id: 'angehoerige', titel: 'Mit Angehörigen', bild: '👨‍👩‍👧', richtung: 'ich',
    saetze: [
      { id: 'sb-gegessen', de: 'Ihre Mutter hat heute gut gegessen.', ue: { sk: 'Vaša mama dnes dobre jedla.', hu: 'Az édesanyja ma jól evett.', ro: 'Mama dumneavoastră a mâncat bine astăzi.' } },
      { id: 'sb-ruhig-nacht', de: 'Die Nacht war ruhig.', ue: { sk: 'Noc bola pokojná.', hu: 'Nyugodt volt az éjszaka.', ro: 'Noaptea a fost liniștită.' } },
      { id: 'sb-leitung', de: 'Bitte fragen Sie die Stationsleitung oder den Arzt.', ue: { sk: 'Opýtajte sa, prosím, vedúcej oddelenia alebo lekára.', hu: 'Kérem, kérdezze meg az osztályvezetőt vagy az orvost.', ro: 'Vă rog să întrebați asistenta-șefă sau medicul.' } },
      { id: 'sb-auskunft', de: 'Dazu darf ich Ihnen leider keine Auskunft geben.', ue: { sk: 'Bohužiaľ, k tomu vám nesmiem poskytnúť informácie.', hu: 'Sajnos erről nem adhatok felvilágosítást.', ro: 'Din păcate, nu am voie să vă dau informații despre asta.' } },
    ],
  },
  {
    id: 'patient', titel: 'Die Patientin sagt (Dialekt)', bild: '👵', richtung: 'patient',
    saetze: [
      { id: 'sp-nedguat', dialekt: 'Mir is ned guat.', de: 'Mir ist nicht gut.', ue: { sk: 'Nie je mi dobre.', hu: 'Rosszul vagyok.', ro: 'Nu mă simt bine.' } },
      { id: 'sp-luft', dialekt: 'I kriag ka Luft.', de: 'Ich bekomme keine Luft.', wichtig: true, ue: { sk: 'Nemôžem dýchať.', hu: 'Nem kapok levegőt.', ro: 'Nu pot să respir.' } },
      { id: 'sp-gfoin', dialekt: 'I bin higfoin.', de: 'Ich bin hingefallen.', wichtig: true, ue: { sk: 'Spadla som.', hu: 'Elestem.', ro: 'Am căzut.' } },
      { id: 'sp-gspiebn', dialekt: 'I hob gspiebn.', de: 'Ich habe erbrochen.', wichtig: true, ue: { sk: 'Vracala som.', hu: 'Hánytam.', ro: 'Am vomitat.' } },
      { id: 'sp-schwindlig', dialekt: 'Mir is so schwindlig.', de: 'Mir ist so schwindlig.', ue: { sk: 'Strašne sa mi točí hlava.', hu: 'Nagyon szédülök.', ro: 'Am amețeli puternice.' } },
      { id: 'sp-kreuz', dialekt: 'I hob Kreuzweh.', de: 'Ich habe Schmerzen im unteren Rücken.', ue: { sk: 'Bolia ma krížy.', hu: 'Fáj a derekam.', ro: 'Mă dor șalele.' } },
      { id: 'sp-haxn', dialekt: 'Mei Haxn tuat weh.', de: 'Mein Bein tut weh.', ue: { sk: 'Bolí ma noha.', hu: 'Fáj a lábam.', ro: 'Mă doare piciorul.' } },
      { id: 'sp-haeusl', dialekt: 'I muass aufs Häusl.', de: 'Ich muss auf die Toilette.', ue: { sk: 'Musím ísť na záchod.', hu: 'Ki kell mennem a vécére.', ro: 'Trebuie să merg la toaletă.' } },
      { id: 'sp-patschen', dialekt: 'Wo san meine Patschen?', de: 'Wo sind meine Hausschuhe?', ue: { sk: 'Kde sú moje papuče?', hu: 'Hol van a papucsom?', ro: 'Unde sunt papucii mei?' } },
      { id: 'sp-passt', dialekt: 'Des passt scho.', de: 'Das ist in Ordnung.', ue: { sk: 'To je v poriadku.', hu: 'Rendben van.', ro: 'E în regulă.' } },
    ],
  },
];

export const alleSaetze = () => SATZBUCH.flatMap((k) => k.saetze.map((s) => ({ ...s, kategorie: k })));
