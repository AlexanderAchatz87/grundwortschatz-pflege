import type { Rollenspiel, Sprache } from '../types';
import { FALL } from '../content/kurs';
import { SPRACHEN } from './sprache';

export const DIMENSIONEN = [
  { id: 'Verstaendlich', name: 'Verständlich sprechen', text: 'kurze, klare Sätze; die richtigen Wörter; die Patientin versteht dich' },
  { id: 'Hoeflich', name: 'Höflich und respektvoll', text: 'Sie-Form, Name, bitte und danke, erklären und um Erlaubnis fragen' },
  { id: 'Nachfragen', name: 'Nachfragen und sichergehen', text: 'fragen, wenn du etwas nicht verstehst; wiederholen; wichtige Dinge weitergeben' },
  { id: 'Einfuehlsam', name: 'Einfühlsam und sicher', text: 'Gefühle ernst nehmen, ruhig bleiben, Lösungen anbieten, richtig handeln' },
] as const;

export const STUFEN = ['noch nicht', 'ein bisschen', 'gut', 'sehr gut', 'super'] as const;

export type Schwierigkeit = 'leicht' | 'mittel' | 'schwer';
export const SCHWIERIGKEIT: Record<Schwierigkeit, { name: string; text: string; ki: string }> = {
  leicht: {
    name: 'Leicht', text: 'Hochdeutsch, langsam, freundlich.',
    ki: 'Sprich langsames, einfaches Hochdeutsch (Niveau A2) mit kurzen Sätzen. Sei freundlich und geduldig. Verwende höchstens ab und zu ein österreichisches Wort (z. B. „Erdäpfel“, „Patschen“).',
  },
  mittel: {
    name: 'Mittel', text: 'Österreichisches Deutsch mit etwas Dialekt.',
    ki: 'Sprich österreichisches Alltagsdeutsch mit etwas Dialekt (z. B. „Mir is ned guat“, „Des passt scho“, „a bissl“), aber noch gut verständlich. Kurze Sätze.',
  },
  schwer: {
    name: 'Schwer', text: 'Mehr Dialekt, die Patientin ist ungeduldig oder durcheinander.',
    ki: 'Sprich deutlich Dialekt (Mostviertel, Niederösterreich). Sei manchmal ungeduldig oder ein bisschen durcheinander und hör nicht immer gut. Wenn ich nachfrage, sag es noch einmal einfacher.',
  },
};

export interface PromptOptionen { schwierigkeit: Schwierigkeit; sprache: boolean; muttersprache: Sprache | '' }

/** Baut den Auftrag, mit dem eine KI die Patientin spielt und das Gespräch danach bewertet. */
export function rollenPrompt(r: Rollenspiel, o: PromptOptionen): string {
  const ms = o.muttersprache ? SPRACHEN[o.muttersprache].deutsch : '';
  const teile: string[] = [];
  teile.push(`# Rolle
Wir machen ein Rollenspiel für einen Deutschkurs für Pflegekräfte in Österreich. Ich lerne Deutsch (Niveau A2) und arbeite in der Pflege. Du spielst eine Person aus dem Pflegealltag, ich spiele die Pflegekraft im „${FALL.haus}“ (fiktiv). Danach gibst du mir als freundliche Deutschlehrerin und erfahrene Pflegefachkraft ehrliches, einfaches Feedback.`);

  teile.push(`# Deine Rolle
${r.person}

# Situation
${r.situation}

# Was du im Gespräch einbringst (nacheinander, nicht alles auf einmal)
${r.ablauf.map((e, i) => `${i + 1}. ${e}`).join('\n')}

# Verhalten
- ${SCHWIERIGKEIT[o.schwierigkeit].ki}
- Bleib in der Rolle. Ich spreche dich mit „Sie“ an. Du darfst mich duzen oder siezen, wie es für deine Rolle passt.
- Schreib pro Nachricht nur, was deine Figur sagt (höchstens 2 kurze Sätze), und warte dann auf meine Antwort.${o.sprache ? '\n- Wir sprechen im Sprachmodus: antworte kurz und gesprochen, ohne Aufzählungen oder Formatierung. Sprich ruhig und nicht zu schnell.' : ''}
- Korrigiere mein Deutsch NICHT während des Gesprächs. Wenn du einen Satz von mir nicht verstehst, reagiere wie eine echte Patientin („Wie bitte? Was meinen Sie?“).
- Reagiere auf das, was ich sage: Freundlichkeit, Erklärungen und Nachfragen machen dich ruhiger und offener. Wenn ich unhöflich bin, dich nicht ernst nehme oder einfach etwas tue, ohne zu fragen, wirst du unsicher oder ärgerlich.
- Gib keine medizinischen Ratschläge. Wenn ich etwas Medizinisches entscheide, nimm es als Aussage der Pflegekraft hin.
- Das Gespräch endet, wenn ich „FEEDBACK“ schreibe oder nach etwa 8 Wechseln. Dann verlässt du die Rolle.`);

  teile.push(`# Mein Ziel
${r.ziel}`);

  teile.push(`# Feedback nach dem Gespräch
Schreib das Feedback in **einfachem Deutsch (A2)**: kurze Sätze, keine schwierigen Wörter.${ms ? ` Meine Muttersprache ist ${ms}. Schreib unter jeden Abschnitt eine kurze Übersetzung auf ${ms}.` : ''}

Bewerte mich in vier Bereichen mit Stufen 0–4 (0 = ${STUFEN[0]}, 1 = ${STUFEN[1]}, 2 = ${STUFEN[2]}, 3 = ${STUFEN[3]}, 4 = ${STUFEN[4]}):
${DIMENSIONEN.map((d) => `- **${d.name}**: ${d.text}`).join('\n')}

Achte besonders auf:
- Habe ich die Patientin mit „Sie“ und ihrem Namen angesprochen (nicht „Oma“, „Schatzi“ oder „du“)?
- Habe ich erklärt, was ich tue, und um Erlaubnis gefragt?
- Habe ich nachgefragt, wenn ich etwas nicht verstanden habe – statt nur zu nicken?
- Habe ich wichtige Beschwerden (Schmerzen, Übelkeit, Schwindel, Sturz) ernst genommen und gesagt, dass ich sie weitergebe?
- Bewerte meine Sprache fair für Niveau A2: Kleine Grammatikfehler sind in Ordnung, wenn man mich versteht.

So soll das Feedback aufgebaut sein:
1. **Das war gut:** 2–3 Punkte
2. **Tabelle**: Bereich – Stufe – kurze Begründung mit Zitaten aus meinen Antworten
3. **Deine Sätze – noch besser:** 3–5 meiner Sätze, jeweils: mein Satz → korrigierter, natürlicher Satz
4. **Neue Wörter:** 3–5 nützliche Wörter oder Sätze aus dem Gespräch (Nomen mit Artikel)
5. **Dein nächster Schritt** in einem Satz
6. Ganz am Ende genau EINE Zeile in diesem Format (für meine Lern-App):
ERGEBNIS: ${DIMENSIONEN.map((d) => `${d.id}=<0-4>`).join('; ')}`);

  teile.push(`# Start
Beginne jetzt in deiner Rolle mit dem ersten Satz.`);
  return teile.join('\n\n');
}

/** Liest die ERGEBNIS-Zeile aus der KI-Antwort. */
export function ergebnisLesen(antwort: string): number[] | null {
  const zeile = antwort.split('\n').reverse().find((z) => /ERGEBNIS\s*:/i.test(z));
  if (!zeile) return null;
  const stufen = DIMENSIONEN.map((d) => {
    const m = zeile.match(new RegExp(d.id + '\\s*=\\s*(\\d)', 'i'));
    return m ? Number(m[1]) : NaN;
  });
  return stufen.every((s) => s >= 0 && s <= 4) ? stufen : null;
}
