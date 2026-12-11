// Vorlesen mit der Sprachausgabe des Browsers (Web Speech API): kostenlos, ohne Server, auch offline,
// sofern das Gerät eine deutsche Stimme hat. Bevorzugt österreichisches Deutsch.

export const kannVorlesen = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function stimme(): SpeechSynthesisVoice | undefined {
  const alle = window.speechSynthesis.getVoices();
  return (
    alle.find((v) => v.lang === 'de-AT') ??
    alle.find((v) => v.lang === 'de-DE' && /google|premium|enhanced|anna|petra|helena|katja/i.test(v.name)) ??
    alle.find((v) => v.lang === 'de-DE') ??
    alle.find((v) => v.lang.startsWith('de'))
  );
}

/** Liest einen Text vor. Markierungen (**fett**) und Auslassungszeichen werden entfernt. */
export function vorlesen(text: string, langsam = false, fertig?: () => void) {
  if (!kannVorlesen()) return;
  const s = window.speechSynthesis;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\*+/g, '').replace(/…/g, ', ').replace(/[„“]/g, ''));
  u.lang = 'de-AT';
  const v = stimme();
  if (v) { u.voice = v; u.lang = v.lang; }
  u.rate = langsam ? 0.68 : 0.92;
  if (fertig) { u.onend = fertig; u.onerror = fertig; }
  s.speak(u);
}

export function stoppen() {
  if (kannVorlesen()) window.speechSynthesis.cancel();
}
