import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MESSAGES } from '../../config/media';
import './LoveLetter.css';

// ─── Animated envelope ─────────────────────────────────────────────────────────
function Envelope({ onOpen, opened }: { onOpen: () => void; opened: boolean }) {
  return (
    <motion.div
      className={`envelope ${opened ? 'opened' : ''}`}
      onClick={!opened ? onOpen : undefined}
      whileTap={!opened ? { scale: 0.95 } : {}}
      animate={opened ? { scale: 0.85, opacity: 0 } : { scale: 1, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Envelope body */}
      <div className="envelope-body">
        {/* Back flap (bottom) */}
        <div className="flap-back" />
        {/* Left triangle */}
        <div className="flap-left" />
        {/* Right triangle */}
        <div className="flap-right" />
        {/* Top flap */}
        <motion.div
          className="flap-top"
          animate={opened ? { rotateX: -180 } : { rotateX: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        />
        {/* Heart seal */}
        {!opened && (
          <div className="envelope-seal">
            <span>❤️</span>
          </div>
        )}
      </div>
      {!opened && <p className="envelope-hint">Tap to open ❤️</p>}
    </motion.div>
  );
}

// ─── Letter content with animated lines ───────────────────────────────────────
function LetterContent({ visible }: { visible: boolean }) {
  const lines = MESSAGES.loveLetter.split('\n').filter(l => l.trim() !== '');
  const [visibleLines, setVisibleLines] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (!visible) return;
    let count = 0;
    const show = () => {
      if (count < lines.length) {
        count++;
        setVisibleLines(count);
        timerRef.current = setTimeout(show, 600);
      }
    };
    timerRef.current = setTimeout(show, 300);
    return () => clearTimeout(timerRef.current);
  }, [visible, lines.length]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="letter-paper"
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Paper lines */}
          <div className="paper-lines" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="paper-line" />
            ))}
          </div>

          <div className="letter-text">
            {lines.map((line, i) => (
              <motion.p
                key={i}
                className={`letter-line ${i === 0 ? 'letter-heading' : ''}`}
                initial={{ opacity: 0, x: -20 }}
                animate={i < visibleLines ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
              >
                {line}
              </motion.p>
            ))}
          </div>

          {/* Floating hearts on the letter */}
          {visibleLines === lines.length && (
            <motion.div
              className="letter-hearts"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {['❤️','💕','🌹','💖','✨'].map((h, i) => (
                <motion.span
                  key={i}
                  animate={{ y: [0, -8, 0], scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                >
                  {h}
                </motion.span>
              ))}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Main LoveLetter ──────────────────────────────────────────────────────────
interface LoveLetterProps {
  onComplete: () => void;
}

export default function LoveLetter({ onComplete }: LoveLetterProps) {
  const [opened, setOpened] = useState(false);

  return (
    <motion.div
      className="love-letter section-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      {/* Background petals */}
      <div className="letter-petals" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            className="petal"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 6}s`,
              animationDuration: `${6 + Math.random() * 4}s`,
              width: 10 + Math.random() * 10,
              height: 10 + Math.random() * 10,
            }}
          />
        ))}
      </div>

      <div className="letter-content">
        <motion.h2
          className="letter-title"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          A Letter From My Heart ❤️
        </motion.h2>

        <Envelope onOpen={() => setOpened(true)} opened={opened} />
        <LetterContent visible={opened} />

        <motion.button
          className="btn-primary letter-next"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: opened ? 8 : 1 }}
          onClick={onComplete}
        >
          Our Final Celebration ❤️
        </motion.button>
      </div>
    </motion.div>
  );
}
