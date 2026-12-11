// Prüft die Kursinhalte: IDs, Lösungen, Wörter und Übersetzungen, Entscheidungen, Rollenspiele
// und 200 erzeugte Tests je Kapitel und Sprache.
import { INHALTE, KAPITEL } from '../src/content/kurs';
import type { Aufgabe, Sprache } from '../src/types';
import { ergebnisLesen, rollenPrompt } from '../src/lib/rollenspiel';
import { wortAufgaben } from '../src/lib/generatoren';
import { SPRACH_IDS } from '../src/lib/sprache';
import { SATZBUCH, alleSaetze } from '../src/content/satzbuch';

const fehler: string[] = [];
const melde = (s: string) => fehler.push(s);

function aufgabePruefen(a: Aufgabe, wo: string) {
  if (!a.id || !a.frage) melde(`${wo}: ID oder Frage fehlt`);
  switch (a.typ) {
    case 'mc':
      if (a.optionen.length < 2 || a.loesung < 0 || a.loesung >= a.optionen.length) melde(`${wo}/${a.id}: Lösung außerhalb der Optionen`);
      if (new Set(a.optionen).size !== a.optionen.length) melde(`${wo}/${a.id}: doppelte Optionen`);
      break;
    case 'mehrfach':
      if (!a.loesungen.length || a.loesungen.some((l) => l < 0 || l >= a.optionen.length)) melde(`${wo}/${a.id}: Lösungen ungültig`);
      break;
    case 'text':
      if (!a.loesungen.length) melde(`${wo}/${a.id}: keine Lösung`);
      break;
    case 'zahl':
      if (!Number.isFinite(a.loesung)) melde(`${wo}/${a.id}: Lösung ist keine Zahl (${a.loesung})`);
      break;
    case 'zuordnen':
      if (a.paare.length < 2 || new Set(a.paare.map((p) => p[1])).size !== a.paare.length) melde(`${wo}/${a.id}: Paare ungültig`);
      break;
    case 'kategorien':
      if (a.elemente.some(([, k]) => k < 0 || k >= a.kategorien.length)) melde(`${wo}/${a.id}: Kategorie außerhalb`);
      break;
    case 'reihenfolge':
      if (a.elemente.length < 2) melde(`${wo}/${a.id}: zu wenige Elemente`);
      if (new Set(a.elemente).size !== a.elemente.length) melde(`${wo}/${a.id}: doppelte Elemente`);
      break;
  }
}

const alleWortIds = new Set<string>();
const sprachen: (Sprache | '')[] = ['', ...SPRACH_IDS];

for (const info of KAPITEL) {
  const k = INHALTE[info.nummer];
  if (!k) continue;
  const wo = `Kapitel ${k.nummer}`;
  if (k.nummer !== info.nummer) melde(`${wo}: Nummer stimmt nicht mit kurs.ts überein`);

  for (const w of k.woerter) {
    if (alleWortIds.has(w.id)) melde(`${wo}: Wort-ID ${w.id} gibt es schon`);
    alleWortIds.add(w.id);
    if (w.wortart === 'nomen' && !/^(der|die|das) /.test(w.de)) melde(`${wo}/${w.id}: Nomen ohne Artikel`);
    if (w.wortart === 'nomen' && !w.plural) melde(`${wo}/${w.id}: Nomen ohne Mehrzahl (oder „–“ / „nur Mehrzahl“)`);
    for (const s of SPRACH_IDS) if (!w.ue[s]?.trim()) melde(`${wo}/${w.id}: Übersetzung ${s} fehlt`);
    if (!w.beispiel.trim() || !w.bild) melde(`${wo}/${w.id}: Beispiel oder Bild fehlt`);
  }
  if (new Set(k.woerter.map((w) => w.de)).size !== k.woerter.length) melde(`${wo}: doppelte Wörter`);

  const ids = new Set<string>();
  for (const a of k.uebungen) {
    if (ids.has(a.id)) melde(`${wo}: doppelte Aufgaben-ID ${a.id}`);
    ids.add(a.id);
    aufgabePruefen(a, wo);
  }
  const fids = new Set(k.formulierungen.map((f) => f.id));
  if (fids.size !== k.formulierungen.length) melde(`${wo}: doppelte Formulierungs-IDs`);
  for (const e of k.entscheidungen) {
    if (e.optionen.filter((o) => o.bewertung === 'gut').length !== 1) melde(`${wo}/${e.id}: genau eine Option muss „gut“ sein`);
  }
  for (const r of k.rollenspiele) {
    for (const s of sprachen) {
      const p = rollenPrompt(r, { schwierigkeit: 'mittel', sprache: true, muttersprache: s });
      if (!p.includes('ERGEBNIS:')) melde(`${wo}/${r.id}: Prompt ohne ERGEBNIS-Zeile`);
    }
  }
  for (const s of sprachen) {
    for (let i = 0; i < 200; i++) {
      const t = k.test(s);
      if (t.length !== 12) melde(`${wo}: Test hat ${t.length} statt 12 Aufgaben`);
      t.forEach((a) => aufgabePruefen(a, `${wo}/Test`));
      if (new Set(t.map((a) => a.id)).size !== t.length) melde(`${wo}: Test mit doppelten Aufgaben`);
      wortAufgaben(k.woerter, s, 10).forEach((a) => aufgabePruefen(a, `${wo}/Wortaufgabe`));
    }
  }
  console.log(`✓ ${wo}: ${k.woerter.length} Wörter, ${k.abschnitte.length} Abschnitte, ${k.formulierungen.length} Sätze, ${k.uebungen.length} Übungen, ${k.entscheidungen.length} Entscheidungen, ${k.rollenspiele.length} Rollenspiele`);
}

const sb = alleSaetze();
if (new Set(sb.map((s) => s.id)).size !== sb.length) melde('Satzbuch: doppelte IDs');
for (const s of sb) {
  for (const l of SPRACH_IDS) if (!s.ue[l]?.trim()) melde(`Satzbuch/${s.id}: Übersetzung ${l} fehlt`);
  if (s.kategorie.richtung === 'patient' && !s.dialekt) melde(`Satzbuch/${s.id}: Dialekt fehlt`);
}
console.log(`✓ Satzbuch: ${SATZBUCH.length} Bereiche, ${sb.length} Sätze`);

const e = ergebnisLesen('blabla\nERGEBNIS: Verstaendlich=3; Hoeflich=2; Nachfragen=4; Einfuehlsam=1');
if (!e || e.join() !== '3,2,4,1') melde('ERGEBNIS-Zeile wird nicht richtig gelesen');

if (fehler.length) {
  console.error(`\n${fehler.length} Fehler:\n` + [...new Set(fehler)].map((f) => ' – ' + f).join('\n'));
  process.exit(1);
}
console.log('Inhalte in Ordnung.');
