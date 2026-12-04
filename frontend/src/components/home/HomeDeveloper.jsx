import { MapPin } from "lucide-react";
import portrait from "@/assets/home/developer-portrait.webp";
import { useLanguage } from "@/i18n/useLanguage.js";
import { developer } from "./homeContent";
import { useInViewOnce } from "./useInViewOnce";

export default function HomeDeveloper() {
  const { t } = useLanguage();
  const [ref, entered] = useInViewOnce();

  return (
    <section
      ref={ref}
      className="home-shell home-section home-developer"
      data-entered={entered}
      aria-labelledby="developer-title"
    >
      <div className="home-portrait">
        <img
          src={portrait}
          alt={t("home.developer.portraitAlt", { name: developer.name })}
          width={600}
          height={600}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="home-developer__copy">
        <h2 id="developer-title">{t("home.developer.title")}</h2>
        <h3>{developer.name}</h3>
        <p className="home-developer__location">
          {developer.title}
          <span aria-hidden="true">·</span>
          <MapPin size={16} aria-hidden="true" />
          {t("home.developer.location")}
        </p>
        <p>{t("home.developer.background")}</p>
        <p>{t("home.developer.project")}</p>
        <p><strong>{t("home.developer.career")}</strong></p>
        <div className="home-developer__links">
          <a
            className="home-action home-action--secondary"
            href={developer.github}
          >
            {t("home.developer.github")}
          </a>
        </div>
      </div>
    </section>
  );
}
