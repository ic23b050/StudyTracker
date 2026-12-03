import { useEffect, useState } from "react";
import {
  Braces, Container, Database, KeyRound, Layers3, ListOrdered,
  Network, Power, ShieldCheck, TableProperties, TestTubeDiagonal,
} from "lucide-react";
import { engineering, metrics, stack } from "./homeContent";
import { useInViewOnce } from "./useInViewOnce";

const technologyAssets = `${import.meta.env.BASE_URL}technology/`;
const technologyLogos = {
  React: "react",
  Vite: "vite",
  "React Router": "react-router",
  "Tailwind CSS": "tailwindcss",
  "shadcn/ui": "shadcnui",
  Axios: "axios",
  "Java 21": "java-duke",
  Maven: "maven",
  JUnit: "junit",
  Testcontainers: "testcontainers",
};

const technologyIcons = {
  "Spring Boot 4": Power,
  "Spring Security": ShieldCheck,
  "Spring Data JPA": Layers3,
  JJWT: KeyRound,
  "PostgreSQL 17": Database,
  Flyway: ListOrdered,
  Hibernate: TableProperties,
  "Docker Compose": Container,
  Nginx: Network,
  Mockito: TestTubeDiagonal,
};

function TechnologyEntry({ name }) {
  const logo = technologyLogos[name];
  const Icon = technologyIcons[name] ?? Braces;
  const contents = (
    <>
      <span className="home-stack__icon" data-logo={logo} aria-hidden="true">
        {logo ? (
          <img
            src={`${technologyAssets}${logo}.svg`}
            width={28}
            height={28}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : (
          <Icon size={22} strokeWidth={1.75} focusable="false" />
        )}
      </span>
      <span>{name}</span>
    </>
  );

  return (
    <li className="home-stack__item">
      {name === "Maven" ? <a href="https://maven.apache.org/">{contents}</a> : contents}
    </li>
  );
}

function Metric({ metric, entered }) {
  const { value, label } = metric;
  const [count, setCount] = useState(value);

  useEffect(() => {
    if (!entered) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let frame;

    function tick(now) {
      const progress = reduced.matches ? 1 : Math.min((now - start) / 650, 1);
      const easeOut = 1 - (1 - progress) ** 2;
      setCount(Math.floor(value * easeOut));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [entered, value]);

  return (
    <li className="home-metrics__item">
      <span className="sr-only">{value}</span>
      <strong aria-hidden="true">{count}</strong>
      <span>{label}</span>
    </li>
  );
}

export default function HomeEngineering() {
  const [metricsRef, metricsEntered] = useInViewOnce();
  const [highlightsRef, highlightsEntered] = useInViewOnce();

  return (
    <div className="home-engineering">
      <section className="home-metrics home-shell" aria-label="TrackHub engineering metrics">
        <ul ref={metricsRef}>
          {metrics.map((metric) => <Metric key={metric.label} metric={metric} entered={metricsEntered} />)}
        </ul>
      </section>
      <section
        ref={highlightsRef}
        className="home-shell home-section home-highlights home-reveal"
        aria-labelledby="engineering-title"
        data-entered={highlightsEntered}
      >
        <h2 id="engineering-title">Under the hood</h2>
        <div className="home-bento">
          {engineering.map(({ title, icon: Icon, description }) => (
            <article key={title}>
              <Icon size={22} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="home-shell home-section home-stack" aria-labelledby="stack-title">
        <h2 id="stack-title">Technology stack</h2>
        <dl>
          {stack.map(({ title, technologies }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>
                <ul className="home-stack__list" role="list">
                  {technologies.map((name) => <TechnologyEntry key={name} name={name} />)}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
        <p className="home-stack__credits">
          Apache Maven and its logo are trademarks of the{" "}
          <a href="https://www.apache.org/">Apache Software Foundation</a>.{" "}
          <a href={`${technologyAssets}NOTICE.txt`}>Icon credits</a>
        </p>
      </section>
    </div>
  );
}
