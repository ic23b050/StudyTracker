import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDate, formatNumber } from "@/i18n/translate.js";
import { useLanguage } from "@/i18n/useLanguage.js";
import { describeTaskDueDate, parseTaskDate } from "@/lib/taskDates.js";
import TaskPrioritySelect from "./TaskPrioritySelect";

function TaskItem({
  task,
  onToggle,
  onDelete,
  onPriorityChange,
  onDueDateChange,
}) {
  const { language, t } = useLanguage();
  const dueDate = task.dueDate?.split("T")[0] ?? "";
  const date = parseTaskDate(dueDate);
  const { key: dueDateKey, daysLeft } = describeTaskDueDate(date);
  const isOverdue = daysLeft !== null && daysLeft < 0;
  const dueDateLabel = daysLeft > 1
    ? t(dueDateKey, { count: daysLeft, days: formatNumber(language, daysLeft) })
    : t(dueDateKey);
  const taskName = { title: task.title };

  return (
    <div
      className={`task-item ${task.completed ? "completed" : ""} ${
        task.priority ? task.priority.toLowerCase() : ""
      }`}
    >
      <h3
        className="min-w-0 wrap-anywhere"
        style={{
          textDecoration: task.completed ? "line-through" : "none",
        }}
      >
        {task.title}
      </h3>

      <div className="task-action flex flex-wrap items-center gap-3">
        <TaskPrioritySelect
          value={task.priority || "MEDIUM"}
          onValueChange={(value) => onPriorityChange(task.id, value)}
          disabled={task.creating}
          label={t("tasks.priority.forTask", taskName)}
          className="w-[130px]"
        />

        <Input
          type="date"
          aria-label={t("tasks.fields.dueDateForTask", taskName)}
          className="w-auto"
          value={dueDate}
          disabled={task.creating}
          onChange={(e) => onDueDateChange(task.id, e.target.value)}
        />

        <div>
          {isOverdue ? (
            <Badge
              variant="destructive"
              className={`text-red-950 dark:text-red-200 ${
                task.completed ? "" : "motion-safe:animate-[overdue-pulse_3s_ease-in-out_infinite]"
              }`}
            >
              {dueDateLabel}
            </Badge>
          ) : (
            <p>{dueDateLabel}</p>
          )}
          {date && (
            <time dateTime={dueDate} className="block text-xs text-muted-foreground">
              {formatDate(language, date, { dateStyle: "medium" })}
            </time>
          )}
        </div>

        <Button
          variant={task.completed ? "outline" : "default"}
          aria-label={t(task.completed ? "tasks.actions.reopenTask" : "tasks.actions.completeTask", taskName)}
          onClick={() => onToggle(task.id)}
          disabled={task.creating}
        >
          {t(task.completed ? "tasks.actions.reopen" : "tasks.actions.complete")}
        </Button>

        <Button
          variant="destructive"
          aria-label={t("tasks.actions.deleteTask", taskName)}
          onClick={() => onDelete(task.id)}
          disabled={task.creating}
        >
          {t("tasks.actions.delete")}
        </Button>
      </div>
    </div>
  );
}

export default TaskItem;
