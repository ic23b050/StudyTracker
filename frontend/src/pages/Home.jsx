import { Link } from "react-router-dom";
import HomeShowcase from "@/components/home/HomeShowcase";
import HomePlannedFeatures from "@/components/home/HomePlannedFeatures";
import HomeMcp from "@/components/home/HomeMcp";
import HomeEngineering from "@/components/home/HomeEngineering";
import HomeArchitecture from "@/components/home/HomeArchitecture";
import HomeRoadmap from "@/components/home/HomeRoadmap";
import HomeDeveloper from "@/components/home/HomeDeveloper";
import { repositoryUrl } from "@/components/home/homeContent";
import "@/components/home/home.css";
import "@/components/home/home-previews.css";

export default function Home() {
  return (
    <div className="trackhub-home">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero__art" aria-hidden="true">
          <div className="home-hero__light" />
          <div className="home-hero__orbit home-hero__orbit--outer" />
          <div className="home-hero__orbit home-hero__orbit--middle" />
          <div className="home-hero__orbit home-hero__orbit--inner" />
        </div>
        <div className="home-shell home-hero__content">
          <p className="home-hero__brand"><span aria-hidden="true" />TrackHub</p>
          <h1 id="home-title">
            Manage tasks.<br />
            <span>Find players.</span>
          </h1>
          <p className="home-hero__description">
            TrackHub is my full-stack project for tracking task progress and looking up Clash of Clans stats by player tag.
          </p>
          <div className="home-hero__actions">
            <Link className="home-action home-action--primary" to="/tasks">Open Task Tracker</Link>
            <Link className="home-action home-action--secondary" to="/coc">Look up a player</Link>
            <a className="home-action home-action--text" href={repositoryUrl}>
              GitHub
            </a>
          </div>
        </div>
      </section>

      <HomeShowcase />
      <HomePlannedFeatures />
      <HomeMcp />
      <HomeEngineering />
      <HomeArchitecture />
      <HomeRoadmap />
      <HomeDeveloper />
    </div>
  );
}
