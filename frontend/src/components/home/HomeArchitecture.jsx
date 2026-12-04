import { useState } from "react";
import { useLanguage } from "@/i18n/useLanguage.js";
import { architecture } from "./homeContent";
import { useInViewOnce } from "./useInViewOnce";

function Node({ nodeKey, selected, onSelect }) {
  const { t } = useLanguage();
  const { icon: Icon, title } = architecture[nodeKey];
  const role = t(`home.architecture.nodes.${nodeKey}.role`);
  return (
    <button
      type="button"
      className="home-diagram__node"
      aria-pressed={selected === nodeKey}
      aria-controls="architecture-detail"
      onClick={() => onSelect(nodeKey)}
    >
      <span className="home-diagram__icon"><Icon size={22} aria-hidden="true" /></span>
      <span className="home-diagram__node-copy"><strong>{title}</strong><small>{role}</small></span>
    </button>
  );
}

function Connection({ label, lit, pulseKey }) {
  return (
    <div className="home-diagram__connection" data-lit={lit} aria-hidden="true">
      <span>{label}</span>
      <i><b key={pulseKey} /></i>
    </div>
  );
}

export default function HomeArchitecture() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState("spring");
  const [ref, entered] = useInViewOnce();
  const announcement = t("home.architecture.announcement", {
    title: architecture[selected].title,
    role: t(`home.architecture.nodes.${selected}.role`),
    detail: t(`home.architecture.nodes.${selected}.detail`),
  });
  const pulseKey = `${selected}-${entered}`;

  return (
    <section ref={ref} className="home-shell home-section home-architecture" aria-labelledby="architecture-title">
      <div className="home-section-heading">
        <h2 id="architecture-title">{t("home.architecture.title")}</h2>
        <p>{t("home.architecture.description")}</p>
      </div>
      <div className="home-diagram" data-entered={entered}>
        <div className="home-diagram__flow" role="group" aria-label={t("home.architecture.groupLabel")}>
          <Node nodeKey="react" selected={selected} onSelect={setSelected} />
          <Connection label="/api" lit={selected === "react" || selected === "nginx"} pulseKey={pulseKey} />
          <Node nodeKey="nginx" selected={selected} onSelect={setSelected} />
          <Connection label="HTTP" lit={selected === "nginx" || selected === "spring"} pulseKey={pulseKey} />
          <Node nodeKey="spring" selected={selected} onSelect={setSelected} />
          <div className="home-diagram__branches">
            <div>
              <Connection label="JDBC" lit={selected === "spring" || selected === "postgres"} pulseKey={pulseKey} />
              <Node nodeKey="postgres" selected={selected} onSelect={setSelected} />
            </div>
            <div>
              <Connection label="HTTPS" lit={selected === "spring" || selected === "clash"} pulseKey={pulseKey} />
              <Node nodeKey="clash" selected={selected} onSelect={setSelected} />
            </div>
          </div>
        </div>
        <p className="sr-only">{t("home.architecture.overview")}</p>
        <div id="architecture-detail" className="home-diagram__details">
          {Object.entries(architecture).map(([key, { title }]) => (
            <div key={key} className="home-diagram__detail" aria-hidden={key !== selected}>
              <div><h3>{title}</h3><span>{t(`home.architecture.nodes.${key}.role`)}</span></div>
              <p>{t(`home.architecture.nodes.${key}.detail`)}</p>
            </div>
          ))}
          <p className="sr-only" role="status">{announcement}</p>
        </div>
      </div>
    </section>
  );
}
