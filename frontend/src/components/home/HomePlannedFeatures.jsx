import { CalendarDays, TrendingUp } from "lucide-react";
import calendar from "@/assets/home/calendar-preview-light.webp";
import productivity from "@/assets/home/productivity-preview-dark.webp";
import progression from "@/assets/home/player-progression-light.webp";
import history from "@/assets/home/player-history-dark.webp";
import { useLanguage } from "@/i18n/useLanguage.js";
import HomeScreenshot from "./HomeScreenshot";
import { useInViewOnce } from "./useInViewOnce";

const showcases = [
  {
    id: "calendar",
    icon: CalendarDays,
    capabilities: ["planning", "activity", "goals"],
    previews: [
      {
        id: "monthly",
        image: calendar,
        width: 1800,
        height: 1141,
      },
      {
        id: "annual",
        image: productivity,
        width: 1800,
        height: 1176,
      },
    ],
  },
  {
    id: "players",
    icon: TrendingUp,
    capabilities: ["levels", "upgrades", "history"],
    previews: [
      {
        id: "upgrades",
        image: progression,
        width: 1800,
        height: 1885,
      },
      {
        id: "history",
        image: history,
        width: 1800,
        height: 1801,
      },
    ],
  },
];

function PlannedShowcase({ showcase }) {
  const { t } = useLanguage();
  const [ref, entered] = useInViewOnce();
  const { id, icon: Icon, capabilities, previews } = showcase;
  const copy = `home.planned.${id}`;

  return (
    <article ref={ref} className="home-preview" data-entered={entered}>
      <div className="home-preview__copy">
        <Icon size={28} aria-hidden="true" />
        <span className="home-mcp__eyebrow">{t("home.planned.availability")}</span>
        <h3>{t(`${copy}.title`)}</h3>
        <p>{t(`${copy}.description`)}</p>
        <ul role="list">
          {capabilities.map((capability) => (
            <li key={capability}>{t(`${copy}.capabilities.${capability}`)}</li>
          ))}
        </ul>
      </div>
      <div className="home-preview__gallery">
        {previews.map(({ id: previewId, image, width, height }) => {
          const previewCopy = `${copy}.previews.${previewId}`;
          const title = t(`${previewCopy}.title`);
          return (
            <figure key={previewId} className="home-frame home-preview__frame">
              <figcaption className="home-preview__caption">
                <span>{title}</span>
                <small>{t("home.planned.previewLabel")}</small>
              </figcaption>
              <HomeScreenshot
                title={title}
                image={image}
                width={width}
                height={height}
                alt={t(`${previewCopy}.alt`)}
              />
            </figure>
          );
        })}
      </div>
    </article>
  );
}

export default function HomePlannedFeatures() {
  const { t } = useLanguage();

  return (
    <section
      className="home-preview-section"
      aria-labelledby="planned-features-title"
    >
      <div className="home-shell home-section">
        <div className="home-section-heading">
          <h2 id="planned-features-title">{t("home.planned.title")}</h2>
          <p>{t("home.planned.description")}</p>
        </div>
        {showcases.map((showcase) => (
          <PlannedShowcase key={showcase.id} showcase={showcase} />
        ))}
      </div>
    </section>
  );
}
