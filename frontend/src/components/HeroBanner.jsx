import { useState, useEffect, Fragment } from "react";
import { Play, Plus, Check, Info, X } from "lucide-react";
import "@fontsource/cinzel/600.css";
import heroData from "../data/heroData";
import "../styles/HeroBanner.css";

function HeroBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [myList, setMyList] = useState([]);
  const [showInfo, setShowInfo] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const currentMovie = heroData[currentIndex];

  const inList = myList.includes(currentMovie.id);

  // Automatically change banner every 7 seconds
  useEffect(() => {
    if (isHovered || showInfo) return;

    const timer = setTimeout(() => {
      setCurrentIndex((previousIndex) =>
        (previousIndex + 1) % heroData.length
      );
    }, 7000);

    return () => clearTimeout(timer);
  }, [currentIndex, isHovered, showInfo]);

  // Manually change banner
  function changeSlide(index) {
    setCurrentIndex(index);
    setShowInfo(false);
  }

  // Add or remove movies from My List
  function toggleMyList() {
    setMyList((previousList) =>
      previousList.includes(currentMovie.id)
        ? previousList.filter((id) => id !== currentMovie.id)
        : [...previousList, currentMovie.id]
    );
  }

  return (
    <section
      className={`hero ${currentMovie.theme}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background image */}

      <img
        key={currentMovie.id}
        src={currentMovie.image}
        alt=""
        className="hero-background"
      />

      <div className="hero-overlay"></div>

      {/* Banner content */}

      <div className="hero-content" key={currentMovie.theme}>
        <div className="hero-label">
          <span className="label-line"></span>
          FANGFLIX FEATURED
        </div>

       <h1 className="hero-logo-container">
        <img
          src={currentMovie.logo}
          alt={[currentMovie.title, currentMovie.subtitle]
             .filter(Boolean)
             .join(" ")}
          className="hero-movie-logo"
        />    
       </h1>

        {/* Movie metadata */}

        <div className="hero-meta">
          <span>{currentMovie.year}</span>

          <span className="meta-dot">•</span>

          <span>{currentMovie.duration}</span>

          {currentMovie.genres.map((genre) => (
            <Fragment key={genre}>
              <span className="meta-dot">•</span>
              <span>{genre}</span>
            </Fragment>
          ))}
        </div>

        {/* Description */}

        <p className="hero-description">
          {currentMovie.description}
        </p>

        {/* Action buttons */}

        <div className="hero-actions">
          <button className="hero-play">
            <Play size={22} fill="currentColor" />
            Play Now
          </button>

          <button
            className="hero-list"
            onClick={toggleMyList}
            aria-pressed={inList}
          >
            {inList ? <Check size={24} /> : <Plus size={24} />}

            {inList ? "Added" : "My List"}
          </button>

          <button
            className="hero-info"
            onClick={() => setShowInfo(!showInfo)}
            aria-label="Movie information"
            aria-expanded={showInfo}
          >
            {showInfo ? <X size={28} /> : <Info size={30} />}
          </button>
        </div>

        {showInfo && (
          <div className="hero-details">
            <p>Title: {currentMovie.title}</p>
            <p>Genre: {currentMovie.genres.join(", ")}</p>
            <p>Release year: {currentMovie.year}</p>
            <p>Duration: {currentMovie.duration}</p>
          </div>
        )}
      </div>

      {/* Carousel indicators */}

      <div className="hero-indicators">
        {heroData.map((movie, index) => (
          <button
            key={movie.id}
            className={`hero-indicator ${
              currentIndex === index ? "active" : ""
            }`}
            onClick={() => changeSlide(index)}
            aria-label={`Show ${movie.title}`}
            aria-current={currentIndex === index ? "true" : undefined}
          />
        ))}
      </div>
    </section>
  );
}

export default HeroBanner;