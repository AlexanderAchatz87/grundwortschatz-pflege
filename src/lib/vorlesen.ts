// Vorlesen mit der Sprachausgabe des Browsers (Web Speech API): kostenlos, ohne Server, auch offline,
// sofern das Gerät eine passende Stimme hat. Für Deutsch wird österreichisches Deutsch bevorzugt.

export type VorleseSprache = 'de' | 'sk' | 'hu' | 'ro';
export const LOCALE: Record<VorleseSprache, string> = { de: 'de-AT', sk: 'sk-SK', hu: 'hu-HU', ro: 'ro-RO' };

export const kannVorlesen = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function stimme(sprache: VorleseSprache): SpeechSynthesisVoice | undefined {
  const alle = window.speechSynthesis.getVoices();
  if (sprache !== 'de') return alle.find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(sprache));
  return (
    alle.find((v) => v.lang === 'de-AT') ??
    alle.find((v) => v.lang === 'de-DE' && /google|premium|enhanced|anna|petra|helena|katja/i.test(v.name)) ??
    alle.find((v) => v.lang === 'de-DE') ??
    alle.find((v) => v.lang.startsWith('de'))
  );
}

/** Gibt es eine Stimme für diese Sprache? (Deutsch: fast immer; SK/HU/RO: je nach Gerät.) */
export const hatStimme = (sprache: VorleseSprache) => kannVorlesen() && !!stimme(sprache);

/** Liest einen Text vor. Markierungen (**fett**) und Auslassungszeichen werden entfernt. */
export function vorlesen(text: string, langsam = false, fertig?: () => void, sprache: VorleseSprache = 'de') {
  if (!kannVorlesen()) return;
  const s = window.speechSynthesis;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\*+/g, '').replace(/…/g, ', ').replace(/[„“]/g, ''));
  u.lang = LOCALE[sprache];
  const v = stimme(sprache);
  if (v) { u.voice = v; u.lang = v.lang; }
  u.rate = langsam ? 0.68 : 0.92;
  if (fertig) { u.onend = fertig; u.onerror = fertig; }
  s.speak(u);
}

export function stoppen() {
  if (kannVorlesen()) window.speechSynthesis.cancel();
}
