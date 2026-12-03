import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

function Stats({ total, completed, open }) {
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
  const stats = [
    {
      title: "Total Tasks",
      value: total,
      description: "All your tasks",
    },
    {
      title: "Completed",
      value: completed,
      description: "Successfully finished",
    },
    {
      title: "Open",
      value: open,
      description: "Tasks remaining",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="text-3xl font-bold tracking-tight">
              {stat.value}
            </div>

            <p className="mt-1 text-xs text-muted-foreground">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Completion Rate
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold tracking-tight">
            {completionRate}%
          </div>
          <Progress
            value={completionRate}
            aria-label="Task completion rate"
            className="mt-2"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            {completed} of {total} {total === 1 ? "task" : "tasks"} completed
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default Stats;
