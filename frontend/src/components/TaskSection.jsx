import TaskInput from "./TaskInput";
import TaskList from "./TaskList";
import { useLanguage } from "@/i18n/useLanguage.js";

import { Card, CardContent } from "@/components/ui/card";

import { Alert, AlertDescription } from "@/components/ui/alert";

import { Skeleton } from "@/components/ui/skeleton";

function TaskSection({
  tasks,
  input,
  setInput,
  onAdd,
  onToggle,
  onDelete,
  loading,
  hasLoaded,
  error,
  priority,
  setPriority,
  onPriorityChange,
  dueDate,
  setDueDate,
  onDueDateChange,
}) {
  const { t } = useLanguage();

  return (
    <Card className="task-section">
      <CardContent className="space-y-4 pt-6">
        <TaskInput
          input={input}
          setInput={setInput}
          onAdd={onAdd}
          loading={loading}
          priority={priority}
          setPriority={setPriority}
          dueDate={dueDate}
          setDueDate={setDueDate}
        />

        <p role="status" className="sr-only">{loading ? t("tasks.loading") : ""}</p>
        {loading && (
          <div aria-hidden="true" className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{t(error)}</AlertDescription>
          </Alert>
        )}

        {!loading && (hasLoaded || tasks.length > 0) && (
          <TaskList
            tasks={tasks}
            onToggle={onToggle}
            onDelete={onDelete}
            onPriorityChange={onPriorityChange}
            onDueDateChange={onDueDateChange}
          />
        )}
      </CardContent>
    </Card>
  );
}

export default TaskSection;
