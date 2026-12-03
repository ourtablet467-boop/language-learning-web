export type SpeechSpeed = 'normal' | 'slow';

const LOCALE_MAP: Record<string, string> = {
  'en-mastery': 'en-US',
  'en-spoken': 'en-US',
  es: 'es-ES',
  ar: 'ar-SA',
  ja: 'ja-JP',
  ko: 'ko-KR',
  de: 'de-DE',
  fr: 'fr-FR',
  bn: 'bn-BD',
};

export function getLocaleForCourse(courseIdOrLocale: string): string {
  return LOCALE_MAP[courseIdOrLocale] || courseIdOrLocale || 'en-US';
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speak(
  text: string,
  langCodeOrCourse: string,
  speed: SpeechSpeed = 'normal',
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStart?.();
    setTimeout(() => onEnd?.(), 650);
    return;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const locale = getLocaleForCourse(langCodeOrCourse);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.rate = speed === 'slow' ? 0.62 : 0.95;
    utterance.pitch = 1.02;

    const voices = synth.getVoices();
    if (voices.length > 0) {
      const exactMatch = voices.find(
        (v) => v.lang.toLowerCase() === locale.toLowerCase()
      );
      const baseLang = locale.split('-')[0].toLowerCase();
      const prefixMatch = voices.find((v) =>
        v.lang.toLowerCase().startsWith(baseLang)
      );
      if (exactMatch) {
        utterance.voice = exactMatch;
      } else if (prefixMatch) {
        utterance.voice = prefixMatch;
      }
    }

    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        onEnd?.();
      }
    };

    utterance.onstart = () => {
      onStart?.();
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    // Fallback safety timer in case a headless/sandboxed browser never fires onend
    const estMs = Math.max(900, Math.min(4500, text.length * (speed === 'slow' ? 120 : 80)));
    setTimeout(finish, estMs);

    onStart?.();
    synth.speak(utterance);
  } catch {
    onStart?.();
    setTimeout(() => onEnd?.(), 600);
  }
}
