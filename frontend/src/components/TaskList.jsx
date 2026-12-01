import TaskItem from "./TaskItem";

function TaskList({
  tasks,
  onToggle,
  onDelete,
  onPriorityChange,
  onDueDateChange,
}) {
  return (
    <div className="space-y-3">
      {tasks.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No tasks found. Add a task to get started!
        </p>
      ) : (
        tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={onToggle}
            onDelete={onDelete}
            onPriorityChange={onPriorityChange}
            onDueDateChange={onDueDateChange}
          />
        ))
      )}
    </div>
  );
}

export default TaskList;
