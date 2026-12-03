import assert from "node:assert/strict";
import { test } from "node:test";
import { appendTaskEdit, settleTaskEdit, taskRow, visibleTasks } from "../src/hooks/taskRows.js";

test("a failed edit leaves later optimistic fields in place and rolls back only its own field", () => {
  const initial = [taskRow({ id: 1, priority: "LOW", completed: false, dueDate: null })];
  const priority = { field: "priority", value: "HIGH" };
  const completion = { field: "completed", value: true };
  const dueDate = { field: "dueDate", value: "2027-01-03" };
  let rows = appendTaskEdit(initial, 1, priority);
  rows = appendTaskEdit(rows, 1, completion);
  rows = appendTaskEdit(rows, 1, dueDate);
  rows = settleTaskEdit(rows, 1, priority);
  rows = settleTaskEdit(rows, 1, completion, { value: true });
  const [task] = visibleTasks(rows);
  assert.equal(task.priority, "LOW");
  assert.equal(task.completed, true);
  assert.equal(task.dueDate, "2027-01-03");
});

test("a newer optimistic edit stays visible while an older edit settles", () => {
  const first = { field: "priority", value: "MEDIUM" };
  const latest = { field: "priority", value: "HIGH" };
  let rows = appendTaskEdit([taskRow({ id: 1, priority: "LOW" })], 1, first);
  rows = appendTaskEdit(rows, 1, latest);
  rows = settleTaskEdit(rows, 1, first, { value: "MEDIUM" });
  assert.equal(visibleTasks(rows)[0].priority, "HIGH");
  rows = settleTaskEdit(rows, 1, latest);
  assert.equal(visibleTasks(rows)[0].priority, "MEDIUM");
});

test("a failed delete restores its confirmed row without restoring another deleted task", () => {
  const deleteFirst = { type: "delete" };
  const deleteSecond = { type: "delete" };
  const complete = { field: "completed", value: true };
  const initial = [taskRow({ id: 1, completed: false }), taskRow({ id: 2 })];
  let rows = appendTaskEdit(initial, 1, complete);
  rows = appendTaskEdit(rows, 1, deleteFirst);
  rows = appendTaskEdit(rows, 2, deleteSecond);
  rows = settleTaskEdit(rows, 2, deleteSecond, {});
  rows = settleTaskEdit(rows, 1, complete, { value: true });
  assert.deepEqual(visibleTasks(rows), []);
  rows = settleTaskEdit(rows, 1, deleteFirst);
  assert.deepEqual(visibleTasks(rows), [{ id: 1, completed: true, creating: false }]);
});
