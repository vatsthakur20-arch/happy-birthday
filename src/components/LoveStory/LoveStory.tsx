import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MEDIA, MESSAGES } from '../../config/media';
import './LoveStory.css';

// ─── Individual photo card ─────────────────────────────────────────────────────
interface PhotoCardProps {
  src: string;
  caption: string;
  active: boolean;
  direction: number;
}

function PhotoCard({ src, caption, active, direction }: PhotoCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <AnimatePresence mode="wait">
      {active && (
        <motion.div
          className="photo-card glass-card"
          key={src}
          custom={direction}
          initial={{ opacity: 0, x: direction > 0 ? 200 : -200, rotateY: direction > 0 ? 15 : -15 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          exit={{ opacity: 0, x: direction > 0 ? -200 : 200, rotateY: direction > 0 ? -15 : 15 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <div className="photo-frame">
            {!error ? (
              <>
                <img
                  src={src}
                  alt={caption}
                  className={`photo-img ${loaded ? 'loaded' : ''}`}
                  onLoad={() => setLoaded(true)}
                  onError={() => setError(true)}
                  loading="lazy"
                />
                {!loaded && <div className="photo-skeleton" />}
              </>
            ) : (
              <div className="photo-fallback">
                <span>🌹</span>
                <small>Add photo to public/images/</small>
              </div>
            )}
            {/* Frame corners */}
            <div className="frame-corner tl" />
            <div className="frame-corner tr" />
            <div className="frame-corner bl" />
            <div className="frame-corner br" />
          </div>
          <div className="photo-caption">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {caption}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Floating hearts background ───────────────────────────────────────────────
function HeartsBackground() {
  const hearts = React.useMemo(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 4,
      dur: 3 + Math.random() * 3,
      size: 1 + Math.random() * 1.5,
    })), []);

  return (
    <div className="gallery-hearts-bg" aria-hidden="true">
      {hearts.map(h => (
        <motion.span
          key={h.id}
          className="gallery-heart"
          style={{ left: `${h.left}%`, top: `${h.top}%`, fontSize: `${h.size}rem` }}
          animate={{ opacity: [0, 0.5, 0], y: [0, -30, -60], scale: [1, 1.2, 0.5] }}
          transition={{ duration: h.dur, repeat: Infinity, delay: h.delay, ease: 'easeOut' }}
        >
          ❤️
        </motion.span>
      ))}
    </div>
  );
}

// ─── Dot indicators ───────────────────────────────────────────────────────────
function Dots({ total, current, onDot }: { total: number; current: number; onDot: (i: number) => void }) {
  return (
    <div className="gallery-dots">
      {Array.from({ length: total }).map((_, i) => (
        <button
          key={i}
          className={`gallery-dot ${i === current ? 'active' : ''}`}
          onClick={() => onDot(i)}
          aria-label={`Go to photo ${i + 1}`}
        />
      ))}
    </div>
  );
}

// ─── Main LoveStory ───────────────────────────────────────────────────────────
interface LoveStoryProps {
  onComplete: () => void;
}

export default function LoveStory({ onComplete }: LoveStoryProps) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const photos = MEDIA.photos;
  const touchStartX = useRef(0);

  const goTo = useCallback((idx: number, dir: number) => {
    setDirection(dir);
    setCurrent(idx);
  }, []);

  const prev = useCallback(() => {
    goTo((current - 1 + photos.length) % photos.length, -1);
  }, [current, photos.length, goTo]);

  const next = useCallback(() => {
    goTo((current + 1) % photos.length, 1);
  }, [current, photos.length, goTo]);

  // Touch swipe support
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) next(); else prev();
    }
  };

  return (
    <motion.div
      className="love-story section-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      <HeartsBackground />

      <div className="gallery-content">
        <motion.h2
          className="gallery-title text-shimmer"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {MESSAGES.galleryTitle}
        </motion.h2>

        {/* Carousel */}
        <div
          className="gallery-carousel"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {photos.map((p, i) => (
            <PhotoCard
              key={p.src}
              src={p.src}
              caption={p.caption}
              active={i === current}
              direction={direction}
            />
          ))}

          {/* Nav arrows */}
          <button className="gallery-arrow left" onClick={prev} aria-label="Previous">
            <ChevronLeft size={24} />
          </button>
          <button className="gallery-arrow right" onClick={next} aria-label="Next">
            <ChevronRight size={24} />
          </button>
        </div>

        {/* Counter */}
        <p className="gallery-counter">
          {current + 1} / {photos.length}
        </p>

        <Dots total={photos.length} current={current} onDot={i => goTo(i, i > current ? 1 : -1)} />

        <motion.button
          className="btn-primary gallery-next"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          onClick={onComplete}
        >
          Make a Wish 🎂
        </motion.button>
      </div>
    </motion.div>
  );
}
