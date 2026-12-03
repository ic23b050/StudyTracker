import { differenceInCalendarDays, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

function TaskItem({
  task,
  onToggle,
  onDelete,
  onPriorityChange,
  onDueDateChange,
}) {
  const dueDate = task.dueDate?.split("T")[0] ?? "";
  const daysLeft = dueDate
    ? differenceInCalendarDays(parseISO(dueDate), new Date())
    : null;
  const isOverdue = daysLeft < 0;
  let dueDateLabel = "No due date set";

  if (daysLeft === 0) {
    dueDateLabel = "Due today";
  } else if (daysLeft === 1) {
    dueDateLabel = "Due tomorrow";
  } else if (daysLeft > 1) {
    dueDateLabel = `Due in ${daysLeft} days`;
  }

  return (
    <div
      className={`task-item ${task.completed ? "completed" : ""} ${
        task.priority ? task.priority.toLowerCase() : ""
      }`}
    >
      <h3
        style={{
          textDecoration: task.completed ? "line-through" : "none",
        }}
      >
        {task.title}
      </h3>

      <div className="task-action flex flex-wrap items-center gap-3">
        <Select
          value={task.priority || "MEDIUM"}
          onValueChange={(value) => onPriorityChange(task.id, value)}
          disabled={task.creating}
        >
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="LOW">Low</SelectItem>
            <SelectItem value="MEDIUM">Medium</SelectItem>
            <SelectItem value="HIGH">High</SelectItem>
          </SelectContent>
        </Select>

        <Input
          type="date"
          className="w-auto"
          value={dueDate}
          disabled={task.creating}
          onChange={(e) => onDueDateChange(task.id, e.target.value)}
        />

        {isOverdue ? (
          <Badge
            variant="destructive"
            className={`text-red-950 dark:text-red-200 ${
              task.completed ? "" : "motion-safe:animate-[overdue-pulse_3s_ease-in-out_infinite]"
            }`}
          >
            Overdue
          </Badge>
        ) : (
          <p>{dueDateLabel}</p>
        )}

        <Button
          variant={task.completed ? "outline" : "default"}
          onClick={() => onToggle(task.id)}
          disabled={task.creating}
        >
          {task.completed ? "Undo" : "Complete"}
        </Button>

        <Button variant="destructive" onClick={() => onDelete(task.id)} disabled={task.creating}>
          Delete
        </Button>
      </div>
    </div>
  );
}

export default TaskItem;
