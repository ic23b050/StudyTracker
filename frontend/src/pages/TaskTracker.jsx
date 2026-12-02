import useTasks from "../hooks/useTasks";

import Stats from "../components/Stats";
import TaskSection from "../components/TaskSection";

function TaskTracker({ token }) {
  const {
    tasks,
    input,
    setInput,
    handleAdd,
    handleToggle,
    handleDelete,
    loading,
    error: taskError,
    priority,
    setPriority,
    handlePriorityChange,
    dueDate,
    setDueDate,
    handleDueDateChange,
  } = useTasks(token);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const openTasks = totalTasks - completedTasks;

  return (
    <>
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-sm text-muted-foreground">
          Manage and track your task progress.
        </p>
      </div>

      <Stats total={totalTasks} completed={completedTasks} open={openTasks} />

      <TaskSection
        tasks={tasks}
        input={input}
        setInput={setInput}
        onAdd={handleAdd}
        onToggle={handleToggle}
        onDelete={handleDelete}
        loading={loading}
        error={taskError}
        priority={priority}
        setPriority={setPriority}
        onPriorityChange={handlePriorityChange}
        dueDate={dueDate}
        setDueDate={setDueDate}
        onDueDateChange={handleDueDateChange}
      />
    </>
  );
}

export default TaskTracker;
