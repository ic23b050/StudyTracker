import { useEffect, useRef, useState } from "react";
import API from "../services/api.js";

export default function useTasks(token) {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [priority, setPriority] = useState("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const pendingCompletionIds = useRef(new Set());

  const fetchTasks = () => {
    setLoading(true);
    setError(null);

    API.get("/tasks")
      .then((res) => {
        setTasks(res.data || []);
      })
      .catch((err) => {
        setError("Failed to load tasks");
        console.log(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!token) return;

    fetchTasks();
  }, [token]);

  const handleAdd = () => {
    if (!input.trim()) return;

    setError(null);

    const tempTask = {
      id: Date.now(),
      title: input,
      completed: false,
      priority: priority,
      dueDate: dueDate,
    };

    // Update UI immediately
    setTasks((prev) => [...prev, tempTask]);
    setInput("");

    //send request to backend
    API.post("/tasks", { title: input, priority: priority, dueDate: dueDate })
      .then((res) => {
        // replace tempTask with actual task from backend
        setTasks((prev) =>
          prev.map((t) => (t.id === tempTask.id ? res.data : t)),
        );
      })
      .catch((err) => {
        //rollback
        setTasks((prev) => prev.filter((t) => t.id !== tempTask.id));
        setError("Failed to add task");
        console.log(err);
      });
  };

  const handleToggle = async (id) => {
    if (pendingCompletionIds.current.has(id)) return;

    const previousTask = tasks.find((task) => task.id === id);
    if (!previousTask) return;

    const completed = !previousTask.completed;

    pendingCompletionIds.current.add(id);
    setError(null);

    // Optimistically update only completion.
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed } : task)),
    );

    try {
      const response = await API.put(`/tasks/${id}/completion`, {
        completed,
      });

      // Merge only completion, not potentially stale task fields.
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? { ...task, completed: response.data.completed }
            : task,
        ),
      );
    } catch {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? { ...task, completed: previousTask.completed }
            : task,
        ),
      );

      setError("Failed to update task completion.");
    } finally {
      pendingCompletionIds.current.delete(id);
    }
  };

  const handleDelete = (id) => {
    const previousTasks = tasks;

    // 1. instant remove
    setTasks((prev) => prev.filter((t) => t.id !== id));

    // 2. API call
    API.delete(`/tasks/${id}`).catch(() => {
      // rollback if error
      setTasks(previousTasks);
    });
  };

  const handlePriorityChange = (id, newPriority) => {
    let previousTask;

    // optimistic update + capture old value
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          previousTask = t;
          return { ...t, priority: newPriority };
        }
        return t;
      }),
    );

    API.put(`/tasks/${id}/priority`, { priority: newPriority }).catch(() => {
      // rollback if error
      setTasks((prev) => prev.map((t) => (t.id === id ? previousTask : t)));
    });
  };

  const handleDueDateChange = (id, newDueDate) => {
    let previousTask;

    // split date to remove time part
    const dateWithoutTime = newDueDate ? newDueDate.split("T")[0] : "";

    // optimistic update + capture old value
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          previousTask = t;
          return { ...t, dueDate: dateWithoutTime };
        }
        return t;
      }),
    );

    // API call
    API.put(`/tasks/${id}/dueDate`, { dueDate: dateWithoutTime || null }).catch(
      () => {
        // rollback if error
        setTasks((prev) => prev.map((t) => (t.id === id ? previousTask : t)));
      },
    );
  };

  return {
    tasks,
    input,
    setInput,
    handleAdd,
    handleToggle,
    handleDelete,
    loading,
    error,
    priority,
    setPriority,
    handlePriorityChange,
    dueDate,
    setDueDate,
    handleDueDateChange,
  };
}
