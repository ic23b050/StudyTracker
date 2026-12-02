import { Link } from "react-router-dom";
import { ListTodo, Swords } from "lucide-react";
import taskScreenshot from "@/assets/home/task-tracker.webp";
import cocScreenshot from "@/assets/home/coc-tracker.webp";
import { useInViewOnce } from "./useInViewOnce";

const modules = [
  {
    title: "Task Tracker",
    href: "/tasks",
    action: "Go to Task Tracker",
    icon: ListTodo,
    image: taskScreenshot,
    width: 1079,
    height: 1050,
    alt: "Dark Task Tracker dashboard showing the completion percentage, task priorities, and due-date labels",
    description: "See how much you’ve finished with a completion percentage and progress bar. Set priorities and due dates, and complete or reopen tasks as plans change.",
    storage: "Your tasks are stored in PostgreSQL under your account.",
  },
  {
    title: "Clash of Clans Player Tracker",
    href: "/coc",
    action: "Go to Player Tracker",
    icon: Swords,
    image: cocScreenshot,
    width: 723,
    height: 920,
    alt: "Light Clash of Clans tracker showing two player cards and their village, combat, and donation statistics",
    description: "Look up a player by tag and see Home Village, Builder Base, combat, and donation stats. Keep several cards on hand without signing in.",
    storage: "Saved cards stay in this browser. PostgreSQL stores the latest player record per tag from successful lookups.",
  },
];

function ShowcaseModule({ module }) {
  const [ref, entered] = useInViewOnce();
  const Icon = module.icon;

  return (
    <article ref={ref} className="home-showcase__module" data-entered={entered}>
      <div className="home-showcase__copy">
        <Icon size={28} aria-hidden="true" />
        <h3>{module.title}</h3>
        <p>{module.description}</p>
        <p className="home-showcase__storage">{module.storage}</p>
        <Link className="home-action home-action--secondary" to={module.href}>{module.action}</Link>
      </div>
      <figure className="home-frame">
        <div className="home-frame__bar" aria-hidden="true">
          <span /><span /><span />
          <small>{module.href}</small>
        </div>
        <a href={module.image} aria-label={`View full-size ${module.title} screenshot`}>
          <img
            src={module.image}
            alt={module.alt}
            width={module.width}
            height={module.height}
            loading="lazy"
            decoding="async"
          />
        </a>
      </figure>
    </article>
  );
}

export default function HomeShowcase() {
  return (
    <section className="home-shell home-section home-showcase" aria-labelledby="showcase-title">
      <h2 id="showcase-title">Explore the trackers</h2>
      {modules.map((module) => <ShowcaseModule key={module.href} module={module} />)}
    </section>
  );
}
