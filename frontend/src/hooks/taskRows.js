export function taskRow(task, creating = false) {
  return { task, creating, edits: [] };
}

export function visibleTasks(rows) {
  return rows.flatMap(({ task, creating, edits }) => {
    const visible = { ...task, creating };
    for (const edit of edits) {
      if (edit.type === "delete") return [];
      visible[edit.field] = edit.value;
    }
    return [visible];
  });
}

export function appendTaskEdit(rows, id, edit) {
  return rows.map((row) => row.task.id === id
    ? { ...row, edits: [...row.edits, edit] }
    : row);
}

export function settleTaskEdit(rows, id, edit, result) {
  return rows.flatMap((row) => {
    if (row.task.id !== id) return [row];
    if (result && edit.type === "delete") return [];

    // Reapply later optimistic edits over the last server-confirmed row.
    return [{
      ...row,
      task: result ? { ...row.task, [edit.field]: result.value } : row.task,
      edits: row.edits.filter((pending) => pending !== edit),
    }];
  });
}
