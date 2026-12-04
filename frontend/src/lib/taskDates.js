import { differenceInCalendarDays, isValid, parseISO } from "date-fns";

export function parseTaskDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = parseISO(value);
  return isValid(date) ? date : null;
}

export function describeTaskDueDate(date, today = new Date()) {
  if (!date) return { key: "tasks.due.none", daysLeft: null };

  const daysLeft = differenceInCalendarDays(date, today);
  if (daysLeft < 0) return { key: "tasks.due.overdue", daysLeft };
  if (daysLeft === 0) return { key: "tasks.due.today", daysLeft };
  if (daysLeft === 1) return { key: "tasks.due.tomorrow", daysLeft };
  return { key: "tasks.due.future", daysLeft };
}
