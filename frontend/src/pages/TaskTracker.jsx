import useTasks from "../hooks/useTasks";
import { useLanguage } from "@/i18n/useLanguage.js";

import Stats from "../components/Stats";
import TaskSection from "../components/TaskSection";

function TaskTracker({ session }) {
  const { t } = useLanguage();
  const {
    tasks,
    input,
    setInput,
    handleAdd,
    handleToggle,
    handleDelete,
    loading,
    hasLoaded,
    error: taskError,
    priority,
    setPriority,
    handlePriorityChange,
    dueDate,
    setDueDate,
    handleDueDateChange,
  } = useTasks(session);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const openTasks = totalTasks - completedTasks;

  return (
    <>
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{t("tasks.dashboard.title")}</h2>
        <p className="text-sm text-muted-foreground">
          {t("tasks.dashboard.description")}
        </p>
      </div>

      {(hasLoaded || tasks.length > 0) && (
        <Stats total={totalTasks} completed={completedTasks} open={openTasks} />
      )}

      <TaskSection
        tasks={tasks}
        input={input}
        setInput={setInput}
        onAdd={handleAdd}
        onToggle={handleToggle}
        onDelete={handleDelete}
        loading={loading}
        hasLoaded={hasLoaded}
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
