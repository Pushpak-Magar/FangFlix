import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";

import Navbar from "./components/Navbar";
import HeroBanner from "./components/HeroBanner";
import MovieRow from "./components/MovieRow";
import VideoPlayer from "./components/VideoPlayer";

import { getMovies } from "./services/movieService.js";

import "./App.css";

function App() {
  const [movies, setMovies] = useState(null);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [mini, setMini] = useState(false);

  const dialog = useRef(null);

  // Fetch the movie catalogue only once.
  useEffect(() => {
    let active = true;

    getMovies()
      .then((items) => {
        if (active) {
          setMovies(items);
        }
      })
      .catch((e) => {
        if (active) {
          setError(e.message || "Failed to load movies.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Manage the shared video player.
  useLayoutEffect(() => {
    if (!selected) return;

    const el = dialog.current;
    if (!el) return;

    const previous = document.body.style.overflow;

    if (mini) {
      el.show();
    } else {
      el.showModal();
      document.body.style.overflow = "hidden";
    }

    el.querySelector(".ffp")?.focus({
      preventScroll: true,
    });

    return () => {
      el.close();
      document.body.style.overflow = previous;
    };
  }, [selected, mini]);

  function openMovie(movie) {
    setMini(false);
    setSelected(movie);
  }

  function closePlayer() {
    setSelected(null);
    setMini(false);
  }

  // Build collections from actual backend genre data.
  const recentlyAdded = movies
    ? [...movies].reverse()
    : [];

  const actionSciFi = movies
    ? movies.filter((movie) =>
        /action|sci-fi/i.test(movie.genre || "")
      )
    : [];

  const fantasy = movies
    ? movies.filter((movie) =>
        /fantasy/i.test(movie.genre || "")
      )
    : [];

  const animation = movies
    ? movies.filter((movie) =>
        /animation/i.test(movie.genre || "")
      )
    : [];

  return (
    <>
      <Navbar />

      <main className="home-page">
        <HeroBanner />

        {error && (
          <p className="movie-row-message error" role="alert">
            {error}
          </p>
        )}

        {!error && !movies && (
          <p className="movie-row-message">
            Loading movies...
          </p>
        )}

        {movies && (
          <>
            <MovieRow
              title="Recently Added"
              movies={recentlyAdded}
              onPlay={openMovie}
            />

            <MovieRow
              title="Action & Sci-Fi"
              movies={actionSciFi}
              onPlay={openMovie}
            />

            <MovieRow
              title="Fantasy"
              movies={fantasy}
              onPlay={openMovie}
            />

            <MovieRow
              title="Animation"
              movies={animation}
              onPlay={openMovie}
            />

            {movies.length === 0 && (
              <p className="movie-row-message">
                No movies are currently available.
              </p>
            )}
          </>
        )}
      </main>

      {selected &&
        createPortal(
          <dialog
            ref={dialog}
            aria-label="FangFlix video player"
            onCancel={(e) => {
              if (e.currentTarget.querySelector(".ffp-menu")) {
                e.preventDefault();
                return;
              }

              if (!e.defaultPrevented) {
                e.preventDefault();
                closePlayer();
              }
            }}
            style={{
              position: "fixed",
              inset: mini ? "auto 12px 12px auto" : "0",
              padding: 0,
              border: 0,
              margin: 0,
              width: mini
                ? "min(400px, 100vw - 24px)"
                : "100%",
              height: mini ? "auto" : "100%",
              maxWidth: "none",
              maxHeight: "100dvh",
              aspectRatio: mini ? "16/9" : "auto",
              borderRadius: mini ? 12 : 0,
              zIndex: 9998,
              overflow: "hidden",
              background: "black",
              boxShadow: mini
                ? "0 8px 42px #000b"
                : "none",
            }}
          >
            <VideoPlayer
              key={selected.id}
              movie={selected}
              onClose={closePlayer}
              mini={mini}
              onMiniChange={setMini}
            />
          </dialog>,
          document.body
        )}
    </>
  );
}

export default App;