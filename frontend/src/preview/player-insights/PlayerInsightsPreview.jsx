import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Castle, ChartNoAxesCombined, CircleCheck, FlaskConical, Gem,
  HandHeart, Hammer, History, Layers3, LayoutGrid, PackageOpen, PawPrint,
  Shield, ShieldHalf, Sparkles, Star, Swords, Trophy,
} from "lucide-react";
import { cn } from "cn";
import { ModeToggle } from "@/components/ModeToggle";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import HistoryView from "./HistoryView";
import { achievements, categories, formatNumber, player, summarizeUnits, villages } from "./sampleData";
import "./preview.css";

const categoryStyles = {
  heroes: [ShieldHalf, "indigo"],
  troops: [Swords, "sky"],
  "super-troops": [Sparkles, "violet"],
  spells: [FlaskConical, "violet"],
  siege: [Hammer, "amber"],
  pets: [PawPrint, "mint"],
  equipment: [Gem, "rose"],
  "builder-heroes": [ShieldHalf, "indigo"],
  "builder-troops": [Swords, "sky"],
};

const views = [
  { id: "overview", name: "Overview", icon: LayoutGrid },
  { id: "progression", name: "Progression", icon: ChartNoAxesCombined },
  { id: "history", name: "History", icon: History },
];

const categorySummaries = categories.map((category) => ({
  ...category,
  ...summarizeUnits(category.units),
}));
const progression = summarizeUnits(
  categories.filter(({ id }) => id !== "super-troops").flatMap(({ units }) => units),
);
const gallerySize = categorySummaries.reduce((total, category) => total + category.count, 0);

function IconTile({ icon: Icon, tone = "indigo", className = "" }) {
  return (
    <span className={cn("pi-icon-tile grid size-9 shrink-0 place-items-center rounded-lg", className)} data-tone={tone}>
      <Icon aria-hidden="true" className="size-4.5" />
    </span>
  );
}

function PreviewHeader() {
  return (
    <header className="border-b bg-card">
      <a href="#main-content" className="pi-skip-link">Skip to content</a>
      <div className="pi-container flex min-h-16 items-center justify-between gap-3">
        <nav aria-label="TrackHub navigation" className="flex items-center gap-3 sm:gap-4">
          <Link to="/" className="pi-focus flex items-center gap-2 rounded-md text-lg font-bold tracking-tight">
            <span className="pi-brand-mark grid size-7 place-items-center rounded-lg">
              <Layers3 aria-hidden="true" className="size-4" />
            </span>
            TrackHub
          </Link>
          <span aria-hidden="true" className="h-5 w-px bg-border" />
          <Link to="/coc" className="pi-focus rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground">
            Clash of Clans
          </Link>
        </nav>
        <ModeToggle />
      </div>
    </header>
  );
}

function PlayerBanner() {
  return (
    <section className="pi-player-banner relative isolate overflow-hidden rounded-2xl" aria-labelledby="sample-player">
      <div aria-hidden="true" className="pi-banner-grid" />
      <div aria-hidden="true" className="pi-banner-crest">
        <Shield className="pi-crest-outline" strokeWidth={0.75} />
        <Castle className="pi-crest-castle" strokeWidth={1.15} />
      </div>
      <div className="relative flex flex-wrap items-end justify-between gap-x-16 gap-y-5 p-5 sm:p-7 lg:px-8">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <div className="pi-profile-mark grid size-14 shrink-0 place-items-center rounded-xl sm:size-18">
            <ShieldHalf aria-hidden="true" className="size-7 sm:size-9" strokeWidth={1.4} />
          </div>
          <div>
            <p className="pi-banner-muted text-sm font-medium">Sample player</p>
            <h2 id="sample-player" className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{player.name}</h2>
            <div className="pi-banner-muted mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="font-mono">{player.tag}</span>
              <span className="inline-flex items-center gap-1.5">
                <Shield aria-hidden="true" className="size-3.5" />
                {player.clan}
              </span>
            </div>
          </div>
        </div>
        <dl className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:gap-3">
          <div className="pi-banner-stat rounded-xl px-3 py-2.5 sm:min-w-28 sm:px-4">
            <dt className="pi-banner-muted text-sm">Town Hall</dt>
            <dd className="mt-1 text-2xl leading-none font-semibold tabular-nums">{player.townHall}</dd>
          </div>
          <div className="pi-banner-stat rounded-xl px-3 py-2.5 sm:min-w-28 sm:px-4">
            <dt className="pi-banner-muted text-sm">Experience</dt>
            <dd className="mt-1 text-2xl leading-none font-semibold tabular-nums">{player.experience}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function OverviewView() {
  const stats = [
    { name: "Trophies", value: player.trophies, detail: `Personal best ${formatNumber(player.bestTrophies)}`, icon: Trophy, tone: "amber" },
    { name: "War stars", value: player.warStars, detail: "Lifetime total", icon: Star, tone: "indigo" },
    { name: "Troops donated", value: player.donations, detail: "Sample month", icon: HandHeart, tone: "mint" },
    { name: "Troops received", value: player.received, detail: "Sample month", icon: PackageOpen, tone: "sky" },
  ];
  const progressionRows = [
    ...categorySummaries.filter(({ village, id }) => village === "home" && id !== "super-troops"),
    {
      id: "builder-base",
      name: "Builder Base",
      ...summarizeUnits(categories.filter(({ village }) => village === "builder").flatMap(({ units }) => units)),
    },
  ];
  const achievementStyles = [[Trophy, "amber"], [HandHeart, "mint"], [Star, "violet"]];

  return (
    <div className="space-y-5">
      <dl aria-label="Player statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map(({ name, value, detail, icon, tone }) => (
          <Card key={name} className="gap-1.5 p-3.5 sm:p-4 lg:p-5">
            <div className="mb-1 flex items-center gap-2.5 lg:mb-1.5">
              <IconTile icon={icon} tone={tone} className="size-8" />
              <dt className="text-sm leading-tight font-medium text-muted-foreground">{name}</dt>
            </div>
            <dd className="text-[1.65rem] leading-none font-bold tracking-tight tabular-nums sm:text-[2rem] lg:text-[2.125rem]">{formatNumber(value)}</dd>
            <dd className="text-xs text-muted-foreground sm:text-sm">{detail}</dd>
          </Card>
        ))}
      </dl>
      <div className="grid gap-4 lg:grid-cols-[1.13fr_1fr]">
        <Card className="gap-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="pi-section-title">Progression summary</h3>
              <p className="mt-1 text-muted-foreground">Levels reached against illustrative caps.</p>
            </div>
            <Badge className="pi-accent-badge rounded-md px-2 py-1 text-xs tabular-nums">{progression.percent}% overall</Badge>
          </div>
          <ul className="grid gap-2.5">
            {progressionRows.map(({ id, name, percent }) => (
              <li key={id} className="grid grid-cols-[7rem_minmax(0,1fr)_2.4rem] items-center gap-3 sm:grid-cols-[8rem_minmax(0,1fr)_2.5rem]">
                <span className="font-medium">{name}</span>
                <Progress className="pi-progress" value={percent} aria-label={name} />
                <span className="text-right text-muted-foreground tabular-nums">{percent}%</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="gap-4 p-4 sm:p-5">
          <div>
            <h3 className="pi-section-title">Selected achievements</h3>
            <p className="mt-1 text-muted-foreground">Milestones from the sample profile.</p>
          </div>
          <ul className="divide-y">
            {achievements.map(({ name, value, goal, description }, index) => {
              const [icon, tone] = achievementStyles[index];
              return (
                <li key={name} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <IconTile icon={icon} tone={tone} />
                  <div className="min-w-0 grow">
                    <p className="font-semibold">{name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{description}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    {value >= goal && <span className="pi-complete block text-xs font-medium">Complete</span>}
                    <p className="text-xs text-muted-foreground tabular-nums">{formatNumber(value)} / {formatNumber(goal)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function UnitCard({ unit, categoryId }) {
  const [name, level, cap, owner] = unit;
  const [icon, tone] = categoryStyles[categoryId];
  const remaining = cap - level;
  return (
    <li className="pi-unit-card min-w-0 rounded-xl border bg-card p-2.5 sm:p-3">
      <div className="flex min-h-9 items-center gap-2">
        <IconTile icon={icon} tone={tone} className="size-7 sm:size-8" />
        <div className="min-w-0">
          <h5 className="text-sm leading-snug font-semibold wrap-break-word">{name}</h5>
          {owner && <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{owner}</p>}
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <p className="text-base leading-none font-bold tabular-nums sm:text-lg">
          <span className="sr-only">Level </span>{level}<span className="text-sm font-medium text-muted-foreground"> / {cap}</span>
        </p>
        {remaining === 0 ? (
          <p className="pi-complete flex items-center gap-1 text-xs font-medium">
            <CircleCheck aria-hidden="true" className="size-3.5" />
            Maxed
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">{remaining} {remaining === 1 ? "level" : "levels"} left</p>
        )}
      </div>
      <Progress
        className="pi-progress mt-2.5"
        data-complete={remaining === 0 || undefined}
        value={(100 * level) / cap}
        aria-label={`${name} progression`}
        aria-valuetext={`Level ${level} of ${cap}, illustrative cap`}
      />
    </li>
  );
}

function ProgressionView() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const gallery = useRef(null);
  const visibleCategories = selectedCategory === "all"
    ? categorySummaries
    : categorySummaries.filter(({ id }) => id === selectedCategory);
  const visibleCount = visibleCategories.reduce((total, category) => total + category.count, 0);

  function showCategory(id) {
    setSelectedCategory(id);
    if (gallery.current.getBoundingClientRect().top < 0) {
      gallery.current.scrollIntoView({ block: "start" });
    }
  }

  return (
    <div className="space-y-5">
      <Card className="gap-4 p-4 sm:p-5">
        <div>
          <h3 className="pi-section-title">Upgrade overview</h3>
          <p className="mt-1 text-muted-foreground">Maximum levels are illustrative. Super Troops mirror their base levels, which count once in upgrade totals.</p>
        </div>
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            ["Gallery entries", gallerySize],
            ["Maxed units", `${progression.maxed} / ${progression.count}`],
            ["Levels remaining", progression.remaining],
            ["Levels reached", `${progression.percent}%`],
          ].map(([label, value]) => (
            <div key={label} className="pi-subtle-surface rounded-lg border px-3 py-2.5 sm:px-4">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-xl leading-tight font-semibold tabular-nums sm:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <div className="pi-gallery-nav grid gap-3 rounded-xl border bg-card p-3.5 sm:p-4 lg:grid-cols-[auto_1fr] lg:gap-5" role="group" aria-label="Unit category">
        <div className="flex items-center gap-2 lg:items-start">
          <button type="button" className="pi-category-button pi-focus" aria-pressed={selectedCategory === "all"} aria-controls="unit-gallery" onClick={() => showCategory("all")}>
            All units
          </button>
        </div>
        <div className="grid gap-2.5 lg:border-l lg:pl-5">
          {villages.map(({ id, name }) => (
            <div key={id} className="flex flex-wrap items-center gap-x-2 gap-y-1.5" role="group" aria-label={name}>
              <p className="mr-1 w-full text-sm font-semibold sm:w-25">{name}</p>
              {categorySummaries.filter(({ village }) => village === id).map((category) => (
                <button key={category.id} type="button" aria-label={`${name} ${category.name}`} aria-pressed={selectedCategory === category.id} aria-controls="unit-gallery" onClick={() => showCategory(category.id)} className="pi-category-button pi-focus">
                  {category.name}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">{visibleCount} units shown.</p>
      <div id="unit-gallery" ref={gallery} className="pi-unit-gallery space-y-5">
        {villages.filter(({ id }) => visibleCategories.some(({ village }) => village === id)).map(({ id, name, hall }) => (
          <section key={id} className="space-y-5" aria-labelledby={`${id}-heading`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div className="flex items-center gap-2.5">
                <IconTile icon={id === "home" ? Castle : Hammer} />
                <h3 id={`${id}-heading`} className="text-xl font-semibold tracking-tight">{name}</h3>
              </div>
              <Badge variant="outline" className="rounded-md text-xs">{hall}</Badge>
            </div>
            {visibleCategories.filter(({ village }) => village === id).map(({ id: categoryId, name: title, units, count, maxed, remaining }) => (
              <section key={categoryId} className="space-y-2.5" aria-labelledby={categoryId}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h4 id={categoryId} className="text-base font-semibold">{title}</h4>
                  <p className="text-xs text-muted-foreground tabular-nums sm:text-sm">
                    {maxed}/{count} maxed{categoryId !== "super-troops" && ` · ${remaining} levels remaining`}
                  </p>
                </div>
                <ul className="pi-unit-grid grid gap-2 sm:gap-2.5">
                  {units.map((unit) => <UnitCard key={unit[0]} unit={unit} categoryId={categoryId} />)}
                </ul>
              </section>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

export default function PlayerInsightsPreview() {
  return (
    <div className="pi-page min-h-screen">
      <PreviewHeader />
      <main id="main-content" tabIndex={-1} className="pi-container space-y-4 pb-12 pt-5 sm:space-y-5 sm:pt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">Player Insights</h1>
          <Badge className="pi-accent-badge h-auto gap-1.5 rounded-md px-2.5 py-1 text-xs sm:text-sm">
            <FlaskConical aria-hidden="true" className="size-3.5" />
            Design preview · Sample data
          </Badge>
        </div>
        <PlayerBanner />
        <Tabs defaultValue="overview" className="gap-4 sm:gap-5">
          <div className="border-b">
            <TabsList aria-label="Player Insights views" variant="line" className="pi-tabs w-full justify-start gap-1 p-0 group-data-horizontal/tabs:h-auto sm:w-auto sm:gap-4">
              {views.map(({ id, name, icon: Icon }) => (
                <TabsTrigger key={id} value={id} className="h-11 gap-1.5 px-2 py-2.5 sm:px-4">
                  <Icon aria-hidden="true" className="size-4" />
                  {name}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <TabsContent value="overview" className="pi-focus rounded-md"><OverviewView /></TabsContent>
          <TabsContent value="progression" className="pi-focus rounded-md"><ProgressionView /></TabsContent>
          <TabsContent value="history" className="pi-focus rounded-md"><HistoryView /></TabsContent>
        </Tabs>
        <footer className="flex items-center justify-between gap-2 border-t pt-4 text-sm text-muted-foreground">
          <span>TrackHub Player Insights</span>
          <Link to="/coc" className="pi-focus inline-flex items-center gap-1 rounded-sm font-medium hover:text-foreground">
            Back to tracker
          </Link>
        </footer>
      </main>
    </div>
  );
}
