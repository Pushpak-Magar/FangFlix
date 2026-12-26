import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Play, Plus, ThumbsUp, VideoOff, X } from "lucide-react";
import { getPosterUrl } from "../services/movieService.js";

// The preview is rendered outside the scrolling row. Its styles are scoped to it.
const previewStyles = `
.ff-preview {
  position: fixed; z-index: 5000; width: min(320px, calc(100vw - 24px));
}
/* Keep the pointer area fixed. The dark panel and the poster move independently. */
.ff-preview .ff-surface {
  position: relative; color: white; text-align: left; isolation: isolate;
  max-height: calc(100dvh - 24px);
}
.ff-preview .ff-shell {
  position: absolute; inset: 0; z-index: -1; transform-origin: 0 0;
  border-radius: 12px; background: linear-gradient(145deg, #342027, #17171b 60%);
  box-shadow: 0 16px 44px #000a; outline: 1px solid #ffffff18;
}
.ff-preview .ff-art {
  position: relative; width: 100%; aspect-ratio: 16/9;
  display: flex; align-items: center;
}
.ff-preview .ff-art img {
  position: absolute; left: 4%; top: 6%; width: 33%; height: 88%;
  object-fit: contain; object-position: center; transform-origin: 0 0;
  pointer-events: none; z-index: 1;
}
body > .ff-preview .ff-surface .ff-art strong {
  box-sizing: border-box; margin-left: 41%; padding: 0 12px 0 0;
  font-size: clamp(16px, 5vw, 21px); line-height: 1.15;
  text-wrap: balance; overflow-wrap: anywhere;
  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4;
  overflow: hidden;
}
.ff-preview .ff-art strong::before {
  content: ""; display: block; width: 26px; height: 2px;
  margin-bottom: 10px; background: #e5092f;
}
.ff-preview .ff-art strong:only-child { margin-left: 8%; }
.ff-preview .ff-body { border-top: 1px solid #ffffff10; }
.ff-preview .ff-surface { overflow: visible; }
.ff-preview .ff-scroll { overflow: visible; }
@media (max-height: 560px) {
  .ff-preview .ff-scroll { max-height: calc(100dvh - 24px); overflow: auto; overscroll-behavior: contain; }
}
.ff-preview .ff-body { padding: 18px 20px 21px; }
.ff-preview .ff-actions, .ff-preview .ff-meta {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
}
.ff-preview button {
  display: grid; place-items: center; width: 44px; height: 44px;
  padding: 0; border: 2px solid #ffffff70; border-radius: 12px;
  color: white; background: #252529; cursor: pointer;
}
.ff-preview button:hover { border-color: white; background: #38383d; }
.ff-preview button:focus-visible { outline: 3px solid #ff3456; outline-offset: 3px; }
.ff-preview button[aria-pressed=true] { color: #ff4868; border-color: #ff3456; }
.ff-preview .ff-play { background: white; color: #08080a; border: 0; }
.ff-preview .ff-play:hover { background: #e5092f; color: white; }
.ff-preview .ff-play:disabled { background: #333339; color: #aaa; cursor: default; }
.ff-preview .ff-more { margin-left: auto; }
.ff-preview .ff-more[aria-expanded=true] svg { transform: rotate(180deg); }
.ff-preview .ff-close {
  position: absolute; top: 10px; right: 10px; width: 36px;
  height: 36px; border-radius: 50%; background: #09090bd9; border: 0;
}
.ff-preview .ff-meta { margin-top: 18px; color: #e3e3e7; font-size: 14px; }
.ff-preview .ff-state { color: #61dc91; font-weight: 600; }
.ff-preview .ff-state.off { color: #bcbcc5; }
.ff-preview .ff-year { border: 1px solid #777; padding: 1px 6px; border-radius: 3px; }
.ff-preview p { margin: 14px 0 0; line-height: 1.5; font-size: 15px; }
.ff-preview .ff-details { border-top: 1px solid #ffffff20; padding-top: 12px; color: #ccc; }
`;

function durationLabel(minutes) {
  return [Math.floor(minutes / 60) ? Math.floor(minutes / 60) + "h" : "",
    minutes % 60 ? minutes % 60 + "m" : ""].filter(Boolean).join(" ");
}

export default function MovieCard({ movie, onPlay }) {
  const card = useRef(null);
  const trigger = useRef(null);
  const preview = useRef(null);
  const timer = useRef(null);
  const closing = useRef(null);
  const motion = useRef([]);
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [inList, setInList] = useState(false);
  const [liked, setLiked] = useState(false);
  const [failedImage, setFailedImage] = useState(null);
  const poster = movie.poster_path ? getPosterUrl(movie.id) : null;
  const hasPoster = poster && failedImage !== poster;
  const hasVideo = Boolean(movie.video_path);

  function cancelTimers() {
    clearTimeout(timer.current);
    clearTimeout(closing.current);
    timer.current = null;
    closing.current = null;
  }

  function dismiss(restoreFocus = false) {
    cancelTimers();
    setOpen(false);
    setDetails(false);
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
  }

  // Start only on real motion: closing a preview exposes the card underneath
  // and fires pointerenter even if the mouse hasn't moved.
  function hover(event) {
    if (event.pointerType !== "mouse" || open || timer.current !== null) return;
    timer.current = setTimeout(() => {
      timer.current = null;
      setOpen(true);
    }, 160);
  }

  function stay() {
    cancelTimers();
    for (const animation of motion.current) {
      if (animation.playbackRate < 0) {
        animation.playbackRate = 1;
        animation.play();
      }
    }
  }

  function leave(event) {
    if (event.pointerType !== "mouse") return;
    cancelTimers();
    if (!open) return;
    const next = event.relatedTarget;
    if (next instanceof Node && (preview.current?.contains(next) || card.current?.contains(next))) {
      stay();
      return;
    }
    if (preview.current?.querySelector(":focus-visible")) return;
    // Reverse from the current frame even if the user leaves mid-expansion.
    const animations = motion.current;
    if (!animations.length) return dismiss();
    for (const animation of animations) {
      animation.playbackRate = -1.65;
      animation.play();
    }
    closing.current = setTimeout(() => dismiss(), Math.ceil(animations[0].currentTime / 1.65) + 20);
  }

  useEffect(() => cancelTimers, []);

  // Clamp the panel to the viewport, even on the first and last cards.
  useLayoutEffect(() => {
    if (!open) return;
    const panel = preview.current;
    function position() {
      const r = card.current.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const left = (r.left + r.right - panel.offsetWidth) / 2;
      const top = (r.top + r.bottom - panel.offsetHeight) / 2;
      const x = Math.max(12, Math.min(left, width - panel.offsetWidth - 12));
      panel.style.left = x + "px";
      const y = Math.max(12, Math.min(top, height - panel.offsetHeight - 12));
      panel.style.top = y + "px";

    }
    position();

    // Animate the background from the exact card bounds. Never stretch the artwork.
    const shell = panel.querySelector(".ff-shell");
    const art = panel.querySelector(".ff-art img");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animations = [];
    if (!reduce && shell.animate) {
      const duration = 560;
      const timing = { duration, easing: "cubic-bezier(.37,0,.24,1)", fill: "both" };
      const start = card.current.getBoundingClientRect();
      const end = shell.getBoundingClientRect();
      const offset = `translate(${start.left - end.left}px, ${start.top - end.top}px)`;
      animations.push(shell.animate([
        { transform: `${offset} scale(${start.width / end.width}, ${start.height / end.height})` },
        { transform: "none" }
      ], timing));

      if (art) {
        const from = card.current.querySelector(".movie-poster").getBoundingClientRect();
        const to = art.getBoundingClientRect();
        const dx = from.left - to.left;
        const dy = from.top - to.top;
        animations.push(art.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` },
          { transform: "none" }
        ], timing));
      }

      for (const element of panel.querySelectorAll(".ff-body, .ff-art strong, .ff-close")) {
        animations.push(element.animate([
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 0, transform: "translateY(8px)", offset: 0.38 },
          { opacity: 1, transform: "none", offset: 0.91 },
          { opacity: 1, transform: "none" }
        ], { duration, fill: "both" }));
      }
    }
    motion.current = animations;
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    window.addEventListener("resize", position);
    return () => {
      for (const animation of animations) animation.cancel();
      motion.current = [];
      observer.disconnect();
      window.removeEventListener("resize", position);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!preview.current?.contains(event.target) && !card.current?.contains(event.target)) {
        dismiss();
      }
    }
    function escape(event) {
      if (event.key === "Escape") dismiss(true);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    document.addEventListener("scroll", outside, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("scroll", outside, true);
    };
  }, [open]);

  return (
    <>
      <article ref={card} className="movie-card"
        style={{ transform: "none", boxShadow: "none", opacity: open ? 0 : 1 }}
        onPointerMove={hover} onPointerEnter={open ? stay : undefined} onPointerLeave={leave}>
        <div className="movie-poster">
          {hasPoster ? (
            <img src={poster} style={{ transform: "none", objectFit: "contain" }} alt="" loading="lazy" onError={() => setFailedImage(poster)} />
          ) : <h3>{movie.title}</h3>}
        </div>
        <div className="movie-info">
          <h3>{movie.title}</h3>
          <p>{movie.release_year} • {movie.genre}</p>
        </div>
        <button
          ref={trigger}
          type="button"
          aria-label={`Preview ${movie.title}`}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%",
            background: "transparent", border: 0, cursor: "pointer", outlineOffset: -4 }}
          onClick={() => {
            stay();
            setOpen(true);
            requestAnimationFrame(() => preview.current?.querySelector("button:enabled")?.focus());
          }}
        />
      </article>

      {open && createPortal(
        <section className="ff-preview" id={panelId} ref={preview}
          aria-label={movie.title} onPointerEnter={stay} onPointerLeave={leave}
          >
          <style>{previewStyles}</style>
          <div className="ff-surface">
          <div className="ff-shell" aria-hidden="true" />
          <div className="ff-scroll">
          <div className="ff-art">
            {(movie.backdrop_url || hasPoster) && (
              <img src={hasPoster ? poster : movie.backdrop_url} alt="" />
            )}
            <strong>{movie.title}</strong>
          </div>
          <div className="ff-body">
            <div className="ff-actions">
              <button type="button" className="ff-play" disabled={!hasVideo}
                aria-label={hasVideo ? "Play " + movie.title : "Video unavailable"}
                onClick={() => { dismiss(true); onPlay(movie); }}>
                {hasVideo ? <Play size={22} fill="currentColor" /> : <VideoOff size={21} />}
              </button>
              <button type="button" aria-label="My List" title="My List"
                aria-pressed={inList} onClick={() => setInList(!inList)}>
                {inList ? <Check /> : <Plus />}
              </button>
              <button type="button" aria-label="Like" title="Like"
                aria-pressed={liked} onClick={() => setLiked(!liked)}>
                <ThumbsUp size={21} />
              </button>
              <button type="button" className="ff-more" aria-label="More information"
                aria-expanded={details} onClick={() => setDetails(!details)}>
                <ChevronDown />
              </button>
            </div>
            <div className="ff-meta">
              <span className={hasVideo ? "ff-state" : "ff-state off"}>
                {hasVideo ? "Ready to play" : "Video unavailable"}
              </span>
              <span className="ff-year">{movie.release_year}</span>
              <span>{durationLabel(movie.duration)}</span>
            </div>
            <p>{movie.genre.split("/").map(g => g.trim()).join("  •  ")}</p>
            {details && <p className="ff-details">
              {movie.description || `${movie.title} · ${movie.duration} minutes · ${movie.release_year}`}
            </p>}
          </div>
          </div>
          <button type="button" className="ff-close" aria-label="Close preview"
            onClick={() => dismiss(true)}><X size={18} /></button>
          </div>
        </section>,
        document.body
      )}
    </>
  );
}
