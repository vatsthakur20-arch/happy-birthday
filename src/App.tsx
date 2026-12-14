import { useState, useRef, useEffect, Suspense, lazy } from 'react';
import { AnimatePresence } from 'framer-motion';
import { MEDIA } from './config/media';
import LoadingScreen from './components/LoadingScreen';
import MusicControl from './components/MusicControl/MusicControl';

// ─── Lazy-loaded scene components ────────────────────────────────────────────
const IntroScreen    = lazy(() => import('./components/IntroScreen/IntroScreen'));
const BirthdayReveal = lazy(() => import('./components/BirthdayReveal/BirthdayReveal'));
const CinematicEntry = lazy(() => import('./components/CinematicEntry/CinematicEntry'));
const LoveStory      = lazy(() => import('./components/LoveStory/LoveStory'));
const BirthdayCake   = lazy(() => import('./components/BirthdayCake/BirthdayCake'));
const LoveLetter     = lazy(() => import('./components/LoveLetter/LoveLetter'));
const FinalScene     = lazy(() => import('./components/FinalScene/FinalScene'));

// ─── Scene steps ──────────────────────────────────────────────────────────────
type Scene =
  | 'intro'
  | 'reveal'
  | 'cinematic'
  | 'lovestory'
  | 'cake'
  | 'letter'
  | 'final';

export default function App() {
  const [scene, setScene] = useState<Scene>('intro');
  const [appReady, setAppReady] = useState(false);
  const bgMusicRef = useRef<HTMLAudioElement>(null);

  // Create background audio element once
  useEffect(() => {
    const audio = new Audio(MEDIA.bgMusic);
    audio.loop = true;
    audio.volume = 0.4;
    // @ts-ignore – ref assignment
    bgMusicRef.current = audio;
    setAppReady(true);
    return () => { audio.pause(); audio.src = ''; };
  }, []);

  // Start music after user interaction (intro → reveal)
  const startMusic = () => {
    bgMusicRef.current?.play().catch(() => {/* blocked */});
  };

  const goTo = (next: Scene) => {
    setScene(next);
    // Scroll to top on each scene change (mobile)
    window.scrollTo(0, 0);
  };

  if (!appReady) return <LoadingScreen />;

  return (
    <>
      <AnimatePresence mode="wait">
        <Suspense fallback={<LoadingScreen />} key={scene}>
          {scene === 'intro' && (
            <IntroScreen
              key="intro"
              onOpen={() => { startMusic(); goTo('reveal'); }}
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
              onReplay={() => { goTo('intro'); }}
            />
          )}
        </Suspense>
      </AnimatePresence>

      {/* Floating music control — always visible after intro */}
      {scene !== 'intro' && <MusicControl audioRef={bgMusicRef} />}
    </>
  );
}
