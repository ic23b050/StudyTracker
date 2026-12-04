import { useLanguage } from "@/i18n/useLanguage.js";
import { roadmap } from "./homeContent";
import { useInViewOnce } from "./useInViewOnce";

export default function HomeRoadmap() {
  const { t } = useLanguage();
  const [ref, entered] = useInViewOnce();

  return (
    <section ref={ref} className="home-shell home-section home-roadmap home-reveal" data-entered={entered} aria-labelledby="roadmap-title">
      <h2 id="roadmap-title">{t("home.roadmap.title")}</h2>
      <ol className="home-timeline">
        {roadmap.map(({ id, items }) => (
          <li key={id}>
            <h3>{t(`home.roadmap.${id}.status`)}</h3>
            <ul>{items.map((item) => <li key={item}>{t(`home.roadmap.${id}.items.${item}`)}</li>)}</ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
