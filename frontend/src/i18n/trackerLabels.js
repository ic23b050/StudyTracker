const priorityKeys = new Map([
  ["LOW", "tasks.priority.low"],
  ["MEDIUM", "tasks.priority.medium"],
  ["HIGH", "tasks.priority.high"],
]);

export const taskPriorities = [...priorityKeys.keys()];

export function taskPriorityKey(priority) {
  return priorityKeys.get(priority) ?? "tasks.priority.label";
}

const warPreferenceKeys = new Map([
  ["in", "clash.warPreference.in"],
  ["out", "clash.warPreference.out"],
]);

export function warPreferenceKey(preference) {
  return warPreferenceKeys.get(preference) ?? "clash.stats.missing";
}
