import { roadmap } from "./homeContent";
import { useInViewOnce } from "./useInViewOnce";

export default function HomeRoadmap() {
  const [ref, entered] = useInViewOnce();

  return (
    <section ref={ref} className="home-shell home-section home-roadmap home-reveal" data-entered={entered} aria-labelledby="roadmap-title">
      <h2 id="roadmap-title">What’s built and what’s next</h2>
      <ol className="home-timeline">
        {roadmap.map(({ status, items }) => (
          <li key={status}>
            <h3>{status}</h3>
            <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
