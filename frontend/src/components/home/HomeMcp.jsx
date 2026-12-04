import {
  Braces,
  Cable,
  Layers3,
  ListTodo,
  LockKeyhole,
  MessageSquare,
  Monitor,
  Swords,
} from "lucide-react";
import { useLanguage } from "@/i18n/useLanguage.js";
import { useInViewOnce } from "./useInViewOnce";

const prompts = ["planTasks", "summarizeProductivity", "findUpgrades"];

function McpNode({ icon: Icon, title, detail }) {
  return (
    <div className="home-mcp__node">
      <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        {detail && <span>{detail}</span>}
      </div>
    </div>
  );
}

function McpArchitecture() {
  const { t } = useLanguage();
  const [ref, entered] = useInViewOnce();

  return (
    <figure
      ref={ref}
      className="home-mcp__diagram"
      data-entered={entered}
      aria-labelledby="mcp-diagram-caption"
    >
      <figcaption id="mcp-diagram-caption">
        {t("home.mcp.diagram.caption")}
      </figcaption>
      <p className="sr-only">
        {t("home.mcp.diagram.description")}
      </p>
      <div className="home-mcp__flow" aria-hidden="true">
        <div className="home-mcp__lane">
          <span className="home-mcp__status">{t("home.mcp.diagram.existing")}</span>
          <McpNode icon={Monitor} title={t("home.mcp.diagram.webApp")} />
          <span className="home-mcp__connection" />
          <McpNode
            icon={Braces}
            title="REST API"
            detail={t("home.mcp.diagram.restDetail")}
          />
          <span className="home-mcp__merge" />
        </div>
        <div className="home-mcp__lane home-mcp__lane--planned">
          <span className="home-mcp__status">{t("home.mcp.diagram.planned")}</span>
          <McpNode icon={MessageSquare} title={t("home.mcp.diagram.assistants")} />
          <span className="home-mcp__connection" />
          <McpNode
            icon={Cable}
            title={t("home.mcp.diagram.server")}
            detail={t("home.mcp.diagram.serverDetail")}
          />
          <span className="home-mcp__merge" />
        </div>
        <div className="home-mcp__core">
          <McpNode icon={Layers3} title={t("home.mcp.diagram.services")} />
          <div className="home-mcp__capabilities">
            <span>
              <ListTodo size={17} /> {t("home.mcp.diagram.tasks")}
            </span>
            <span>
              <Swords size={17} /> {t("home.mcp.diagram.players")}
            </span>
          </div>
        </div>
      </div>
    </figure>
  );
}

export default function HomeMcp() {
  const { t } = useLanguage();

  return (
    <section className="home-mcp" aria-labelledby="mcp-title">
      <div className="home-shell home-section">
        <div className="home-section-heading home-mcp__heading">
          <p className="home-mcp__eyebrow">
            {t("home.planned.availability")} · Model Context Protocol
          </p>
          <h2 id="mcp-title">{t("home.mcp.title")}</h2>
          <p>{t("home.mcp.description")}</p>
        </div>
        <div className="home-mcp__body">
          <McpArchitecture />
          <div className="home-mcp__examples">
            <h3>{t("home.mcp.examples")}</h3>
            <ul role="list">
              {prompts.map((prompt) => (
                <li key={prompt}>
                  <q>{t(`home.mcp.prompts.${prompt}`)}</q>
                </li>
              ))}
            </ul>
            <p className="home-mcp__access">
              <LockKeyhole size={21} strokeWidth={1.75} aria-hidden="true" />
              <span>
                <strong>{t("home.mcp.accessTitle")}</strong> {t("home.mcp.accessDescription")}
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
