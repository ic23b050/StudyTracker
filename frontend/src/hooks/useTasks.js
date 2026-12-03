import { isCancel } from "axios";
import { useEffect, useRef, useState } from "react";
import API from "../services/api.js";
import { createTaskRequestScope } from "../services/taskRequests.js";
import { appendTaskEdit, settleTaskEdit, taskRow, visibleTasks } from "./taskRows.js";

export default function useTasks(session) {
  const [rows, setRows] = useState([]);
  const [loadStatus, setLoadStatus] = useState("loading");
  const [input, setInput] = useState("");
  const [error, setError] = useState(null);
  const [priority, setPriority] = useState("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const scopeRef = useRef(null);
  const nextTemporaryId = useRef(0);

  useEffect(() => {
    const scope = createTaskRequestScope(session);
    scopeRef.current = scope;
    scope.load()
      .then((response) => {
        if (!scope.isCurrent()) return;
        setRows((response.data ?? []).map((task) => taskRow(task)));
        setLoadStatus("ready");
      })
      .catch((failure) => {
        if (!scope.isCurrent()) return;
        setLoadStatus("unavailable");
        if (!isCancel(failure)) setError("Failed to load tasks");
      });
    return scope.dispose;
  }, [session]);

  const tasks = visibleTasks(rows);

  const handleAdd = async () => {
    const scope = scopeRef.current;
    if (!scope?.isCurrent() || loadStatus === "loading" || !input.trim()) return;

    const fields = { title: input, priority, dueDate };
    const id = `temporary-${++nextTemporaryId.current}`;
    setError(null);
    setRows((current) => [...current, taskRow({ ...fields, id, completed: false }, true)]);
    setInput("");

    try {
      const { data } = await scope.trackWrite(API.post("/tasks", fields));
      if (!scope.isCurrent()) return;
      setRows((current) => current.map((row) => row.task.id === id ? taskRow(data) : row));
    } catch (failure) {
      if (!scope.isCurrent()) return;
      setRows((current) => current.filter((row) => row.task.id !== id));
      if (!isCancel(failure)) setError("Failed to add task");
    }
  };

  function updateTask(id, edit, send, errorMessage) {
    const scope = scopeRef.current;
    const row = rows.find((candidate) => candidate.task.id === id);
    if (!scope?.isCurrent() || !row || row.creating) return;
    if (row.edits.some((pending) => pending.type === "delete")) return;
    if (edit.field === "completed" && row.edits.some((pending) => pending.field === "completed")) return;

    if (errorMessage) setError(null);
    setRows((current) => appendTaskEdit(current, id, edit));

    return scope.enqueue(id, async () => {
      try {
        const { data } = await send();
        if (!scope.isCurrent()) return;
        const result = { value: data?.[edit.field] };
        setRows((current) => settleTaskEdit(current, id, edit, result));
      } catch (failure) {
        if (!scope.isCurrent()) return;
        setRows((current) => settleTaskEdit(current, id, edit));
        if (errorMessage && !isCancel(failure)) setError(errorMessage);
      }
    });
  }

  const handleToggle = (id) => {
    const task = tasks.find((candidate) => candidate.id === id);
    if (!task) return;
    const completed = !task.completed;
    return updateTask(
      id,
      { field: "completed", value: completed },
      () => API.put(`/tasks/${id}/completion`, { completed }),
      "Failed to update task completion.",
    );
  };

  const handleDelete = (id) => updateTask(id, { type: "delete" }, () => API.delete(`/tasks/${id}`));

  const handlePriorityChange = (id, value) => updateTask(
    id,
    { field: "priority", value },
    () => API.put(`/tasks/${id}/priority`, { priority: value }),
  );

  const handleDueDateChange = (id, rawDate) => {
    const value = rawDate ? rawDate.split("T")[0] : null;
    return updateTask(
      id,
      { field: "dueDate", value },
      () => API.put(`/tasks/${id}/dueDate`, { dueDate: value }),
    );
  };

  return {
    tasks,
    input,
    setInput,
    handleAdd,
    handleToggle,
    handleDelete,
    loading: loadStatus === "loading",
    hasLoaded: loadStatus === "ready",
    error,
    priority,
    setPriority,
    handlePriorityChange,
    dueDate,
    setDueDate,
    handleDueDateChange,
  };
}
