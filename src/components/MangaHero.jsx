import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import "./MangaHero.css";

const phrases = [
  "WEAR THE CULTURE.",
  "OWN YOUR PANEL.",
  "DEFINE YOUR ROTATION.",
  "MORE THAN JUST SHOES.",
];

export default function MangaHero() {
  const [phrase, setPhrase] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhrase((previous) => (previous + 1) % phrases.length);
    }, 2600);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="manga-hero">

      <div className="hero-background" />

      <div className="hero-grain" />

      <div className="hero-topline">
        <span>SHOP4MART® / STREET CULTURE</span>
        <span>東京 — STYLE WITHOUT LIMITS</span>
      </div>

      <div className="manga-hero-content">

        <p className="hero-japanese">
          ストリートカルチャー
        </p>

        <p className="hero-eyebrow">
          MANGA EDITION — 001
        </p>

        <div className="hero-title-wrap">
          <h1 className="hero-main-title">
            SHOP<span>4</span>MART
          </h1>

          <span className="hero-title-mark">®</span>
        </div>

        <div className="hero-subtitle-row">
          <span className="hero-side-line" />

          <div className="hero-changing-text" key={phrase}>
            {phrases[phrase]}
          </div>
        </div>

        <p className="hero-description">
          A different kind of rotation.
          <br />
          Inspired by the streets. Made for your world.
        </p>

        <div className="hero-actions">
          <Link to="/shop/all" className="hero-button">
            EXPLORE COLLECTION
            <ArrowUpRight size={17} />
          </Link>

          <span className="hero-edition">
            VOL. 01 — THE NEW GENERATION
          </span>
        </div>

      </div>

      <div className="hero-vertical-text">
        S T R E E T / C U L T U R E
      </div>

      <div className="hero-bottomline">
        <span>01 / THE CULTURE</span>
        <span>YOUR STYLE. YOUR RULES.</span>
        <span>SCROLL TO EXPLORE ↓</span>
      </div>

    </section>
  );
}