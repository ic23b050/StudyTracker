import { useState } from "react";
import { architecture } from "./homeContent";
import { useInViewOnce } from "./useInViewOnce";

function Node({ nodeKey, selected, onSelect }) {
  const { icon: Icon, title, role } = architecture[nodeKey];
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
  const [selected, setSelected] = useState("spring");
  const [ref, entered] = useInViewOnce();
  const { title, role, detail } = architecture[selected];
  const pulseKey = `${selected}-${entered}`;

  return (
    <section ref={ref} className="home-shell home-section home-architecture" aria-labelledby="architecture-title">
      <div className="home-section-heading">
        <h2 id="architecture-title">Follow a request</h2>
        <p>Explore how the browser, API, and data services work together. Select a node to see its role.</p>
      </div>
      <div className="home-diagram" data-entered={entered}>
        <div className="home-diagram__flow" role="group" aria-label="Application components from browser to backend services">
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
        <p className="sr-only">React sends API requests through Nginx to Spring Boot. Spring Boot connects to PostgreSQL over JDBC and calls the external Clash of Clans API over HTTPS.</p>
        <div id="architecture-detail" className="home-diagram__details">
          {Object.entries(architecture).map(([key, node]) => (
            <div key={key} className="home-diagram__detail" aria-hidden={key !== selected}>
              <div><h3>{node.title}</h3><span>{node.role}</span></div>
              <p>{node.detail}</p>
            </div>
          ))}
          <p className="sr-only" role="status">{title}, {role}. {detail}</p>
        </div>
      </div>
    </section>
  );
}
