export const DEFAULT_LANGUAGE = "en";
export const LANGUAGE_STORAGE_KEY = "trackhub.language";

export function normalizeLanguage(value) {
  if (typeof value !== "string") return undefined;

  try {
    const { language } = new Intl.Locale(value.trim());
    if (language === "en") return "en";
    if (language === "de") return "de-AT";
  } catch {
    // Ignore malformed locale tags.
  }
}

export function getFormattingLocale(language) {
  return normalizeLanguage(language) === "de-AT" ? "de-AT" : "en-US";
}

export function getInitialLanguage(browser, getStorage) {
  try {
    const saved = normalizeLanguage(getStorage().getItem(LANGUAGE_STORAGE_KEY));
    if (saved) return saved;
  } catch {
    // Browser language detection still works when storage is unavailable.
  }

  const preferences = browser.languages?.length ? browser.languages : [browser.language];
  for (const preference of preferences) {
    const language = normalizeLanguage(preference);
    if (language) return language;
  }
  return DEFAULT_LANGUAGE;
}

export function saveLanguage(language, getStorage) {
  try {
    getStorage().setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // The provider keeps the selection in memory for the current page.
  }
}
