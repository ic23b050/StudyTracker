import { CalendarDays, TrendingUp } from "lucide-react";
import calendar from "@/assets/home/calendar-preview-light.webp";
import productivity from "@/assets/home/productivity-preview-dark.webp";
import progression from "@/assets/home/player-progression-light.webp";
import history from "@/assets/home/player-history-dark.webp";
import HomeScreenshot from "./HomeScreenshot";
import { useInViewOnce } from "./useInViewOnce";

const showcases = [
  {
    title: "Calendar & Productivity",
    icon: CalendarDays,
    description: "Plan the month ahead and see how your work adds up over the year.",
    capabilities: [
      "Monthly task planning and an annual productivity overview",
      "Completion history and activity heatmaps",
      "Habits, goals, milestones and streaks",
    ],
    previews: [
      {
        title: "Monthly calendar",
        image: calendar,
        width: 1800,
        height: 1141,
        alt: "Monthly calendar with scheduled tasks, a selected day, and a task agenda",
      },
      {
        title: "Annual productivity",
        image: productivity,
        width: 1800,
        height: 1176,
        alt: "Annual productivity dashboard with a habit heatmap, goals, and progress summaries",
      },
    ],
  },
  {
    title: "Player Insights",
    icon: TrendingUp,
    description: "Follow a Clash of Clans player’s development across upgrades and seasons.",
    capabilities: [
      "Individual troop, hero, spell, pet and equipment levels",
      "Upgrade progression and timelines across historical player snapshots",
      "Trophy and donation history",
    ],
    previews: [
      {
        title: "Upgrade progression",
        image: progression,
        width: 1800,
        height: 1885,
        alt: "Player progression dashboard with individual unit levels and upgrade summaries",
      },
      {
        title: "Player history",
        image: history,
        width: 1800,
        height: 1801,
        alt: "Player history dashboard with trophy and donation charts and snapshot activity",
      },
    ],
  },
];

function PlannedShowcase({ showcase }) {
  const [ref, entered] = useInViewOnce();
  const { title, icon: Icon, description, capabilities, previews } = showcase;

  return (
    <article ref={ref} className="home-preview" data-entered={entered}>
      <div className="home-preview__copy">
        <Icon size={28} aria-hidden="true" />
        <h3>{title}</h3>
        <p>{description}</p>
        <ul role="list">
          {capabilities.map((capability) => <li key={capability}>{capability}</li>)}
        </ul>
      </div>
      <div className="home-preview__gallery">
        {previews.map(({ title, image, width, height, alt }) => (
          <figure key={title} className="home-frame home-preview__frame">
            <figcaption className="home-preview__caption">
              <span>{title}</span>
              <small>Design preview · Sample data</small>
            </figcaption>
            <HomeScreenshot title={title} image={image} width={width} height={height} alt={alt} />
          </figure>
        ))}
      </div>
    </article>
  );
}

export default function HomePlannedFeatures() {
  return (
    <section className="home-preview-section" aria-labelledby="planned-features-title">
      <div className="home-shell home-section">
        <div className="home-section-heading">
          <h2 id="planned-features-title">What we’re designing next</h2>
          <p>Design previews for planned additions to the Task Tracker and Clash of Clans Player Tracker.</p>
        </div>
        {showcases.map((showcase) => <PlannedShowcase key={showcase.title} showcase={showcase} />)}
      </div>
    </section>
  );
}
