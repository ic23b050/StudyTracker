import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getFormattingLocale,
  getInitialLanguage,
  LANGUAGE_STORAGE_KEY,
  normalizeLanguage,
  saveLanguage,
} from "../src/i18n/language.js";
import deAT from "../src/i18n/locales/de-AT.js";
import en from "../src/i18n/locales/en.js";
import { createTranslator, formatDate, formatNumber } from "../src/i18n/translate.js";

test("normalizes supported English and German locale tags", () => {
  for (const tag of ["en", "en-GB", "en-US", "EN-au"]) {
    assert.equal(normalizeLanguage(tag), "en");
  }
  for (const tag of ["de", "de-AT", "de-DE", "DE-ch", "de-AT-u-nu-latn"]) {
    assert.equal(normalizeLanguage(tag), "de-AT");
  }
  for (const value of ["fr-FR", "deck", "de--AT", "", null, 42]) {
    assert.equal(normalizeLanguage(value), undefined);
  }
});

test("uses the first supported browser preference in order and does not save it", (context) => {
  const getItem = context.mock.fn(() => null);
  const setItem = context.mock.fn();
  const storage = () => ({ getItem, setItem });

  assert.equal(getInitialLanguage({ languages: ["fr", "de-CH", "en-GB"] }, storage), "de-AT");
  assert.equal(getInitialLanguage({ languages: ["es", "en-GB", "de-AT"] }, storage), "en");
  assert.equal(getInitialLanguage({ languages: [], language: "de-DE" }, storage), "de-AT");
  assert.deepEqual(getItem.mock.calls[0].arguments, [LANGUAGE_STORAGE_KEY]);
  assert.equal(setItem.mock.callCount(), 0);
});

test("honors a valid saved preference and ignores invalid values", () => {
  const browser = { languages: ["fr", "de-DE"] };

  assert.equal(getInitialLanguage(browser, () => ({ getItem: () => "en" })), "en");
  for (const value of ["it-IT", "de--AT", "", "null"]) {
    assert.equal(getInitialLanguage(browser, () => ({ getItem: () => value })), "de-AT");
  }
});

test("falls back to English when there is no supported language", () => {
  const emptyStorage = () => ({ getItem: () => null });

  assert.equal(getInitialLanguage({ languages: ["fr-FR", "es"] }, emptyStorage), "en");
  assert.equal(getInitialLanguage({}, emptyStorage), "en");
});

test("handles storage access, read and write failures safely", () => {
  const fail = () => { throw new Error("storage unavailable"); };
  const browser = { languages: ["de-DE"] };

  assert.equal(getInitialLanguage(browser, fail), "de-AT");
  assert.equal(getInitialLanguage(browser, () => ({ getItem: fail })), "de-AT");
  assert.doesNotThrow(() => saveLanguage("de-AT", fail));
  assert.doesNotThrow(() => saveLanguage("de-AT", () => ({ setItem: fail })));
});

test("saves an explicit selection to the dedicated language key", (context) => {
  const setItem = context.mock.fn();

  saveLanguage("de-AT", () => ({ setItem }));

  assert.deepEqual(setItem.mock.calls[0].arguments, ["trackhub.language", "de-AT"]);
});

test("looks up stable nested message keys", () => {
  assert.equal(createTranslator("de-AT")("common.navigation.tasks"), "Meine Tasks");
  assert.equal(createTranslator("en")("common.navigation.tasks"), "Task Tracker");
  assert.equal(createTranslator("fr")("common.navigation.home"), "Home");
});

test("falls back to English for missing messages and keeps unknown keys visible", () => {
  const t = createTranslator("de-AT", { en, "de-AT": {} });

  assert.equal(t("common.logout"), "Logout");
  assert.equal(t("common.missing"), "common.missing");
  assert.equal(t("constructor.name"), "constructor.name");
});

test("interpolates named parameters as text", () => {
  const t = createTranslator("de-AT");
  const userName = "<Sam & Co.>";

  assert.equal(t("common.welcome", { userName }), "Hallo, <Sam & Co.>!");
  assert.equal(t("common.welcome"), "Hallo, {userName}!");
});

test("selects plural forms by count, including with an English fallback", () => {
  const catalogs = {
    en: { count: { one: "{count} task", other: "{count} tasks" } },
    "de-AT": { count: { one: "{count} Task", other: "{count} Tasks" } },
  };
  const german = createTranslator("de-AT", catalogs);
  const fallback = createTranslator("de-AT", { en: catalogs.en });

  assert.equal(german("count", { count: 1 }), "1 Task");
  assert.equal(german("count", { count: 0 }), "0 Tasks");
  assert.equal(german("count", { count: 2 }), "2 Tasks");
  assert.equal(fallback("count", { count: 1 }), "1 task");
  assert.equal(fallback("count", { count: 2 }), "2 tasks");
});

function dictionaryShape(dictionary) {
  return Object.fromEntries(Object.entries(dictionary).map(([key, value]) => {
    const shape = typeof value === "string"
      ? [...value.matchAll(/\{([a-zA-Z_]\w*)\}/g)].map(([, name]) => name).sort()
      : dictionaryShape(value);
    return [key, shape];
  }));
}

test("the English and German catalogs have the same keys and placeholders", () => {
  assert.deepEqual(dictionaryShape(deAT), dictionaryShape(en));
});

test("formats numbers and dates using the selected regional locale", () => {
  const date = new Date(Date.UTC(2026, 0, 9));
  const dateOptions = { dateStyle: "long", timeZone: "UTC" };
  const percentOptions = { style: "percent", maximumFractionDigits: 1 };

  assert.equal(getFormattingLocale("en"), "en-US");
  assert.equal(getFormattingLocale("de"), "de-AT");
  assert.equal(formatNumber("en", 12345.6), "12,345.6");
  assert.equal(formatNumber("de-AT", 0.125, percentOptions), "12,5\u00a0%");
  assert.equal(formatDate("en", date, dateOptions), "January 9, 2026");
  assert.equal(formatDate("de-AT", date, dateOptions), "9. Jänner 2026");
});
