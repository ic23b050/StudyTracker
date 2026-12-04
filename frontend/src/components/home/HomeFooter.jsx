import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n/useLanguage.js";
import { version } from "../../../package.json";
import { developer, repositoryUrl } from "./homeContent";

export default function HomeFooter() {
  const { t } = useLanguage();
  const attribution = t("home.footer.attribution", { location: t("home.developer.location") });
  const [attributionBeforeLink, attributionAfterLink] = attribution.split("{developerLink}");

  return (
    <footer className="trackhub-home">
      <div className="home-footer">
        <div className="home-shell">
          <div className="home-footer__top">
            <Link className="home-footer__brand" to="/">TrackHub</Link>
            <nav aria-label={t("home.footer.navigation")}>
              <Link to="/">{t("common.navigation.home")}</Link>
              <Link to="/tasks">{t("home.showcase.tasks.title")}</Link>
              <Link to="/coc">{t("common.navigation.clash")}</Link>
              <a href={repositoryUrl}>{t("home.footer.github")}</a>
            </nav>
          </div>
          <p>{attributionBeforeLink}<a href={developer.github}>{developer.name}</a>{attributionAfterLink}</p>
          <p>{t("home.footer.affiliation")}</p>
          <p className="text-xs">v{version}</p>
        </div>
      </div>
    </footer>
  );
}
