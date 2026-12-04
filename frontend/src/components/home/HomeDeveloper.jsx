import { MapPin } from "lucide-react";
import portrait from "@/assets/home/developer-portrait.webp";
import { developer } from "./homeContent";
import { useInViewOnce } from "./useInViewOnce";

export default function HomeDeveloper() {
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
          alt={`Portrait of ${developer.name}`}
          width={600}
          height={600}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="home-developer__copy">
        <h2 id="developer-title">About the developer</h2>
        <h3>{developer.name}</h3>
        <p className="home-developer__location">
          {developer.title}
          <span aria-hidden="true">·</span>
          <MapPin size={16} aria-hidden="true" />
          {developer.location}
        </p>
        <p>
          I'm a Vienna-based software developer with an academic background in
          computer science, having studied five semesters at FH Technikum Wien.
          My main focus is Java and Spring Boot, with a particular interest in
          backend development, application security and software architecture.
        </p>
        <p>
          I built TrackHub to put my knowledge into practice and gain hands-on
          experience across the entire development process, from designing the
          API and database to building the frontend, testing and deploying the
          application.
        </p>
        <p>
          <strong>
            I'm currently looking for my first professional opportunity in
            software development, where I can contribute, learn from experienced
            developers and continue improving my skills.
          </strong>
        </p>
        <div className="home-developer__links">
          <a
            className="home-action home-action--secondary"
            href={developer.github}
          >
            GitHub profile
          </a>
        </div>
      </div>
    </section>
  );
}
