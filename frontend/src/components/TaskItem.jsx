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
  const daysLeft = Math.round(
    (new Date(task.dueDate).getTime() - new Date().getTime()) /
      (1000 * 60 * 60 * 24),
  );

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
          value={task.dueDate ? task.dueDate.split("T")[0] : ""}
          onChange={(e) => onDueDateChange(task.id, e.target.value)}
        />

        <p>
          {task.dueDate
            ? daysLeft === 0
              ? "Due today"
              : daysLeft > 0
                ? `Due in ${daysLeft} days`
                : `${Math.abs(daysLeft)} days overdue`
            : "No due date set"}
        </p>

        <Button
          variant={task.completed ? "outline" : "default"}
          onClick={() => onToggle(task.id)}
        >
          {task.completed ? "Undo" : "Complete"}
        </Button>

        <Button variant="destructive" onClick={() => onDelete(task.id)}>
          Delete
        </Button>
      </div>
    </div>
  );
}

export default TaskItem;
