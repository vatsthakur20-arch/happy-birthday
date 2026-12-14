import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Music2, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
import './MusicControl.css';

interface MusicControlProps {
  audioRef: React.RefObject<HTMLAudioElement | null>;
  musicStarted?: boolean;
}

export default function MusicControl({ audioRef, musicStarted }: MusicControlProps) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [volume, setVolume] = useState(0.4);

  // Sync playing state from outside
  useEffect(() => {
    if (musicStarted) setPlaying(true);
  }, [musicStarted]);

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
    if (audio.paused) {
      audio.play().catch(() => {});
      setPlaying(true);
    } else {
      audio.pause();
      setPlaying(false);
    }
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
    if (audioRef.current) {
      audioRef.current.volume = v;
      if (v === 0) {
        audioRef.current.muted = true;
        setMuted(true);
      } else {
        audioRef.current.muted = false;
        setMuted(false);
      }
    }
  };

  return (
    <motion.div
      className="music-control"
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.5, type: 'spring' }}
    >
      {/* Expanded panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            className="music-panel glass-card"
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div className="music-panel-row">
              <button className="ctrl-btn" onClick={togglePlay} aria-label="Play/Pause">
                {playing ? '⏸' : '▶'}
              </button>
              <button className="ctrl-btn" onClick={toggleMute} aria-label="Mute">
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={muted ? 0 : volume}
              onChange={handleVolume}
              className="volume-slider"
              aria-label="Volume"
            />
            <span className="music-label">
              {playing ? '🎵 Playing...' : '⏸ Paused'}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main music button */}
      <button
        className={`music-btn ${playing ? 'active' : ''}`}
        onClick={togglePlay}
        aria-label={playing ? 'Pause music' : 'Play music'}
      >
        <motion.div
          animate={playing ? { rotate: 360 } : { rotate: 0 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        >
          {playing ? <Music size={18} /> : <Music2 size={18} />}
        </motion.div>
      </button>

      {/* Expand toggle */}
      <button
        className="music-expand-btn"
        onClick={() => setExpanded(e => !e)}
        aria-label="Toggle controls"
      >
        {expanded ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
      </button>
    </motion.div>
  );
}
