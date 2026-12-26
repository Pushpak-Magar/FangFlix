import { useState, useRef, useEffect, useLayoutEffect } from "react";
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  PictureInPicture2,
  Settings,
  Subtitles,
  ChevronsLeft,
  ChevronsRight,
  ArrowDownRight,
  ArrowUpLeft,
  X,
  LoaderCircle,
} from "lucide-react";
import { getStreamUrl } from "../services/movieService.js";
import "../styles/VideoPlayer.css";

const logo =
  "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20264%2046%22%20width%3D%22264%22%20height%3D%2246%22%20role%3D%22img%22%20aria-labelledby%3D%22name%22%3E%0A%20%20%3Ctitle%20id%3D%22name%22%3EFangFlix%3C%2Ftitle%3E%0A%20%20%3Cg%20id%3D%22crimson-bat%22%20fill%3D%22%23dc0024%22%3E%0A%20%20%20%20%3Cpath%20d%3D%22M0%2023%20C4%206%2017%20-1%2026.5%202%20C24.4%206.6%2036.4%2013.3%2036%209%20L35.5%204.5%20L38%207%20Q40%206.4%2042%207%20L44.5%204.5%20L44%209%20C43.6%2013.3%2055.6%206.6%2053.5%202%20C63%20-1%2076%206%2080%2023%20C75%2014%2064%2010%2061%2020%20C58%2016%2052.5%2016%2051%2021%20Q53%2029%2047%2039%20C51%2022%2045%2015%2040%2022%20C35%2015%2029%2022%2033%2039%20Q27%2029%2029%2021%20C27.5%2016%2022%2016%2019%2020%20C16%2010%205%2014%200%2023Z%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M40%2033%20C39.6%2036.4%2037.5%2038.2%2037.5%2040.5%20A2.5%202.5%200%200%200%2042.5%2040.5%20C42.5%2038.2%2040.4%2036.4%2040%2033Z%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%20%20%3Cg%20id%3D%22wordmark%22%20fill%3D%22%23faf8f5%22%20transform%3D%22translate(97%206)%22%3E%0A%20%20%20%20%3Cpath%20d%3D%22M0%200H13V3.3H3.7V7.6H12V11H3.7V18H0Z%22%2F%3E%0A%20%20%20%20%3Cpath%20fill-rule%3D%22evenodd%22%20d%3D%22M17%2018L24.6%200H28.4L36%2018H32L30.4%2014H22.4L20.9%2018ZM23.7%2010.8H29.1L26.4%204Z%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M42%2018V0H45.5L54%2011.7V0H57.6V18H54.2L45.6%206.3V18Z%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M81%202.5L78.7%205.1C74.9%201.6%2068.8%203.3%2068.8%209C68.8%2014.1%2073.6%2016.6%2078.1%2013.8V10.9H73.8V7.8H81.6V15.5C75.5%2021%2065%2018.5%2065%209C65%200.6%2074.8%20-3.4%2081%202.5Z%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M89%200H102V3.3H92.7V7.6H101V11H92.7V18H89Z%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M109%200H112.7V14.6H121.6V18H109Z%20M129%200H132.7V18H129Z%20M140%200H144.5L148.8%206.2L153.1%200H157.5L151%208.8L157.8%2018H153.2L148.7%2011.5L144.2%2018H139.8L146.5%208.8Z%22%20transform%3D%22translate(1%200)%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%3C%2Fsvg%3E";
const speeds = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const clamp = (value, max) => Math.max(0, Math.min(value, max));
function clock(time) {
  const seconds = Math.floor(time || 0);
  const pad = (n) => String(n).padStart(2, "0");
  const hours = Math.floor(seconds / 3600);
  return (
    (hours ? hours + ":" : "") +
    pad(Math.floor(seconds / 60) % 60) +
    ":" +
    pad(seconds % 60)
  );
}
function Button({ label, children, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} {...props}>
      {children}
    </button>
  );
}

export default function VideoPlayer({
  movie,
  onClose,
  mini = false,
  onMiniChange,
}) {
  const root = useRef(null),
    video = useRef(null),
    timers = useRef({}),
    taps = useRef(null);
  const jump = useRef({ time: 0, total: 0 }),
    lastVolume = useRef(1),
    trackUrls = useRef([]);
  const [playing, setPlaying] = useState(false),
    [waiting, setWaiting] = useState(false);
  const [current, setCurrent] = useState(0),
    [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1),
    [muted, setMuted] = useState(false);
  const [full, setFull] = useState(false),
    [pip, setPip] = useState(false);
  const [hidden, setHidden] = useState(false),
    [menu, setMenu] = useState("");
  const [feedback, setFeedback] = useState(null),
    [error, setError] = useState("");
  const [speed, setSpeed] = useState(1),
    [fit, setFit] = useState("contain");
  const [size, setSize] = useState("100%"),
    [color, setColor] = useState("white"),
    [shade, setShade] = useState("70%");
  const [hover, setHover] = useState(null),
    [ranges, setRanges] = useState([]);
  const [audio, setAudio] = useState([]),
    [captions, setCaptions] = useState([]);
  const [resolution, setResolution] = useState("");
  const quiet = hidden && playing && !waiting && !menu && !error;
  const progress = duration ? (100 * current) / duration : 0;
  const Sound =
    muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const canPip = Boolean(
    document.pictureInPictureEnabled &&
    HTMLVideoElement.prototype.requestPictureInPicture,
  );

  function later(name, fn, ms) {
    clearTimeout(timers.current[name]);
    timers.current[name] = setTimeout(fn, ms);
  }
  function wake() {
    setHidden(false);
    later("hide", () => setHidden(true), 3000);
  }
  function flash(icon, label = "", side = "center") {
    setFeedback({ icon, label, side, key: performance.now() });
    later("feedback", () => setFeedback(null), 790);
  }
  useLayoutEffect(() => {
    const v = video.current,
      jobs = timers.current,
      urls = trackUrls.current;
    const sync = () => {
      setFull(document.fullscreenElement === root.current);
      wake();
    };
    const syncPip = () => setPip(document.pictureInPictureElement === v);
    const tracks = () => {
      setAudio(Array.from(v.audioTracks || []));
      setCaptions(
        Array.from(v.textTracks).filter((t) =>
          ["captions", "subtitles"].includes(t.kind),
        ),
      );
    };
    root.current.focus({ preventScroll: true });
    document.addEventListener("fullscreenchange", sync);
    v.addEventListener("enterpictureinpicture", syncPip);
    v.addEventListener("leavepictureinpicture", syncPip);
    const lists = [v.textTracks, v.audioTracks].filter(Boolean);
    const events = ["addtrack", "removetrack", "change"];
    lists.forEach((list) =>
      events.forEach((e) => list.addEventListener(e, tracks)),
    );
    v.addEventListener("loadedmetadata", tracks);
    return () => {
      Object.values(jobs).forEach(clearTimeout);
      urls.forEach((url) => URL.revokeObjectURL(url));
      document.removeEventListener("fullscreenchange", sync);
      v.removeEventListener("enterpictureinpicture", syncPip);
      v.removeEventListener("leavepictureinpicture", syncPip);
      v.removeEventListener("loadedmetadata", tracks);
      lists.forEach((list) =>
        events.forEach((e) => list.removeEventListener(e, tracks)),
      );
    };
  }, []);
  useEffect(() => {
    if (!menu) return;
    const dialog = root.current.closest("dialog");
    function cancel(e) {
      e.preventDefault();
      setMenu("");
      root.current?.focus({ preventScroll: true });
      wake();
    }
    dialog?.addEventListener("cancel", cancel);
    return () => dialog?.removeEventListener("cancel", cancel);
  }, [menu]);

  async function toggle() {
    const v = video.current;
    wake();
    if (!v.paused) {
      v.pause();
      flash(<Pause fill="currentColor" />);
      return;
    }
    try {
      await v.play();
      flash(<Play fill="currentColor" />);
    } catch (e) {
      if (e.name !== "AbortError") flash(null, "Playback unavailable");
    }
  }
  function seek(delta) {
    const v = video.current;
    if (!Number.isFinite(v.duration)) return;
    const now = performance.now(),
      prev = jump.current;
    const next = clamp(v.currentTime + delta, v.duration);
    const moved = Math.round(next - v.currentTime);
    const total =
      (now - prev.time < 750 && prev.total * delta > 0 ? prev.total : 0) +
      moved;
    jump.current = { time: now, total };
    v.currentTime = next;
    setCurrent(next);
    wake();
    flash(
      delta > 0 ? <ChevronsRight /> : <ChevronsLeft />,
      (total > 0 ? "+" : "") + total + "s",
      delta > 0 ? "right" : "left",
    );
  }
  function tap(e) {
    if (menu) {
      setMenu("");
      root.current.focus();
      wake();
      return;
    }
    root.current.focus({ preventScroll: true });
    const r = e.currentTarget.getBoundingClientRect(),
      side = e.clientX - r.left < r.width / 2 ? -1 : 1;
    clearTimeout(timers.current.tap);
    if (taps.current === side) {
      taps.current = null;
      seek(side * 10);
      return;
    }
    taps.current = side;
    later(
      "tap",
      () => {
        taps.current = null;
        toggle();
      },
      260,
    );
  }
  function changeVolume(value) {
    const v = video.current;
    const n = Math.round(clamp(value, 1) * 100) / 100;
    v.volume = n;
    v.muted = n === 0;
    if (n > 0) lastVolume.current = n;
    wake();
    flash(
      n === 0 ? <VolumeX /> : n < 0.5 ? <Volume1 /> : <Volume2 />,
      Math.round(n * 100) + "%",
    );
  }
  function mute() {
    const v = video.current;
    if (v.muted || v.volume === 0) changeVolume(v.volume || lastVolume.current);
    else {
      v.muted = true;
      flash(<VolumeX />, "Muted");
      wake();
    }
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (root.current.requestFullscreen)
        await root.current.requestFullscreen();
      else video.current.webkitEnterFullscreen();
    } catch {
      flash(null, "Fullscreen unavailable");
    }
  }
  async function picture() {
    try {
      if (document.pictureInPictureElement)
        await document.exitPictureInPicture();
      else await video.current.requestPictureInPicture();
    } catch {
      flash(null, "Picture-in-picture unavailable");
    }
  }
  function keyboard(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    wake();
    const key = e.key.toLowerCase();
    if (key === "escape" && menu) {
      // Let the native dialog cancel handler close just the menu.
      if (!root.current.closest("dialog:modal")) {
        e.preventDefault();
        setMenu("");
      }
      root.current.focus();
      return;
    }
    if (e.target.matches("select,input[type=file]")) return;
    if (
      e.target.matches("input[type=range]") &&
      key.startsWith("arrow") &&
      e.target.matches(":focus-visible") &&
      e.target.dataset.keyboard === "yes"
    )
      return;
    if (key === " " && e.target.closest("button")?.dataset.keyboard === "yes")
      return;
    const actions = {
      " ": toggle,
      k: toggle,
      arrowright: () => seek(10),
      l: () => seek(10),
      arrowleft: () => seek(-10),
      j: () => seek(-10),
      arrowup: () => changeVolume((muted ? 0 : volume) + 0.05),
      arrowdown: () => changeVolume((muted ? 0 : volume) - 0.05),
      m: mute,
      f: fullscreen,
      i: () => canPip && picture(),
    };
    if (!Object.hasOwn(actions, key)) return;
    clearTimeout(timers.current.tap);
    taps.current = null;
    e.preventDefault();
    if (!e.repeat || key.startsWith("arrow") || key === "j" || key === "l")
      actions[key]();
  }
  function updateBuffer() {
    const v = video.current;
    if (!Number.isFinite(v.duration) || !v.duration) return;
    const parts = [];
    for (let i = 0; i < v.buffered.length; i++) {
      const a = v.buffered.start(i),
        b = v.buffered.end(i);
      parts.push({
        left: (a / v.duration) * 100 + "%",
        width: ((b - a) / v.duration) * 100 + "%",
      });
    }
    setRanges(parts);
  }
  function selectCaption(index) {
    captions.forEach((t, i) => {
      t.mode = i === index ? "showing" : "disabled";
    });
    setCaptions([...captions]);
  }
  async function loadCaption(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      flash(null, "Subtitle file too large");
      return;
    }
    try {
      let text = (await file.text()).trim().replace(/\r\n?/g, "\n");
      if (/\.srt$/i.test(file.name))
        text =
          "WEBVTT\n\n" + text.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
      if (!text.startsWith("WEBVTT") || !text.includes("-->")) throw Error();
      const v = video.current;
      if (!v) return;
      const el = document.createElement("track");
      el.kind = "subtitles";
      el.label = file.name;
      el.src = URL.createObjectURL(new Blob([text], { type: "text/vtt" }));
      trackUrls.current.push(el.src);
      el.onerror = () => {
        el.remove();
        flash(null, "Cannot load subtitles");
      };
      el.onload = () => {
        if (!el.track.cues?.length) {
          el.remove();
          flash(null, "No valid cues");
          return;
        }
        for (const t of v.textTracks)
          if (["captions", "subtitles"].includes(t.kind))
            t.mode = t === el.track ? "showing" : "disabled";
      };
      v.append(el);
      el.track.mode = "hidden";
    } catch {
      flash(null, "Choose a valid VTT or SRT");
    }
  }
  function panel(name) {
    clearTimeout(timers.current.tap);
    taps.current = null;
    root.current.focus({ preventScroll: true });
    setMenu(menu === name ? "" : name);
    wake();
  }
  const ratePicker = (
    <label>
      Speed
      <select
        value={speed}
        onChange={(e) => {
          const n = Number(e.target.value);
          video.current.playbackRate = n;
          setSpeed(n);
        }}
      >
        {speeds.map((s) => (
          <option key={s} value={s}>
            {s === 1 ? "Normal" : s + "×"}
          </option>
        ))}
      </select>
    </label>
  );
  const keyboardMode = useRef(false);
  return (
    <div
      ref={root}
      tabIndex={-1}
      role="region"
      aria-label={movie.title + " player"}
      className={["ffp", quiet ? "ffp-quiet" : "", mini ? "ffp-mini" : ""].join(
        " ",
      )}
      onPointerMove={wake}
      onPointerDown={(e) => {
        if (e.target !== video.current) {
          clearTimeout(timers.current.tap);
          taps.current = null;
        }
        keyboardMode.current = false;
        e.target.closest("button,input")?.removeAttribute("data-keyboard");
        wake();
      }}
      onFocus={(e) => {
        if (keyboardMode.current) e.target.dataset.keyboard = "yes";
        wake();
      }}
      onKeyDown={(e) => {
        if (e.key === "Tab") keyboardMode.current = true;
        keyboard(e);
      }}
      style={{ "--cc-size": size, "--cc-color": color, "--cc-shade": shade }}
    >
      <video
        ref={video}
        src={getStreamUrl(movie.id)}
        playsInline
        autoPlay
        style={{ objectFit: fit }}
        onClick={tap}
        onDoubleClick={(e) => e.preventDefault()}
        onPlaying={() => {
          setWaiting(false);
          setPlaying(true);
          wake();
        }}
        onWaiting={() => setWaiting(true)}
        onPause={() => {
          setPlaying(false);
          setWaiting(false);
          wake();
        }}
        onSeeked={() => setWaiting(false)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onProgress={updateBuffer}
        onVolumeChange={(e) => {
          setVolume(e.currentTarget.volume);
          setMuted(e.currentTarget.muted);
        }}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          setDuration(Number.isFinite(v.duration) ? v.duration : 0);
          setResolution(v.videoWidth + " × " + v.videoHeight);
          updateBuffer();
        }}
        onError={() => {
          setWaiting(false);
          setError("Cannot play this video. Check the stream and MP4 codec.");
        }}
      />
      {waiting && !error && (
        <LoaderCircle className="ffp-spinner" aria-label="Buffering" />
      )}
      {error && (
        <p className="ffp-error" role="alert">
          {error}
        </p>
      )}
      {feedback && (
        <div
          role="status"
          key={feedback.key}
          className={"ffp-pulse " + feedback.side}
        >
          {feedback.icon}
          {feedback.label}
        </div>
      )}
      <div className="ffp-top">
        <Button
          label={mini ? "Close player" : "Back to FangFlix"}
          onClick={onClose}
        >
          {mini ? <X /> : <ArrowLeft />}
        </Button>
        <strong>{movie.title}</strong>
        <img src={logo} alt="FangFlix" />
        {onMiniChange && !full && (
          <Button
            label={mini ? "Restore player" : "Minimize player"}
            onClick={() => {
              setMenu("");
              onMiniChange(!mini);
            }}
          >
            {mini ? <ArrowUpLeft /> : <ArrowDownRight />}
          </Button>
        )}
      </div>
      <div className="ffp-bottom">
        {menu && (
          <section key={menu} className="ffp-menu" aria-label={menu}>
            <div>
              <strong>{menu}</strong>
              <Button
                label="Close menu"
                onClick={() => {
                  setMenu("");
                  root.current.focus();
                }}
              >
                <X />
              </Button>
            </div>
            {menu === "Speed" ? (
              ratePicker
            ) : menu === "Settings" ? (
              <>
                {ratePicker}
                <label>
                  Screen fit
                  <select value={fit} onChange={(e) => setFit(e.target.value)}>
                    <option value="contain">Fit</option>
                    <option value="cover">Fill</option>
                    <option value="scale-down">Original size</option>
                  </select>
                </label>
                <label>
                  Volume
                  <input
                    aria-label="Settings volume"
                    type="range"
                    min="0"
                    max="1"
                    step=".01"
                    value={muted ? 0 : volume}
                    onChange={(e) => changeVolume(Number(e.target.value))}
                  />
                </label>
                <p>Quality · Original {resolution}</p>
                <button
                  type="button"
                  onClick={() => panel("Audio & subtitles")}
                >
                  Audio &amp; subtitles →
                </button>
                {canPip && (
                  <button type="button" onClick={picture}>
                    {pip ? "Exit" : "Enter"} picture-in-picture
                  </button>
                )}
              </>
            ) : (
              <>
                {audio.length > 1 ? (
                  <label>
                    Audio
                    <select
                      value={audio.findIndex((t) => t.enabled)}
                      onChange={(e) => {
                        audio.forEach((t, i) => {
                          t.enabled = i === Number(e.target.value);
                        });
                        setAudio([...audio]);
                      }}
                    >
                      {audio.map((t, i) => (
                        <option key={i} value={i}>
                          {t.label || t.language || "Track " + (i + 1)}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <p>
                    Audio ·{" "}
                    {audio[0]?.label || audio[0]?.language || "Original"} (no
                    alternate tracks detected)
                  </p>
                )}
                <label>
                  Subtitles
                  <select
                    value={captions.findIndex((t) => t.mode === "showing")}
                    onChange={(e) => selectCaption(Number(e.target.value))}
                  >
                    <option value="-1">Off</option>
                    {captions.map((t, i) => (
                      <option key={i} value={i}>
                        {t.label || t.language || "Track " + (i + 1)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="ffp-file">
                  Add .vtt or .srt file
                  <input
                    type="file"
                    accept=".vtt,.srt"
                    onChange={loadCaption}
                  />
                </label>
                <label>
                  Text size
                  <select
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                  >
                    {["80%", "100%", "125%", "150%"].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Colour
                  <select
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                  >
                    {["white", "yellow", "cyan"].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Background
                  <select
                    value={shade}
                    onChange={(e) => setShade(e.target.value)}
                  >
                    {["0%", "40%", "70%", "100%"].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
          </section>
        )}
        <div
          className="ffp-seek"
          onPointerLeave={() => setHover(null)}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setHover(clamp((e.clientX - r.left) / r.width, 1));
          }}
        >
          {hover !== null && (
            <span
              className="ffp-tip"
              style={{ left: "clamp(46px, " + hover * 100 + "%, 100% - 46px)" }}
            >
              {clock(duration * hover)}
            </span>
          )}
          <div className="ffp-track">
            {ranges.map((r, i) => (
              <i key={i} style={r} />
            ))}
            <b style={{ width: progress + "%" }} />
          </div>
          <input
            type="range"
            aria-label="Seek video"
            min="0"
            max={duration}
            step=".1"
            value={current}
            onChange={(e) => {
              video.current.currentTime = Number(e.target.value);
              setCurrent(Number(e.target.value));
            }}
          />
        </div>
        <div className="ffp-row">
          <Button label={playing ? "Pause" : "Play"} onClick={toggle}>
            {playing ? (
              <Pause fill="currentColor" />
            ) : (
              <Play fill="currentColor" />
            )}
          </Button>
          <Button label="Rewind 10 seconds" onClick={() => seek(-10)}>
            <RotateCcw />
            <small>10</small>
          </Button>
          <Button label="Forward 10 seconds" onClick={() => seek(10)}>
            <RotateCw />
            <small>10</small>
          </Button>
          <Button label={muted || !volume ? "Unmute" : "Mute"} onClick={mute}>
            <Sound />
          </Button>
          <input
            className="ffp-volume"
            type="range"
            min="0"
            max="1"
            step=".01"
            value={muted ? 0 : volume}
            aria-label="Volume"
            onChange={(e) => changeVolume(Number(e.target.value))}
          />
          <span className="ffp-time">
            {clock(current)} / {clock(duration)}
          </span>
          <span className="ffp-gap" />
          <Button
            className="ffp-rate"
            label="Playback speed"
            onClick={() => panel("Speed")}
          >
            {speed}×
          </Button>
          <Button
            label="Audio & subtitles"
            onClick={() => panel("Audio & subtitles")}
          >
            <Subtitles />
          </Button>
          <Button label="Settings" onClick={() => panel("Settings")}>
            <Settings />
          </Button>
          {canPip && (
            <Button
              className="ffp-pip"
              label={pip ? "Exit picture-in-picture" : "Picture-in-picture"}
              onClick={picture}
            >
              <PictureInPicture2 />
            </Button>
          )}
          {!mini && (
            <Button
              label={full ? "Exit fullscreen" : "Fullscreen"}
              onClick={fullscreen}
            >
              {full ? <Minimize /> : <Maximize />}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
