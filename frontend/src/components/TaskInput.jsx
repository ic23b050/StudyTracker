import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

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
  return (
    <div className="input flex flex-wrap items-center gap-3">
      <Input
        placeholder="Enter task..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="flex-1"
      />

      <Select value={priority} onValueChange={setPriority}>
        <SelectTrigger className="w-[150px]">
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
        value={dueDate || ""}
        onChange={(e) => setDueDate(e.target.value)}
        className="w-auto"
      />

      <Button onClick={onAdd} disabled={loading}>Add Task</Button>
    </div>
  );
}

export default TaskInput;
