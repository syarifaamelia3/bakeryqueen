import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const DEFAULT_VIDEO_SRC = '/assets/aistudio/queenaell-bakery-showcase_9873e386.mp4';
const DEFAULT_POSTER_SRC = '/videos/queenaell-video-poster.jpg';

export function HomeVideoSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      el.pause();
      setIsPlaying(false);
      return;
    }

    el.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, []);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 sm:h-64 lg:inset-y-0 lg:left-auto lg:right-0 lg:h-full lg:w-[68%]">
        <video
          ref={videoRef}
          src={DEFAULT_VIDEO_SRC}
          poster={DEFAULT_POSTER_SRC}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Smooth feather blend between the Home title canvas and the video */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 qb-hero-feather" />

      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Jeda video' : 'Putar video'}
        className="absolute bottom-4 right-4 z-20 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-pastry/70 hover:bg-pastry text-cream backdrop-blur-sm border border-cream/20 transition"
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </button>
    </>
  );
}
