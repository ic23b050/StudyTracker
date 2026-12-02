import { Link } from "react-router-dom";
import { developer, repositoryUrl } from "./homeContent";

export default function HomeFooter() {
  return (
    <footer className="trackhub-home">
      <div className="home-footer">
        <div className="home-shell">
          <div className="home-footer__top">
            <Link className="home-footer__brand" to="/">TrackHub</Link>
            <nav aria-label="Footer navigation">
              <Link to="/">Home</Link>
              <Link to="/tasks">Task Tracker</Link>
              <Link to="/coc">Clash of Clans</Link>
              <a href={repositoryUrl}>GitHub repository</a>
            </nav>
          </div>
          <p>Built by <a href={developer.github}>{developer.name}</a> in {developer.location}.</p>
          <p>The Clash of Clans tracker is an independent project with no affiliation with Supercell.</p>
        </div>
      </div>
    </footer>
  );
}
