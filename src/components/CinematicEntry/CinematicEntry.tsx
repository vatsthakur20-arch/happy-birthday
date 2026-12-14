import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX, RotateCcw, Mic } from 'lucide-react';
import { MEDIA, MESSAGES } from '../../config/media';
import './CinematicEntry.css';

// ─── Animated subtitle display ────────────────────────────────────────────────
function SubtitleDisplay({ text, visible }: { text: string; visible: boolean }) {
  const words = text.split(' ');
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="subtitle-box"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          {words.map((word, i) => (
            <motion.span
              key={i}
              className="subtitle-word"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.12 }}
            >
              {word}{' '}
            </motion.span>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Floating hearts overlay ──────────────────────────────────────────────────
function FloatingHeartsOverlay() {
  const [hearts, setHearts] = useState<{ id: number; x: number; delay: number }[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setHearts(prev => [
        ...prev.slice(-12),
        { id: Date.now(), x: 10 + Math.random() * 80, delay: 0 },
      ]);
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="hearts-overlay" aria-hidden="true">
      {hearts.map(h => (
        <motion.span
          key={h.id}
          className="floating-heart"
          style={{ left: `${h.x}%` }}
          initial={{ opacity: 1, y: 0, scale: 0.5 }}
          animate={{ opacity: 0, y: -150, scale: 1.2 }}
          transition={{ duration: 2.5, ease: 'easeOut' }}
        >
          {['❤️','💕','🌹'][Math.floor(Math.random() * 3)]}
        </motion.span>
      ))}
    </div>
  );
}

// ─── Main CinematicEntry ───────────────────────────────────────────────────────
interface CinematicEntryProps {
  onComplete: () => void;
  bgMusicRef: React.RefObject<HTMLAudioElement | null>;
}

export default function CinematicEntry({ onComplete, bgMusicRef }: CinematicEntryProps) {
  const videoRef  = useRef<HTMLVideoElement>(null);
  const voiceRef  = useRef<HTMLAudioElement>(null);
  const [videoSrc, setVideoSrc] = useState(MEDIA.carryingVideo);
  const [videoError, setVideoError] = useState(false);
  const [voiceError, setVoiceError] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [showSubtitle, setShowSubtitle] = useState(false);

  // Try fallback video
  const handleVideoError = useCallback(() => {
    if (videoSrc === MEDIA.carryingVideo) {
      setVideoSrc(MEDIA.carryingVideoFallback);
    } else {
      setVideoError(true);
    }
  }, [videoSrc]);

  // Auto-play video when component mounts
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [videoSrc]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); }
    else          { v.pause(); setPlaying(false); }
  }, []);

  const toggleMute = useCallback(() => {
    if (videoRef.current) videoRef.current.muted = !muted;
    setMuted(m => !m);
  }, [muted]);

  const replayVideo = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.play();
    setPlaying(true);
  }, []);

  const playVoice = useCallback(() => {
    const voice = voiceRef.current;
    if (!voice) return;
    // Duck background music
    if (bgMusicRef.current) bgMusicRef.current.volume = 0.1;
    voice.currentTime = 0;
    voice.play().catch(() => setVoiceError(true));
    setVoicePlaying(true);
    setShowSubtitle(true);
  }, [bgMusicRef]);

  // Restore bg music when voice ends
  useEffect(() => {
    const voice = voiceRef.current;
    if (!voice) return;
    const onEnd = () => {
      setVoicePlaying(false);
      setShowSubtitle(false);
      if (bgMusicRef.current) bgMusicRef.current.volume = 0.4;
    };
    voice.addEventListener('ended', onEnd);
    return () => voice.removeEventListener('ended', onEnd);
  }, [bgMusicRef]);

  return (
    <motion.div
      className="cinematic-entry section-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <FloatingHeartsOverlay />

      {/* Caption */}
      <motion.div
        className="cinematic-caption"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <span className="cinematic-caption-text">{MESSAGES.carryingCaption}</span>
      </motion.div>

      {/* Video or fallback */}
      {!videoError ? (
        <div className="video-wrapper">
          <video
            ref={videoRef}
            src={videoSrc}
            className="cinematic-video"
            playsInline
            loop
            muted={muted}
            onError={handleVideoError}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          {/* Video controls */}
          <div className="video-controls glass-card">
            <button className="ctrl-btn" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <button className="ctrl-btn" onClick={replayVideo} aria-label="Replay">
              <RotateCcw size={20} />
            </button>
            <button className="ctrl-btn" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
              {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          </div>
        </div>
      ) : (
        /* Photo fallback if no video */
        <div className="video-fallback glass-card">
          <div className="video-fallback-emoji">🌹</div>
          <p>Add your video to:</p>
          <code>/public/videos/romantic-birthday-garden.mp4</code>
          <div className="video-fallback-hearts">
            {['❤️','💕','💖'].map((h, i) => (
              <motion.span key={i}
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4 }}
              >{h}</motion.span>
            ))}
          </div>
        </div>
      )}

      {/* Voice message section */}
      <div className="voice-section glass-card">
        <div className="voice-header">
          <Mic size={18} className="voice-icon" />
          <span>My Voice for You ❤️</span>
        </div>
        <audio
          ref={voiceRef}
          src={MEDIA.voiceMessage}
          onError={() => setVoiceError(true)}
        />
        {voiceError ? (
          <p className="voice-error">Add your voice recording to: /public/audio/myvoice.mp3</p>
        ) : (
          <button
            className="btn-primary voice-btn"
            onClick={playVoice}
            disabled={voicePlaying}
          >
            {voicePlaying ? (
              <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1, repeat: Infinity }}>
                Playing... ❤️
              </motion.span>
            ) : '▶ Play My Voice ❤️'}
          </button>
        )}
        <SubtitleDisplay text={MESSAGES.voiceSubtitles} visible={showSubtitle} />
      </div>

      {/* Continue button */}
      <motion.button
        className="btn-primary cinematic-next"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        onClick={onComplete}
      >
        Our Love Story ❤️
      </motion.button>
    </motion.div>
  );
}
