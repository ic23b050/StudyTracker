import { Link } from "react-router-dom";
import { ListTodo, Swords } from "lucide-react";
import taskScreenshot from "@/assets/home/task-tracker.webp";
import cocScreenshot from "@/assets/home/coc-tracker.webp";
import { useLanguage } from "@/i18n/useLanguage.js";
import HomeScreenshot from "./HomeScreenshot";
import { useInViewOnce } from "./useInViewOnce";

const modules = [
  {
    id: "tasks",
    href: "/tasks",
    actionKey: "home.hero.openTasks",
    icon: ListTodo,
    image: taskScreenshot,
    width: 1079,
    height: 1050,
  },
  {
    id: "clash",
    href: "/coc",
    actionKey: "home.showcase.clash.action",
    icon: Swords,
    image: cocScreenshot,
    width: 723,
    height: 920,
  },
];

function ShowcaseModule({ module }) {
  const { t } = useLanguage();
  const [ref, entered] = useInViewOnce();
  const { id, href, actionKey, icon: Icon, image, width, height } = module;
  const copy = `home.showcase.${id}`;
  const title = t(`${copy}.title`);

  return (
    <article ref={ref} className="home-showcase__module" data-entered={entered}>
      <div className="home-showcase__copy">
        <Icon size={28} aria-hidden="true" />
        <h3>{title}</h3>
        <p>{t(`${copy}.description`)}</p>
        <p className="home-showcase__storage">{t(`${copy}.storage`)}</p>
        <Link className="home-action home-action--secondary" to={href}>{t(actionKey)}</Link>
      </div>
      <figure className="home-frame">
        <div className="home-frame__bar" aria-hidden="true">
          <span /><span /><span />
          <small>{href}</small>
        </div>
        <HomeScreenshot title={title} image={image} alt={t(`${copy}.alt`)} width={width} height={height} />
      </figure>
    </article>
  );
}

export default function HomeShowcase() {
  const { t } = useLanguage();

  return (
    <section className="home-shell home-section home-showcase" aria-labelledby="showcase-title">
      <h2 id="showcase-title">{t("home.showcase.title")}</h2>
      {modules.map((module) => <ShowcaseModule key={module.id} module={module} />)}
    </section>
  );
}
