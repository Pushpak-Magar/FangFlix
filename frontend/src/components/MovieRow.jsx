import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import MovieCard from "./MovieCard";
import "../styles/MovieRow.css";

export default function MovieRow({ title, movies = [], onPlay }) {
  const rowRef = useRef(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const container = rowRef.current;
    if (!container) return;

    function updateScrollButtons() {
      setCanScrollLeft(container.scrollLeft > 4);

      setCanScrollRight(
        container.scrollLeft + container.clientWidth <
          container.scrollWidth - 4
      );
    }

    updateScrollButtons();

    container.addEventListener("scroll", updateScrollButtons, {
      passive: true,
    });

    window.addEventListener("resize", updateScrollButtons);

    let observer;

    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateScrollButtons);
      observer.observe(container);
    }

    return () => {
      container.removeEventListener("scroll", updateScrollButtons);
      window.removeEventListener("resize", updateScrollButtons);
      observer?.disconnect();
    };
  }, [movies.length]);

  function scrollMovies(direction) {
    const container = rowRef.current;
    if (!container) return;

    container.scrollBy({
      left: direction * Math.max(container.clientWidth * 0.8, 220),
      behavior: "smooth",
    });
  }

  if (!movies.length) return null;

  const canNavigate = canScrollLeft || canScrollRight;

  return (
    <section className="movie-row" aria-label={title}>
      <div className="movie-row-heading">
        <h2 className="movie-row-title">{title}</h2>

        {canNavigate && (
          <div className="movie-row-navigation">
            <button
              type="button"
              aria-label={`Scroll ${title} left`}
              disabled={!canScrollLeft}
              onClick={() => scrollMovies(-1)}
            >
              <ChevronLeft size={21} />
            </button>

            <button
              type="button"
              aria-label={`Scroll ${title} right`}
              disabled={!canScrollRight}
              onClick={() => scrollMovies(1)}
            >
              <ChevronRight size={21} />
            </button>
          </div>
        )}
      </div>

      <div
        className="movie-container"
        ref={rowRef}
        role="region"
        aria-label={`${title} movies`}
        tabIndex={0}
      >
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onPlay={onPlay}
          />
        ))}
      </div>
    </section>
  );
}