import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/i18n/translate.js";
import { useLanguage } from "@/i18n/useLanguage.js";
import { parseTaskDate } from "@/lib/taskDates.js";
import TaskPrioritySelect from "./TaskPrioritySelect";

function TaskInput({
  input,
  setInput,
  onAdd,
  loading,
  priority,
  setPriority,
  dueDate,
  setDueDate,
}) {
  const { language, t } = useLanguage();
  const date = parseTaskDate(dueDate);

  return (
    <div className="input flex flex-wrap items-center gap-3">
      <Input
        aria-label={t("tasks.fields.title")}
        placeholder={t("tasks.fields.titlePlaceholder")}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="flex-1"
      />

      <TaskPrioritySelect
        value={priority}
        onValueChange={setPriority}
        label={t("tasks.priority.label")}
        className="w-[150px]"
      />

      <div>
        <Input
          type="date"
          aria-label={t("tasks.fields.dueDate")}
          value={dueDate || ""}
          onChange={(e) => setDueDate(e.target.value)}
          className="w-auto"
        />
        {date && (
          <time dateTime={dueDate} className="block text-xs text-muted-foreground">
            {formatDate(language, date, { dateStyle: "medium" })}
          </time>
        )}
      </div>

      <Button onClick={onAdd} disabled={loading}>{t("tasks.actions.add")}</Button>
    </div>
  );
}

export default TaskInput;
