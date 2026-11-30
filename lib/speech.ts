import { SPEECH_LOCALE } from "./i18n";
import type { LangCode } from "./types";

const YES_WORDS = new Set([
  "haan",
  "ha",
  "haa",
  "ji",
  "yes",
  "yeah",
  "sahi",
  "correct",
  "theek",
  "sari",
  "aamam",
  "avunu",
  "ho",
  "hoy",
  "haudu",
  "hya",
  "theek hai",
  "sahi hai",
  "haan ji",
  "हाँ",
  "हां",
  "जी",
  "सही",
  "ठीक",
  "ठीक है",
  "सही है",
  "हाँ जी",
]);

const NO_WORDS = new Set([
  "nahi",
  "nahin",
  "na",
  "no",
  "galat",
  "wrong",
  "illai",
  "kaadu",
  "nako",
  "illa",
  "naa",
  "galat hai",
  "नहीं",
  "नही",
  "ना",
  "गलत",
]);

const LANGUAGE_NAMES: Record<string, LangCode> = {
  hindi: "hi",
  english: "en",
  tamil: "ta",
  telugu: "te",
  bengali: "bn",
  bangla: "bn",
  marathi: "mr",
  kannada: "kn",
  malayalam: "ml",
  gujarati: "gu",
  punjabi: "pa",
};

export type ListenEndReason = "silence" | "stopped" | "error";

export interface ListenHandlers {
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onEnd: (reason: ListenEndReason) => void;
  onError: (code: string) => void;
}

export interface ListenSession {
  stop: () => void;
}

interface SpeechAlt {
  transcript: string;
}

interface SpeechResultLike {
  isFinal: boolean;
  0?: SpeechAlt;
}

interface SpeechEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechResultLike>;
}

interface RecognitionErrorLike {
  error?: string;
}

interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechEventLike) => void) | null;
  onerror: ((event: RecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
}

type RecognitionCtor = new () => RecognitionLike;

function browserWindow():
  | (Window & {
      SpeechRecognition?: RecognitionCtor;
      webkitSpeechRecognition?: RecognitionCtor;
    })
  | null {
  if (typeof window === "undefined") return null;
  return window as Window & {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
}

function recognitionCtor(): RecognitionCtor | null {
  const w = browserWindow();
  if (!w) return null;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function recognitionSupported(): boolean {
  return recognitionCtor() !== null;
}

export function synthesisSupported(): boolean {
  return typeof window !== "undefined" && typeof window.speechSynthesis !== "undefined";
}

function normalizeAnswer(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[?.!,।]/g, "")
    .replace(/\s+/g, " ");
}

export function polarity(text: string): "yes" | "no" | null {
  const norm = normalizeAnswer(text);
  if (!norm) return null;
  if (YES_WORDS.has(norm)) return "yes";
  if (NO_WORDS.has(norm)) return "no";
  const tokens = norm.split(" ");
  if (
    tokens.includes("pata") ||
    tokens.includes("malum") ||
    tokens.includes("maaloom") ||
    tokens.includes("पता") ||
    norm.includes("पता नहीं")
  ) {
    return null;
  }
  if (tokens.every((token) => YES_WORDS.has(token))) return "yes";
  if (tokens.length <= 3 && tokens.some((token) => NO_WORDS.has(token))) {
    if (tokens.some((token) => YES_WORDS.has(token))) return null;
    return "no";
  }
  return null;
}

export function isYes(text: string): boolean {
  return polarity(text) === "yes";
}

export function isNo(text: string): boolean {
  return polarity(text) === "no";
}

export function detectLanguageSwitch(text: string): LangCode | null {
  const norm = text.toLowerCase();
  const named =
    "hindi|english|tamil|telugu|bengali|bangla|marathi|kannada|malayalam|gujarati|punjabi";
  const mein = norm.match(
    new RegExp(`\\b(${named})\\b(?:\\s+\\w+){0,2}\\s+(mein|me|main|boliye|bolo|please)\\b`),
  );
  if (mein) return LANGUAGE_NAMES[mein[1]] ?? null;
  const speak = norm.match(new RegExp(`speak(?:\\s+in)?\\s+(${named})\\b`));
  if (speak) return LANGUAGE_NAMES[speak[1]] ?? null;
  return null;
}

let speaking = false;

export function isSpeaking(): boolean {
  return speaking;
}

export function cancelSpeak(): void {
  speaking = false;
  if (!synthesisSupported()) return;
  window.speechSynthesis.cancel();
}

function chooseVoice(lang: LangCode, voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const wanted = SPEECH_LOCALE[lang].toLowerCase();
  const prefix = wanted.slice(0, 2);
  return (
    voices.find((voice) => voice.lang.toLowerCase() === wanted) ||
    voices.find((voice) => voice.lang.toLowerCase().startsWith(prefix)) ||
    voices.find((voice) => voice.lang.toLowerCase().startsWith("hi")) ||
    voices.find((voice) => voice.lang.toLowerCase().startsWith("en")) ||
    null
  );
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const ready = synth.getVoices();
  if (ready.length > 0) return Promise.resolve(ready);
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      synth.removeEventListener("voiceschanged", finish);
      resolve(synth.getVoices());
    };
    synth.addEventListener("voiceschanged", finish);
    window.setTimeout(finish, 500);
  });
}

export async function speak(
  text: string,
  lang: LangCode,
  options?: { rate?: number },
): Promise<void> {
  cancelSpeak();
  if (!text.trim() || !synthesisSupported()) return;
  const voices = await loadVoices();
  if (!synthesisSupported()) return;
  await new Promise<void>((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LOCALE[lang];
    const voice = chooseVoice(lang, voices);
    if (voice) utterance.voice = voice;
    utterance.rate = options?.rate ?? 1;
    speaking = true;
    const finish = () => {
      speaking = false;
      resolve();
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    window.speechSynthesis.speak(utterance);
  });
}

/**
 * Start listening. Cancels any read-aloud first so a tap on the mic
 * interrupts speech (barge-in). Stops after silenceMs of no new words.
 */
export function listen(
  lang: LangCode,
  handlers: ListenHandlers,
  silenceMs = 4000,
): ListenSession | null {
  cancelSpeak();
  const Ctor = recognitionCtor();
  if (!Ctor) {
    handlers.onError("not-supported");
    handlers.onEnd("error");
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = SPEECH_LOCALE[lang];
  recognition.continuous = true;
  recognition.interimResults = true;

  let stopped = false;
  let restarts = 0;
  let finalText = "";
  let silenceTimer = 0;

  const clearSilence = () => {
    if (silenceTimer) window.clearTimeout(silenceTimer);
    silenceTimer = 0;
  };

  const stop = (reason: ListenEndReason) => {
    if (stopped) return;
    stopped = true;
    clearSilence();
    try {
      recognition.stop();
    } catch {
      /* recognition already ended */
    }
    handlers.onEnd(reason);
  };

  const armSilence = () => {
    clearSilence();
    silenceTimer = window.setTimeout(() => stop("silence"), silenceMs);
  };

  recognition.onresult = (event) => {
    let interim = "";
    let spoken = "";
    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const result = event.results[index];
      const piece = result?.[0]?.transcript ?? "";
      if (result?.isFinal) spoken += piece;
      else interim += piece;
    }
    if (spoken.trim()) {
      finalText = `${finalText} ${spoken}`.trim();
      handlers.onFinal(finalText);
    }
    // Show everything heard so far, not only the words still being guessed.
    handlers.onInterim(`${finalText} ${interim}`.trim());
    armSilence();
  };

  recognition.onerror = (event) => {
    const code = event.error || "unknown";
    if (code === "no-speech" || code === "aborted") return;
    handlers.onError(code);
    if (
      code === "not-allowed" ||
      code === "network" ||
      code === "service-not-allowed" ||
      code === "audio-capture"
    ) {
      stop("error");
    }
  };

  recognition.onend = () => {
    if (stopped) return;
    restarts += 1;
    if (restarts > 3) {
      stop("error");
      return;
    }
    try {
      recognition.start();
    } catch {
      stop("error");
    }
  };

  try {
    recognition.start();
    armSilence();
  } catch {
    handlers.onError("start-failed");
    handlers.onEnd("error");
    return null;
  }

  return {
    stop: () => stop("stopped"),
  };
}
