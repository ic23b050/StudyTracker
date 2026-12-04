import assert from "node:assert/strict";
import { test } from "node:test";
import { architecture, engineering, metrics, roadmap, stack } from "../src/components/home/homeContent.js";
import deAT from "../src/i18n/locales/de-AT.js";
import { createTranslator } from "../src/i18n/translate.js";

test("both homepage catalogs cover the stable IDs used by the engineering, architecture and roadmap sections", () => {
  const keys = [
    ...metrics.map(({ id }) => `home.engineering.metrics.${id}`),
    ...engineering.flatMap(({ id, title }) => {
      const base = `home.engineering.highlights.${id}`;
      return title ? [`${base}.description`] : [`${base}.title`, `${base}.description`];
    }),
    ...stack.map(({ id }) => `home.engineering.stack.categories.${id}`),
    ...Object.keys(architecture).flatMap((id) => [
      `home.architecture.nodes.${id}.role`,
      `home.architecture.nodes.${id}.detail`,
    ]),
    ...roadmap.flatMap(({ id, items }) => [
      `home.roadmap.${id}.status`,
      ...items.map((item) => `home.roadmap.${id}.items.${item}`),
    ]),
  ];

  const en = createTranslator("en");
  const de = createTranslator("de-AT", { "de-AT": deAT });
  for (const key of keys) {
    assert.ok(en(key).trim() && en(key) !== key, `Missing English text for ${key}`);
    assert.ok(de(key).trim() && de(key) !== key, `Missing German text for ${key}`);
  }
});

test("homepage captions and accessible screenshot names use the selected language", () => {
  const en = createTranslator("en");
  const de = createTranslator("de-AT");
  const preview = "home.planned.calendar.previews.monthly.title";

  assert.equal(en("home.planned.availability"), "Planned · Not yet available");
  assert.equal(de("home.planned.availability"), "Geplant · Noch nicht verfügbar");
  assert.equal(en("home.planned.previewLabel"), "Design preview · Sample data");
  assert.equal(de("home.planned.previewLabel"), "Designvorschau · Beispieldaten");
  assert.equal(en("home.screenshot.open", { title: en(preview) }), "Enlarge Monthly calendar screenshot");
  assert.equal(de("home.screenshot.open", { title: de(preview) }), "Screenshot „Monatskalender“ vergrößern");
});

test("homepage attribution placeholders allow the links to remain React elements", () => {
  for (const language of ["en", "de-AT"]) {
    const t = createTranslator(language);
    const location = t("home.developer.location");
    const attribution = t("home.footer.attribution", { location });
    const credit = t("home.engineering.stack.mavenCredit");

    assert.equal(attribution.split("{developerLink}").length, 2);
    assert.ok(attribution.includes(location));
    assert.equal(credit.split("{foundationLink}").length, 2);
  }
});
