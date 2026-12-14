import { useState, useRef, useEffect, Suspense, lazy, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { MEDIA } from './config/media';
import LoadingScreen from './components/LoadingScreen';
import MusicControl from './components/MusicControl/MusicControl';

const IntroScreen    = lazy(() => import('./components/IntroScreen/IntroScreen'));
const BirthdayReveal = lazy(() => import('./components/BirthdayReveal/BirthdayReveal'));
const CinematicEntry = lazy(() => import('./components/CinematicEntry/CinematicEntry'));
const LoveStory      = lazy(() => import('./components/LoveStory/LoveStory'));
const BirthdayCake   = lazy(() => import('./components/BirthdayCake/BirthdayCake'));
const LoveLetter     = lazy(() => import('./components/LoveLetter/LoveLetter'));
const FinalScene     = lazy(() => import('./components/FinalScene/FinalScene'));

type Scene = 'intro' | 'reveal' | 'cinematic' | 'lovestory' | 'cake' | 'letter' | 'final';

// Keep audio instance outside React so it never gets recreated
let bgAudio: HTMLAudioElement | null = null;

function getBgAudio(): HTMLAudioElement {
  if (!bgAudio) {
    bgAudio = new Audio(MEDIA.bgMusic);
    bgAudio.loop = true;
    bgAudio.volume = 0.4;
    bgAudio.preload = 'auto';
  }
  return bgAudio;
}

export default function App() {
  const [scene, setScene] = useState<Scene>('intro');
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const [musicStarted, setMusicStarted] = useState(false);

  // Pre-load audio on mount
  useEffect(() => {
    const audio = getBgAudio();
    bgMusicRef.current = audio;

    return () => {
      // Don't destroy on unmount — keep playing across scenes
    };
  }, []);

  // Called directly inside button tap — satisfies browser autoplay policy
  const startMusic = useCallback(() => {
    const audio = getBgAudio();
    bgMusicRef.current = audio;

    if (audio.paused) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setMusicStarted(true))
          .catch((err) => {
            console.warn('Autoplay blocked:', err);
            // Try again after tiny delay
            setTimeout(() => {
              audio.play()
                .then(() => setMusicStarted(true))
                .catch(() => {});
            }, 300);
          });
      }
    }
  }, []);

  const goTo = useCallback((next: Scene) => {
    setScene(next);
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <AnimatePresence mode="wait">
        <Suspense fallback={<LoadingScreen />} key={scene}>
          {scene === 'intro' && (
            <IntroScreen
              key="intro"
              onOpen={() => {
                startMusic();
                goTo('reveal');
              }}
            />
          )}
          {scene === 'reveal' && (
            <BirthdayReveal
              key="reveal"
              onComplete={() => goTo('cinematic')}
            />
          )}
          {scene === 'cinematic' && (
            <CinematicEntry
              key="cinematic"
              onComplete={() => goTo('lovestory')}
              bgMusicRef={bgMusicRef}
            />
          )}
          {scene === 'lovestory' && (
            <LoveStory
              key="lovestory"
              onComplete={() => goTo('cake')}
            />
          )}
          {scene === 'cake' && (
            <BirthdayCake
              key="cake"
              onComplete={() => goTo('letter')}
            />
          )}
          {scene === 'letter' && (
            <LoveLetter
              key="letter"
              onComplete={() => goTo('final')}
            />
          )}
          {scene === 'final' && (
            <FinalScene
              key="final"
              onReplay={() => goTo('intro')}
            />
          )}
        </Suspense>
      </AnimatePresence>

      {scene !== 'intro' && (
        <MusicControl audioRef={bgMusicRef} musicStarted={musicStarted} />
      )}
    </>
  );
}
