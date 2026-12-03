import { Link } from "react-router-dom";
import {
  CalendarDays, Check, ChevronLeft, ChevronRight, CircleCheck, Clock3,
  FlaskConical, Flame, Grid2X2, LayoutGrid, ListTodo, Target, TrendingUp,
} from "lucide-react";
import { ModeToggle } from "@/components/ModeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  activityMonths, activityStats, calendarDays, getActivityWeeks, monthNames, sampleDate,
  tasks, weekdays,
} from "./sampleData";
import "./task-preview.css";

const monthName = monthNames[sampleDate.month];
const selectedTasks = tasks.filter((task) => task.day === sampleDate.day);
const selectedWeekday = weekdays[calendarDays.findIndex(
  ({ inMonth, day }) => inMonth && day === sampleDate.day,
) % 7];

function Priority({ value }) {
  return (
    <span className="preview-priority" data-priority={value}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {value}
    </span>
  );
}

function TaskStatus({ completed }) {
  return (
    <span
      className="preview-status"
      data-completed={completed}
      role="img"
      aria-label={completed ? "Completed" : "Open"}
    >
      {completed && <Check size={12} strokeWidth={2.5} />}
    </span>
  );
}

function CalendarView() {
  const completed = tasks.filter((task) => task.completed).length;
  const stats = [
    { label: "Total tasks", value: tasks.length },
    { label: "Completed", value: completed },
    { label: "Remaining", value: tasks.length - completed },
    { label: "Completion rate", value: `${Math.round(completed / tasks.length * 100)}%` },
  ];

  return (
    <div className="preview-calendar-layout">
      <section className="preview-surface min-w-0 overflow-hidden" aria-labelledby="preview-month">
        <div className="preview-panel-header preview-month-header">
          <div className="flex items-center gap-3">
            <span className="preview-icon hidden sm:grid"><CalendarDays size={18} /></span>
            <div>
              <h2 id="preview-month" className="preview-panel-title">
                {monthName} {sampleDate.year}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2" role="group" aria-label="Sample month controls">
            <Button className="preview-placeholder" variant="outline" type="button" disabled>Today</Button>
            <div className="preview-month-arrows">
              <Button className="preview-placeholder" variant="ghost" size="icon" type="button" aria-label="Previous month" disabled>
                <ChevronLeft />
              </Button>
              <Button className="preview-placeholder" variant="ghost" size="icon" type="button" aria-label="Next month" disabled>
                <ChevronRight />
              </Button>
            </div>
          </div>
        </div>
        <dl className="preview-month-stats" aria-label="Monthly task statistics">
          {stats.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <table className="preview-calendar">
          <caption className="sr-only">Sample task due dates for {monthName} {sampleDate.year}</caption>
          <thead>
            <tr>
              {weekdays.map((day) => (
                <th scope="col" key={day} aria-label={day}>{day.slice(0, 3)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: calendarDays.length / 7 }, (_, week) => (
              <tr key={week}>
                {calendarDays.slice(week * 7, week * 7 + 7).map((date) => (
                  <CalendarDay key={`${date.month}-${date.day}`} date={date} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="preview-calendar-legend">
          <span className="preview-meta font-medium">Priority</span>
          {["High", "Medium", "Low"].map((priority) => <Priority key={priority} value={priority} />)}
          <span className="preview-legend-completed"><Check size={13} /> Completed</span>
        </div>
      </section>
      <SelectedDay />
    </div>
  );
}

function CalendarDay({ date }) {
  const isSelected = date.inMonth && date.day === sampleDate.day;
  const visibleTasks = date.tasks.slice(0, 2);

  return (
    <td data-outside={!date.inMonth} data-selected={isSelected}>
      <span className="preview-day-number">
        <span className="sr-only">{monthNames[date.month]} </span>
        {date.day}
        {isSelected && <span className="sr-only">, selected day</span>}
      </span>
      {date.tasks.length > 0 && (
        <ul className="preview-calendar-events">
          {date.tasks.map((task, index) => (
            <li
              className={index >= visibleTasks.length ? "preview-event preview-event-extra" : "preview-event"}
              data-priority={task.priority}
              data-completed={task.completed}
              key={task.title}
              title={`${task.title} · ${task.completed ? "Completed" : `${task.priority} priority`}`}
            >
              {task.completed
                ? <Check className="preview-event-mark" size={12} aria-hidden="true" />
                : <span className="preview-event-mark preview-event-dot" aria-hidden="true" />}
              <span className="preview-event-title">{task.title}</span>
              <span className="sr-only">, {task.priority} priority{task.completed ? ", completed" : ""}</span>
            </li>
          ))}
          {date.tasks.length > visibleTasks.length && (
            <li className="preview-more" aria-hidden="true">+{date.tasks.length - visibleTasks.length} more</li>
          )}
        </ul>
      )}
    </td>
  );
}

function SelectedDay() {
  const completed = selectedTasks.filter((task) => task.completed).length;

  return (
    <aside className="preview-surface preview-agenda" aria-labelledby="preview-day">
      <div className="preview-panel-header">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="preview-eyebrow">Day agenda</p>
          <Badge className="preview-today" variant="secondary">Today</Badge>
        </div>
        <h2 id="preview-day" className="text-xl font-semibold tracking-tight">
          {selectedWeekday}, {monthName.slice(0, 3)} {sampleDate.day}
        </h2>
        <p className="preview-meta mt-1">{selectedTasks.length} tasks due · {completed} completed</p>
      </div>
      <ul className="preview-agenda-list">
        {selectedTasks.map((task) => (
          <li key={task.title} className="preview-agenda-task">
            <TaskStatus completed={task.completed} />
            <div className="min-w-0">
              <h3 className="preview-task-title" data-completed={task.completed}>{task.title}</h3>
              <p className="preview-meta mt-0.5">{task.project}</p>
              <div className="preview-agenda-meta">
                <Priority value={task.priority} />
                <span className="preview-due"><Clock3 size={12} aria-hidden="true" />{task.time}<span className="sr-only"> due</span></span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function ListView() {
  return (
    <section className="preview-surface overflow-hidden" aria-labelledby="preview-list">
      <div className="preview-panel-header flex items-center gap-3">
        <span className="preview-icon"><ListTodo size={18} /></span>
        <div>
          <h2 id="preview-list" className="preview-panel-title">{monthName} tasks</h2>
          <p className="preview-meta mt-0.5">{tasks.length} tasks due this month</p>
        </div>
      </div>
      <ul>
        {tasks.map((task) => (
          <li key={task.title} className="preview-list-task">
            <TaskStatus completed={task.completed} />
            <div className="min-w-0">
              <h3 className="preview-task-title" data-completed={task.completed}>{task.title}</h3>
              <p className="preview-meta mt-0.5">{task.project}</p>
            </div>
            <Priority value={task.priority} />
            <p className="preview-list-date">{monthName.slice(0, 3)} {task.day}<span className="hidden sm:inline"> · {task.time}</span></p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const fullYear = getActivityWeeks(0, 12);
const firstHalf = getActivityWeeks(0, 6);
const secondHalf = getActivityWeeks(6, 12);
const peakMonth = activityMonths.reduce((peak, month) => month.total > peak.total ? month : peak);

const focusWeek = [
  { day: "Monday", completed: true },
  { day: "Tuesday", completed: true },
  { day: "Wednesday", completed: false },
  { day: "Thursday", completed: true },
  { day: "Friday", completed: false },
];

const documentationMilestones = [
  { name: "Outline approved", completed: true },
  { name: "Draft reviewed", completed: true },
  { name: "Publish guides", completed: false },
];

function HeatmapGrid({ weeks, className }) {
  return (
    <div className={`preview-heatmap-layout ${className}`} aria-hidden="true" style={{ "--weeks": weeks.length }}>
      <div className="preview-heatmap-months">
        {weeks.map((week, index) => {
          const firstDay = week.find((date) => date?.day === 1);
          return firstDay && (
            <span key={firstDay.month} style={{ gridColumn: index + 1 }}>
              {monthNames[firstDay.month].slice(0, 3)}
            </span>
          );
        })}
      </div>
      <div className="preview-heatmap-days"><span>Mon</span><span>Wed</span><span>Fri</span></div>
      <div className="preview-heatmap-grid">
        {weeks.flat().map((date, index) => (
          <span
            key={index}
            className="preview-heat-cell"
            data-level={date ? (date.count === null ? "future" : Math.min(date.count, 4)) : "outside"}
            title={date && `${monthNames[date.month]} ${date.day} · ${date.count === null ? "After preview date" : `${date.count} completed`}`}
          />
        ))}
      </div>
    </div>
  );
}

function AnnualView() {
  const metrics = [
    { label: "Tasks completed", value: activityStats.total, icon: CircleCheck },
    { label: "Active days", value: activityStats.activeDays, icon: CalendarDays },
    { label: "Current streak", value: `${activityStats.currentStreak} days`, icon: Flame },
    { label: "Longest streak", value: `${activityStats.longestStreak} days`, icon: TrendingUp },
  ];

  return (
    <div className="preview-annual">
      <section aria-labelledby="preview-year">
        <div className="preview-year-heading">
          <div>
            <h2 id="preview-year" className="text-xl font-semibold tracking-tight">{sampleDate.year} productivity</h2>
            <p className="preview-meta mt-1">Sample completion history through December 3</p>
          </div>
        </div>
        <dl className="preview-surface preview-metrics">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div className="preview-metric" key={label}>
              <dt><Icon size={15} aria-hidden="true" />{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="preview-surface" aria-labelledby="preview-activity">
        <div className="preview-panel-header">
          <h2 id="preview-activity" className="preview-panel-title">Completion activity</h2>
          <p className="preview-meta mt-0.5">Daily task completions, from zero to four or more.</p>
        </div>
        <div className="preview-heatmap-body">
          <HeatmapGrid weeks={fullYear} className="preview-heatmap-wide" />
          <HeatmapGrid weeks={firstHalf} className="preview-heatmap-compact" />
          <HeatmapGrid weeks={secondHalf} className="preview-heatmap-compact" />
          <div className="preview-heatmap-legend">
            <span className="preview-heatmap-key">
              <span>0</span>
              {[0, 1, 2, 3, 4].map((level) => <span className="preview-heat-cell" data-level={level} key={level} aria-hidden="true" />)}
              <span>4+</span>
            </span>
            <span className="preview-heatmap-key">
              <span className="preview-heat-cell" data-level="future" aria-hidden="true" />
              After preview date
            </span>
          </div>
        </div>
      </section>
      <div className="preview-annual-detail">
        <section className="preview-surface min-w-0" aria-labelledby="preview-monthly">
          <div className="preview-panel-header">
            <h2 id="preview-monthly" className="preview-panel-title">Monthly completions</h2>
            <p className="preview-meta mt-0.5">{peakMonth.name} led with {peakMonth.total} completions. December is in progress.</p>
          </div>
          <ol className="preview-monthly-chart">
            {activityMonths.map(({ name, total }, month) => (
              <li key={name}>
                <span className="sr-only">{name}: {total} completed tasks</span>
                <span className="preview-bar-value" aria-hidden="true">{total}</span>
                <div className="preview-bar-track" aria-hidden="true">
                  <span className="preview-bar" data-current={month === sampleDate.month} style={{ height: `${total / peakMonth.total * 100}%` }} />
                </div>
                <span aria-hidden="true">{name.slice(0, 3)}</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="preview-surface" aria-labelledby="preview-planned">
          <div className="preview-panel-header flex items-start justify-between gap-2">
            <div>
              <h2 id="preview-planned" className="preview-panel-title">Productivity tools</h2>
            </div>
            <Badge variant="outline">Planned</Badge>
          </div>
          <ul className="preview-planned-list">
            <li>
              <span className="preview-icon"><Flame size={16} /></span>
              <div>
                <h3>Habits &amp; streaks</h3>
                <p>Deep work · {focusWeek.filter((day) => day.completed).length} of {focusWeek.length} days this week</p>
                <ul className="preview-habit-week" aria-label="Sample habit progress">
                  {focusWeek.map(({ day, completed }) => (
                    <li key={day} data-completed={completed}>
                      <span className="sr-only">{day}{completed ? ", completed" : ""}</span>
                      <span aria-hidden="true">{completed ? <Check size={12} /> : day.slice(0, 1)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
            <li>
              <span className="preview-icon"><Target size={16} /></span>
              <div>
                <h3>Goals &amp; milestones</h3>
                <p>Documentation rollout · {documentationMilestones.filter((item) => item.completed).length} of {documentationMilestones.length} milestones</p>
                <ul className="preview-milestones" aria-label="Sample documentation milestones">
                  {documentationMilestones.map(({ name, completed }) => (
                    <li key={name}><TaskStatus completed={completed} />{name}</li>
                  ))}
                </ul>
              </div>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}

export default function TaskPreview() {
  return (
    <div className="task-preview min-h-screen">
      <a href="#main-content" className="preview-skip">Skip to content</a>
      <header className="preview-header">
        <div className="preview-shell preview-topbar">
          <div className="preview-brand-group">
            <Link to="/" className="preview-brand">
              <span className="preview-brand-icon"><LayoutGrid size={15} /></span>
              TrackHub
            </Link>
            <span className="preview-breadcrumb">Task Tracker</span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/tasks" className={buttonVariants({ variant: "ghost", className: "preview-live-link" })}>Live tracker</Link>
            <ModeToggle />
          </div>
        </div>
      </header>
      <main id="main-content" className="preview-shell preview-main" tabIndex={-1}>
        <div className="preview-heading">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1>Task workspace</h1>
            <Badge variant="outline" className="preview-badge"><FlaskConical />Design preview</Badge>
          </div>
          <p>Plan your tasks and review your productivity with sample data.</p>
        </div>
        <Tabs defaultValue="calendar" className="preview-tabs">
          <TabsList activateOnFocus aria-label="Task workspace views" className="preview-view-switch">
            <TabsTrigger value="list" data-list-view=""><ListTodo />List</TabsTrigger>
            <TabsTrigger value="calendar"><CalendarDays />Calendar</TabsTrigger>
            <TabsTrigger value="year"><Grid2X2 />Year</TabsTrigger>
          </TabsList>
          <TabsContent value="list"><ListView /></TabsContent>
          <TabsContent value="calendar"><CalendarView /></TabsContent>
          <TabsContent value="year"><AnnualView /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
