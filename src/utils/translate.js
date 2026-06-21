import {
  DETECTION_PATTERNS,
  LANGUAGES,
  SPEECH_LOCALES,
} from "./languages";

export { LANGUAGES };

export const DEFAULT_SOURCE = "Hello, how are you";
export const DEFAULT_SOURCE_LANG = "en";
export const DEFAULT_TARGET_LANG = "fr";
export const MAX_CHARS = 500;

export function getLanguageLabel(code) {
  return LANGUAGES.find((lang) => lang.code === code)?.label ?? code;
}

export function detectLanguage(text) {
  const sample = text.trim();
  if (!sample) return "en";

  for (const { code, regex } of DETECTION_PATTERNS) {
    if (regex.test(sample)) return code;
  }

  return "en";
}

export function resolveSourceLang(sourceLang, text) {
  if (sourceLang === "auto") {
    return detectLanguage(text);
  }
  return sourceLang;
}

export async function fetchTranslation(text, sourceLang, targetLang) {
  const trimmed = text.trim();
  if (!trimmed) {
    return "";
  }

  const resolvedSource = resolveSourceLang(sourceLang, trimmed);
  if (resolvedSource === targetLang) {
    return trimmed;
  }

  const langpair = `${resolvedSource}|${targetLang}`;

  try {
    const postResponse = await fetch("https://api.mymemory.translated.net/get", {
      method: "POST",
      body: JSON.stringify({ q: trimmed, langpair }),
      headers: { "Content-Type": "application/json" },
    });

    if (postResponse.ok) {
      const postData = await postResponse.json();
      const postResult = postData?.responseData?.translatedText;
      if (postResult) return postResult;
    }
  } catch {
    // Fall back to GET request below.
  }

  const params = new URLSearchParams({ q: trimmed, langpair });
  const getResponse = await fetch(
    `https://api.mymemory.translated.net/get?${params.toString()}`
  );

  if (!getResponse.ok) {
    throw new Error("Translation request failed.");
  }

  const getData = await getResponse.json();
  const translated = getData?.responseData?.translatedText;

  if (!translated) {
    throw new Error("No translation returned.");
  }

  return translated;
}

export function debounce(fn, delay) {
  let timerId;

  const debounced = (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };

  debounced.cancel = () => clearTimeout(timerId);

  return debounced;
}

export async function copyToClipboard(text) {
  if (!text) return false;

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "absolute";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  }
}

export function speakText(text, langCode) {
  if (!text.trim() || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang =
    langCode === "auto"
      ? "en-US"
      : SPEECH_LOCALES[langCode] ?? langCode;
  window.speechSynthesis.speak(utterance);
}
