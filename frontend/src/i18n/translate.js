import { DEFAULT_LANGUAGE, getFormattingLocale, normalizeLanguage } from "./language.js";
import deAT from "./locales/de-AT.js";
import en from "./locales/en.js";

const dictionaries = { en, "de-AT": deAT };
const placeholderPattern = /\{([a-zA-Z_]\w*)\}/g;

function findMessage(dictionary, path, locale, count) {
  let value = dictionary;
  for (const segment of path) {
    if (!value || typeof value !== "object" || !Object.hasOwn(value, segment)) {
      return undefined;
    }
    value = value[segment];
  }

  if (value && typeof value === "object" && Number.isFinite(count)) {
    const category = new Intl.PluralRules(locale).select(count);
    value = Object.hasOwn(value, category) ? value[category] : value.other;
  }
  return typeof value === "string" ? value : undefined;
}

export function createTranslator(language, catalogs = dictionaries) {
  const selected = normalizeLanguage(language) ?? DEFAULT_LANGUAGE;
  const locale = getFormattingLocale(selected);

  return function translate(key, params = {}) {
    const path = key.split(".");
    const message = findMessage(catalogs[selected], path, locale, params.count)
      ?? findMessage(catalogs.en, path, "en-US", params.count)
      ?? key;

    return message.replace(placeholderPattern, (match, name) =>
      Object.hasOwn(params, name) ? String(params[name]) : match,
    );
  };
}

export function formatNumber(language, value, options) {
  return new Intl.NumberFormat(getFormattingLocale(language), options).format(value);
}

// Pass a Date or an epoch value. Parse date-only fields as local dates at the call site.
export function formatDate(language, date, options) {
  return new Intl.DateTimeFormat(getFormattingLocale(language), options).format(date);
}
