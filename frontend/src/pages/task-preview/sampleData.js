export const sampleDate = { year: 2026, month: 11, day: 3 };

// Each task is [due day, title, project, priority, due time, completed].
export const tasks = [
  [1, "Triage sprint feedback", "Product", "Medium", "10:00 AM", true],
  [2, "Update research notes", "Research", "Low", "3:00 PM", true],
  [3, "Finalize launch brief", "Launch", "High", "10:00 AM", false],
  [3, "Review onboarding flow", "Product", "Medium", "2:00 PM", false],
  [3, "Send sprint recap", "Team", "Low", "9:00 AM", true],
  [4, "Share wireframes", "Design", "Medium", "11:00 AM", false],
  [7, "Kick off usability tests", "Research", "High", "10:00 AM", false],
  [8, "Draft release notes", "Launch", "Medium", "2:00 PM", false],
  [9, "Audit empty states", "Design", "Low", "11:00 AM", false],
  [10, "Ship onboarding v2", "Product", "High", "4:00 PM", false],
  [10, "Check mobile layouts", "Design", "Medium", "1:00 PM", false],
  [11, "Review test findings", "Research", "Medium", "3:00 PM", false],
  [13, "Plan the week", "Personal", "Low", "5:00 PM", false],
  [14, "Write QA checklist", "Launch", "Medium", "10:00 AM", false],
  [16, "Publish help docs", "Launch", "Medium", "2:00 PM", false],
  [17, "Go-live readiness review", "Launch", "High", "11:00 AM", false],
  [18, "Wrap up design sprint", "Design", "Medium", "3:00 PM", false],
  [21, "Archive research clips", "Research", "Low", "10:00 AM", false],
  [22, "Share Q1 proposal", "Product", "High", "2:00 PM", false],
  [23, "Year-end project review", "Team", "Medium", "11:00 AM", false],
  [28, "Clean up backlog", "Product", "Low", "10:00 AM", false],
  [30, "Draft January priorities", "Personal", "Medium", "2:00 PM", false],
].map(([day, title, project, priority, time, completed]) => ({
  day, title, project, priority, time, completed,
}));

// One digit per date. These are sample counts by completion date, independent of task due dates.
const dailyCompletions = [
  "0001201012100013021010101201000",
  "0102010011200013012002012030",
  "1200102301200121020101310201001",
  "231010021320012302102302120013",
  "2100303210210310023201013012103",
  "032120041023101302201402320120",
  "3124021042301304210123021200302",
  "1300203100203012013100302103210",
  "422103014320110431203403230440",
  "2432101435202043031215034320321",
  "543202154220313451304304332454",
  "111",
];

export const monthNames = [
  "January", "February", "March", "April", "May", "June", "July", "August",
  "September", "October", "November", "December",
];

export const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function getMonthStart(month) {
  return (new Date(Date.UTC(sampleDate.year, month, 1)).getUTCDay() + 6) % 7;
}

function getMonthLength(month) {
  return new Date(Date.UTC(sampleDate.year, month + 1, 0)).getUTCDate();
}

const monthStart = getMonthStart(sampleDate.month);
const monthLength = getMonthLength(sampleDate.month);

export const calendarDays = Array.from({
  length: Math.ceil((monthStart + monthLength) / 7) * 7,
}, (_, index) => {
  const date = new Date(Date.UTC(sampleDate.year, sampleDate.month, index - monthStart + 1));
  const day = date.getUTCDate();
  const month = date.getUTCMonth();
  const inMonth = month === sampleDate.month;

  return { day, month, inMonth, tasks: inMonth ? tasks.filter((task) => task.day === day) : [] };
});

export const activityMonths = dailyCompletions.map((counts, month) => {
  const days = Array.from({ length: getMonthLength(month) }, (_, index) => ({
    day: index + 1,
    month,
    count: index < counts.length ? Number(counts[index]) : null,
  }));
  const total = days.reduce((sum, { count }) => sum + (count ?? 0), 0);

  return { name: monthNames[month], days, total };
});

export function getActivityWeeks(startMonth, endMonth) {
  const days = activityMonths.slice(startMonth, endMonth).flatMap((month) => month.days);
  const offset = getMonthStart(startMonth);
  const cells = [...Array(offset).fill(null), ...days];

  return Array.from({ length: Math.ceil(cells.length / 7) }, (_, index) =>
    Array.from({ length: 7 }, (_, day) => cells[index * 7 + day] ?? null),
  );
}

const activityDays = activityMonths.flatMap((month) => month.days).filter(({ count }) => count !== null);
let streak = 0;
let longestStreak = 0;

for (const { count } of activityDays) {
  streak = count > 0 ? streak + 1 : 0;
  longestStreak = Math.max(longestStreak, streak);
}

export const activityStats = {
  total: activityMonths.reduce((sum, month) => sum + month.total, 0),
  activeDays: activityDays.filter(({ count }) => count > 0).length,
  longestStreak,
  currentStreak: streak,
};
