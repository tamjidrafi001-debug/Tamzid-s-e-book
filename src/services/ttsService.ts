/**
 * Lightweight browser Text-to-Speech helper using Web Speech API.
 * Prefers Bengali voices (bn-BD / bn-IN) when the text contains Bengali characters.
 */

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stripHtmlToText(html: string): string {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function splitIntoChunks(text: string, maxLen = 220): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];

  const sentences = clean.split(/(?<=[।.!?])\s+/);
  const chunks: string[] = [];
  let buffer = '';

  for (const s of sentences) {
    if ((buffer + ' ' + s).trim().length <= maxLen) {
      buffer = (buffer + ' ' + s).trim();
    } else {
      if (buffer) chunks.push(buffer);
      if (s.length <= maxLen) {
        buffer = s;
      } else {
        for (let i = 0; i < s.length; i += maxLen) {
          chunks.push(s.slice(i, i + maxLen));
        }
        buffer = '';
      }
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks;
}

function hasBengaliChars(text: string): boolean {
  return /[\u0980-\u09FF]/.test(text);
}

export interface TtsController {
  stop: () => void;
}

export function speakTextChunks(
  text: string,
  rate: number,
  callbacks: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (message: string) => void;
  }
): TtsController {
  if (!isTtsSupported()) {
    callbacks.onError?.('এই ব্রাউজারে অডিও পড়া (TTS) সমর্থিত নয়।');
    return { stop: () => {} };
  }

  window.speechSynthesis.cancel();
  const chunks = splitIntoChunks(text);
  if (chunks.length === 0) {
    callbacks.onError?.('পড়ার মতো কোনো টেক্সট পাওয়া যায়নি।');
    return { stop: () => {} };
  }

  const prefersBengali = hasBengaliChars(text);
  const voices = window.speechSynthesis.getVoices();
  const matchedVoice = prefersBengali
    ? voices.find((v) => v.lang.toLowerCase().startsWith('bn-bd')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('bn'))
    : voices.find((v) => v.lang.toLowerCase().startsWith('en'));

  let cancelled = false;
  let index = 0;

  const speakNext = () => {
    if (cancelled) return;
    if (index >= chunks.length) {
      callbacks.onEnd?.();
      return;
    }

    const utter = new SpeechSynthesisUtterance(chunks[index]);
    utter.rate = Math.max(0.5, Math.min(2.0, rate));
    utter.lang = prefersBengali ? 'bn-BD' : matchedVoice?.lang || 'en-US';
    if (matchedVoice) {
      utter.voice = matchedVoice;
    }
    utter.onend = () => {
      index += 1;
      speakNext();
    };
    utter.onerror = () => {
      if (!cancelled) {
        cancelled = true;
        callbacks.onEnd?.();
      }
    };

    window.speechSynthesis.speak(utter);
  };

  callbacks.onStart?.();
  speakNext();

  return {
    stop: () => {
      cancelled = true;
      window.speechSynthesis.cancel();
    },
  };
}
