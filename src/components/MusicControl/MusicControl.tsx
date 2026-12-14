import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Music2, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
import './MusicControl.css';

interface MusicControlProps {
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

export default function MusicControl({ audioRef }: MusicControlProps) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [volume, setVolume] = useState(0.4);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay  = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, [audioRef]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !muted;
    setMuted(m => !m);
  };

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  };

  return (
    <motion.div
      className="music-control"
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1, type: 'spring' }}
    >
      {/* Main toggle button */}
      <button
        className={`music-btn ${playing ? 'active' : ''}`}
        onClick={togglePlay}
        aria-label={playing ? 'Pause music' : 'Play music'}
      >
        <motion.div
          animate={playing ? { rotate: 360 } : { rotate: 0 }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        >
          {playing ? <Music size={18} /> : <Music2 size={18} />}
        </motion.div>
      </button>

      {/* Expand/collapse */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            className="music-panel glass-card"
            initial={{ opacity: 0, scale: 0.8, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 20 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div className="music-panel-row">
              <button className="ctrl-btn" onClick={togglePlay}>
                {playing ? '⏸' : '▶'}
              </button>
              <button className="ctrl-btn" onClick={toggleMute}>
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={handleVolume}
              className="volume-slider"
              aria-label="Volume"
            />
            <span className="music-label">Background Music</span>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        className="music-expand-btn"
        onClick={() => setExpanded(e => !e)}
        aria-label="Toggle music controls"
      >
        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>
    </motion.div>
  );
}
