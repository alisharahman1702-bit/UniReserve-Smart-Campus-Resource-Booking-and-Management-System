import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  CalendarCheck,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";

// Files live in:
//   frontend/public/videos/unireserve-ad.mp4
//   frontend/public/images/ad-poster.jpg   (the picture shown before it plays)
const VIDEO_SRC = "/videos/unireserve-ad.mp4";
const POSTER_SRC = "/images/ad-poster.jpg";

// Plays the UniReserve ad. It is muted (browsers only allow silent autoplay),
// starts from the very beginning when it scrolls into view so nobody misses
// the opening, pauses when it leaves the screen, and stops on the end card
// instead of looping.
const VideoShowcase = () => {
  const boxRef = useRef(null);
  const videoRef = useRef(null);

  const [revealed, setRevealed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);

  const play = (video) => {
    const promise = video.play();
    if (promise && promise.catch) promise.catch(() => {});
  };

  useEffect(() => {
    const video = videoRef.current;
    const box = boxRef.current;
    if (!video || !box) return undefined;

    // React does not always write the "muted" attribute before the browser
    // decides about autoplay, so set it explicitly.
    video.muted = true;
    video.defaultMuted = true;

    const reduceMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Very old browsers: just show the video with a Play button.
    if (typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const ratio = entry.intersectionRatio;

        if (ratio > 0.1) setRevealed(true);

        if (ratio >= 0.5) {
          if (reduceMotion) return; // visitor asked for less motion
          if (video.ended) video.currentTime = 0;
          play(video);
        } else if (ratio < 0.25) {
          video.pause();
        }
      },
      { threshold: [0, 0.1, 0.25, 0.5] }
    );

    observer.observe(box);

    return () => observer.disconnect();
  }, []);

  const handleToggle = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.ended) {
      video.currentTime = 0;
      play(video);
    } else if (video.paused) {
      play(video);
    } else {
      video.pause();
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    setProgress((video.currentTime / video.duration) * 100);
  };

  const controlLabel = ended ? "Replay video" : playing ? "Pause video" : "Play video";

  return (
    <section className="relative left-1/2 mt-8 w-screen -translate-x-1/2 overflow-hidden border-y border-cyan-100 bg-gradient-to-b from-sky-50 via-white to-cyan-50 pb-20 pt-10 sm:pb-24 sm:pt-12">
      {/* soft glow behind the video */}
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-cyan-300/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-blue-300/40 blur-3xl" />

      <div className="relative mx-auto max-w-[1344px] px-4 sm:px-6">
        {/* The only heading */}
        <div className="mb-10 text-center">
          <h2 className="text-4xl font-bold leading-tight text-slate-950 sm:text-5xl lg:text-6xl">
            See UniReserve in Action
          </h2>
        </div>

        {/* Video card */}
        <div
          ref={boxRef}
          className={`relative rounded-3xl border border-cyan-100 bg-white p-3 shadow-[0_25px_70px_rgba(14,116,144,0.22)] transition duration-700 sm:p-4 ${
            revealed ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          <div className="relative overflow-hidden rounded-2xl bg-slate-900">
          <div className="aspect-[39/20] w-full">
            {failed ? (
              // The video file could not be loaded: show the picture instead.
              <img
                src={POSTER_SRC}
                alt="UniReserve — reserve campus spaces without the hassle"
                className="h-full w-full object-cover"
              />
            ) : (
              <video
                ref={videoRef}
                className="h-full w-full object-cover"
                src={VIDEO_SRC}
                poster={POSTER_SRC}
                muted
                playsInline
                preload="metadata"
                onPlay={() => {
                  setPlaying(true);
                  setStarted(true);
                  setEnded(false);
                }}
                onPause={() => setPlaying(false)}
                onEnded={() => {
                  setEnded(true);
                  setPlaying(false);
                  setProgress(100);
                }}
                onTimeUpdate={handleTimeUpdate}
                onError={() => setFailed(true)}
              />
            )}
          </div>

          {/* Big Play button: only until the video has started once
              (for example when autoplay is blocked). */}
          {!failed && !started ? (
            <button
              type="button"
              onClick={handleToggle}
              aria-label="Play video"
              className="absolute inset-0 flex items-center justify-center bg-slate-950/25 transition hover:bg-slate-950/10"
            >
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/95 text-blue-700 shadow-2xl transition duration-300 hover:scale-110">
                <Play className="ml-1 h-9 w-9" />
              </span>
            </button>
          ) : null}

          {/* Small control: Pause / Play / Replay */}
          {!failed && started ? (
            <button
              type="button"
              onClick={handleToggle}
              aria-label={controlLabel}
              className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-blue-700 shadow-lg backdrop-blur transition hover:bg-white"
            >
              {ended ? (
                <RotateCcw className="h-5 w-5" />
              ) : playing ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="ml-0.5 h-5 w-5" />
              )}
            </button>
          ) : null}

          {/* Thin progress bar */}
          {!failed ? (
            <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
              <div
                data-progress
                className="h-full bg-cyan-400 transition-[width] duration-300 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          ) : null}
          </div>
        </div>

        {/* Real buttons (the buttons drawn inside the video cannot be clicked) */}
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/resources"
            className="flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-orange-600"
          >
            Browse Resources
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            to="/availability"
            className="flex items-center gap-2 rounded-xl border border-emerald-500 bg-white px-6 py-3 font-semibold text-emerald-700 transition hover:bg-emerald-500 hover:text-white"
          >
            <CalendarCheck className="h-5 w-5" />
            Check Availability
          </Link>
        </div>
      </div>
    </section>
  );
};

export default VideoShowcase;