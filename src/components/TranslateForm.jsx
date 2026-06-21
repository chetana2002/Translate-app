import { useCallback, useEffect, useMemo, useState } from "react";
import {
  copyToClipboard,
  debounce,
  DEFAULT_SOURCE,
  DEFAULT_SOURCE_LANG,
  DEFAULT_TARGET_LANG,
  fetchTranslation,
  getLanguageLabel,
  LANGUAGES,
  MAX_CHARS,
  resolveSourceLang,
  speakText,
} from "../utils/translate";
import "./TranslateForm.css";

function TranslateForm() {
  const [translatingText, setTranslatingText] = useState(DEFAULT_SOURCE);
  const [translatedText, setTranslatedText] = useState("");
  const [sourceLang, setSourceLang] = useState(DEFAULT_SOURCE_LANG);
  const [targetLang, setTargetLang] = useState(DEFAULT_TARGET_LANG);
  const [realtimeEnabled, setRealtimeEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [detectedLang, setDetectedLang] = useState("en");

  const runTranslation = useCallback(async (text, fromLang, toLang) => {
    const trimmed = text.trim();

    if (!trimmed) {
      setTranslatedText("");
      setError("");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = await fetchTranslation(trimmed, fromLang, toLang);
      setTranslatedText(result);
      setDetectedLang(resolveSourceLang(fromLang, trimmed));
    } catch (err) {
      setError(err.message || "Unable to translate right now.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const debouncedTranslate = useMemo(
    () =>
      debounce((text, fromLang, toLang) => {
        runTranslation(text, fromLang, toLang);
      }, 500),
    [runTranslation]
  );

  useEffect(() => {
    runTranslation(DEFAULT_SOURCE, DEFAULT_SOURCE_LANG, DEFAULT_TARGET_LANG);
  }, [runTranslation]);

  useEffect(() => {
    if (!realtimeEnabled) return undefined;

    debouncedTranslate(translatingText, sourceLang, targetLang);

    return () => debouncedTranslate.cancel();
  }, [
    translatingText,
    sourceLang,
    targetLang,
    realtimeEnabled,
    debouncedTranslate,
  ]);

  const handleTranslateClick = () => {
    debouncedTranslate.cancel();
    runTranslation(translatingText, sourceLang, targetLang);
  };

  const handleSwapLanguages = () => {
    if (sourceLang === "auto") {
      setSourceLang(targetLang);
      setTargetLang(detectedLang);
      if (translatedText) {
        setTranslatingText(translatedText);
      }
      return;
    }

    setSourceLang(targetLang);
    setTargetLang(sourceLang);

    if (translatedText) {
      setTranslatingText(translatedText);
      setTranslatedText(translatingText);
    }
  };

  const handleCopy = async (text, label) => {
    const copied = await copyToClipboard(text);
    setStatusMessage(copied ? `${label} copied.` : `Could not copy ${label.toLowerCase()}.`);
  };

  const handleSpeak = (text, langCode) => {
    const resolvedLang = langCode === "auto" ? detectedLang : langCode;
    speakText(text, resolvedLang);
    setStatusMessage("Playing audio...");
  };

  const charCount = translatingText.length;
  const sourceLabel =
    sourceLang === "auto"
      ? `Detect Language (${getLanguageLabel(detectedLang)})`
      : getLanguageLabel(sourceLang);

  return (
    <section className="translate-form" aria-label="Translation form">
      <div className="translate-form__toolbar">
        <div className="translate-form__language-group">
          <label className="translate-form__label" htmlFor="source-language">
            From
          </label>
          <select
            id="source-language"
            className="translate-form__select"
            value={sourceLang}
            onChange={(event) => setSourceLang(event.target.value)}
          >
            {LANGUAGES.map((language) => (
              <option key={language.code} value={language.code}>
                {language.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="translate-form__swap"
          onClick={handleSwapLanguages}
          aria-label="Switch languages"
          title="Switch languages"
        >
          ⇄
        </button>

        <div className="translate-form__language-group">
          <label className="translate-form__label" htmlFor="target-language">
            To
          </label>
          <select
            id="target-language"
            className="translate-form__select"
            value={targetLang}
            onChange={(event) => setTargetLang(event.target.value)}
          >
            {LANGUAGES.filter((language) => language.code !== "auto").map(
              (language) => (
                <option key={language.code} value={language.code}>
                  {language.label}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      <div className="translate-form__panels">
        <div className="translate-form__panel">
          <div className="translate-form__panel-header">
            <span className="translate-form__panel-title">{sourceLabel}</span>
            <div className="translate-form__actions">
              <button
                type="button"
                className="translate-form__icon-button"
                onClick={() => handleSpeak(translatingText, sourceLang)}
                aria-label="Listen to source text"
                title="Listen"
              >
                🔊
              </button>
              <button
                type="button"
                className="translate-form__icon-button"
                onClick={() => handleCopy(translatingText, "Source text")}
                aria-label="Copy source text"
                title="Copy"
              >
                📋
              </button>
            </div>
          </div>

          <textarea
            className="translate-form__textarea"
            value={translatingText}
            onChange={(event) => setTranslatingText(event.target.value)}
            maxLength={MAX_CHARS}
            placeholder="Enter text to translate"
            aria-label="Text to translate"
          />

          <div className="translate-form__meta">
            <span>
              {charCount}/{MAX_CHARS}
            </span>
          </div>
        </div>

        <div className="translate-form__panel translate-form__panel--output">
          <div className="translate-form__panel-header">
            <span className="translate-form__panel-title">
              {getLanguageLabel(targetLang)}
            </span>
            <div className="translate-form__actions">
              <button
                type="button"
                className="translate-form__icon-button"
                onClick={() => handleSpeak(translatedText, targetLang)}
                aria-label="Listen to translated text"
                title="Listen"
                disabled={!translatedText}
              >
                🔊
              </button>
              <button
                type="button"
                className="translate-form__icon-button"
                onClick={() => handleCopy(translatedText, "Translation")}
                aria-label="Copy translated text"
                title="Copy"
                disabled={!translatedText}
              >
                📋
              </button>
            </div>
          </div>

          <div
            className={`translate-form__output ${
              isLoading ? "translate-form__output--loading" : ""
            }`}
            aria-live="polite"
          >
            {isLoading && !translatedText ? "Translating..." : translatedText}
          </div>
        </div>
      </div>

      <div className="translate-form__footer">
        <label className="translate-form__toggle">
          <input
            type="checkbox"
            checked={realtimeEnabled}
            onChange={(event) => setRealtimeEnabled(event.target.checked)}
          />
          Real-time translation (debounced)
        </label>

        <button
          type="button"
          className="translate-form__translate-button"
          onClick={handleTranslateClick}
          disabled={isLoading || !translatingText.trim()}
        >
          {isLoading ? "Translating..." : "Translate"}
        </button>
      </div>

      {error && (
        <p className="translate-form__message translate-form__message--error" role="alert">
          {error}
        </p>
      )}

      {statusMessage && !error && (
        <p className="translate-form__message" role="status">
          {statusMessage}
        </p>
      )}
    </section>
  );
}

export default TranslateForm;
