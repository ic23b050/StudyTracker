import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import process from "node:process";
import { test } from "node:test";
import { taskPriorities, taskPriorityKey, warPreferenceKey } from "../src/i18n/trackerLabels.js";
import { createTranslator, formatNumber } from "../src/i18n/translate.js";
import { describeTaskDueDate, parseTaskDate } from "../src/lib/taskDates.js";

const en = createTranslator("en");
const de = createTranslator("de-AT");

test("formats tracker counts and percentages using the selected locale", () => {
  assert.equal(formatNumber("en", 12345), "12,345");
  assert.equal(formatNumber("de-AT", 12345), "12\u00a0345");
  const percent = { style: "percent" };
  assert.equal(formatNumber("en", 0.67, percent), "67%");
  assert.equal(formatNumber("de-AT", 0.67, percent), "67\u00a0%");
});

test("selects singular and plural task summaries while formatting the display counts", () => {
  assert.equal(en("tasks.stats.summary", { count: 1, completed: 1, total: 1 }), "1 of 1 task completed");
  assert.equal(de("tasks.stats.summary", { count: 1, completed: 1, total: 1 }), "1 von 1 Task erledigt");
  for (const language of ["en", "de-AT"]) {
    const t = createTranslator(language);
    const total = formatNumber(language, 12345);
    assert.equal(
      t("tasks.stats.summary", { count: 12345, completed: 2, total }),
      language === "en" ? "2 of 12,345 tasks completed" : "2 von 12\u00a0345 Tasks erledigt",
    );
  }
});

test("describes due dates across a month and year boundary", () => {
  const today = new Date(2026, 11, 31, 23, 30);
  const cases = [
    ["", null, "No due date set", "Kein Fälligkeitsdatum"],
    ["2026-12-30", -1, "Overdue", "Überfällig"],
    ["2026-12-31", 0, "Due today", "Heute fällig"],
    ["2027-01-01", 1, "Due tomorrow", "Morgen fällig"],
    ["2027-01-02", 2, "Due in 2 days", "In 2 Tagen fällig"],
  ];

  for (const [value, expectedDays, expectedEnglish, expectedGerman] of cases) {
    const { key, daysLeft } = describeTaskDueDate(parseTaskDate(value), today);
    const params = { count: daysLeft, days: daysLeft };
    assert.equal(daysLeft, expectedDays);
    assert.equal(en(key, params), expectedEnglish);
    assert.equal(de(key, params), expectedGerman);
  }

  assert.equal(en("tasks.due.future", { count: 1, days: 1 }), "Due in 1 day");
  assert.equal(de("tasks.due.future", { count: 1, days: 1 }), "In 1 Tag fällig");
});

test("accepts only valid date-only values", () => {
  for (const value of [null, undefined, "", "2025-02-29", "2026-01-09T00:00:00Z", "2026-1-9"]) {
    assert.equal(parseTaskDate(value), null);
  }
  assert.equal(parseTaskDate("2028-02-29").getDate(), 29);
});

function assertInTimeZone(timeZone, body) {
  const datesModule = new URL("../src/lib/taskDates.js", import.meta.url).href;
  const translateModule = new URL("../src/i18n/translate.js", import.meta.url).href;
  const script = `
    import assert from "node:assert/strict";
    import { parseTaskDate, describeTaskDueDate } from ${JSON.stringify(datesModule)};
    import { formatDate } from ${JSON.stringify(translateModule)};
    ${body}
  `;
  execFileSync(process.execPath, ["--input-type=module", "-e", script], {
    env: { ...process.env, TZ: timeZone },
  });
}

test("counts local days across both Vienna daylight-saving transitions", () => {
  assertInTimeZone("Europe/Vienna", `
    const beforeSpring = new Date("2026-03-28T23:30:00+01:00");
    const beforeAutumn = new Date("2026-10-24T23:30:00+02:00");
    const springDue = parseTaskDate("2026-03-30");
    const autumnDue = parseTaskDate("2026-10-26");
    assert.equal(springDue.getTimezoneOffset(), -120);
    assert.equal(autumnDue.getTimezoneOffset(), -60);
    assert.equal(describeTaskDueDate(springDue, beforeSpring).daysLeft, 2);
    assert.equal(describeTaskDueDate(autumnDue, beforeAutumn).daysLeft, 2);
    assert.equal(describeTaskDueDate(parseTaskDate("2026-03-29"), beforeSpring).daysLeft, 1);
    assert.equal(describeTaskDueDate(parseTaskDate("2026-10-25"), beforeAutumn).daysLeft, 1);
  `);
});

test("formats the intended local date and preserves tomorrow west of UTC", () => {
  assertInTimeZone("America/Los_Angeles", `
    const date = parseTaskDate("2026-01-09");
    assert.equal(date.getTimezoneOffset(), 480);
    assert.equal(date.getHours(), 0);
    assert.equal(formatDate("en", date, { dateStyle: "long" }), "January 9, 2026");
    assert.equal(formatDate("de-AT", date, { dateStyle: "long" }), "9. Jänner 2026");
    const tonight = new Date("2026-01-08T23:30:00-08:00");
    assert.deepEqual(describeTaskDueDate(date, tonight), { key: "tasks.due.tomorrow", daysLeft: 1 });
  `);
});

test("translates priority and war preference values without changing their codes", () => {
  assert.deepEqual(taskPriorities, ["LOW", "MEDIUM", "HIGH"]);
  assert.deepEqual(taskPriorities.map((value) => en(taskPriorityKey(value))), ["Low", "Medium", "High"]);
  assert.deepEqual(taskPriorities.map((value) => de(taskPriorityKey(value))), ["Niedrig", "Mittel", "Hoch"]);
  assert.equal(en(warPreferenceKey("in")), "Opted in");
  assert.equal(en(warPreferenceKey("out")), "Opted out");
  assert.equal(de(warPreferenceKey("in")), "Dabei");
  assert.equal(de(warPreferenceKey("out")), "Nicht dabei");
});

test("uses localized fallbacks for missing or unknown enum values", () => {
  for (const value of ["__proto__", "other", "", undefined, null]) {
    assert.equal(en(taskPriorityKey(value)), "Priority");
    assert.equal(de(taskPriorityKey(value)), "Priorität");
    assert.equal(en(warPreferenceKey(value)), "—");
    assert.equal(de(warPreferenceKey(value)), "—");
  }
});
