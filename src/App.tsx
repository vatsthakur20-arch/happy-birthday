import { useState, useRef, Suspense, lazy, useCallback } from 'react';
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

export default function App() {
  const [scene, setScene] = useState<Scene>('intro');
  const [musicStarted, setMusicStarted] = useState(false);
  // Use a real HTML audio element ref — most reliable across all browsers/mobile
  const audioElRef = useRef<HTMLAudioElement>(null);

  const startMusic = useCallback(() => {
    const audio = audioElRef.current;
    if (!audio) return;
    audio.volume = 0.4;
    audio.loop = true;
    // play() inside synchronous click handler = browser allows it
    const promise = audio.play();
    if (promise !== undefined) {
      promise
        .then(() => setMusicStarted(true))
        .catch(() => {
          // Last resort: user must tap music button manually
          setMusicStarted(false);
        });
    }
  }, []);

  const goTo = useCallback((next: Scene) => {
    setScene(next);
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      {/* 
        Real <audio> DOM element — most compatible with Android/iOS.
        Hidden but always mounted so the ref is always valid.
      */}
      <audio
        ref={audioElRef}
        src={MEDIA.bgMusic}
        loop
        preload="auto"
        style={{ display: 'none' }}
      />

      <AnimatePresence mode="wait">
        <Suspense fallback={<LoadingScreen />} key={scene}>
          {scene === 'intro' && (
            <IntroScreen
              key="intro"
              onOpen={() => {
                // startMusic is called synchronously here — same user gesture
                startMusic();
                goTo('reveal');
              }}
            />
          )}
          {scene === 'reveal' && (
            <BirthdayReveal key="reveal" onComplete={() => goTo('cinematic')} />
          )}
          {scene === 'cinematic' && (
            <CinematicEntry
              key="cinematic"
              onComplete={() => goTo('lovestory')}
              bgMusicRef={audioElRef}
            />
          )}
          {scene === 'lovestory' && (
            <LoveStory key="lovestory" onComplete={() => goTo('cake')} />
          )}
          {scene === 'cake' && (
            <BirthdayCake key="cake" onComplete={() => goTo('letter')} />
          )}
          {scene === 'letter' && (
            <LoveLetter key="letter" onComplete={() => goTo('final')} />
          )}
          {scene === 'final' && (
            <FinalScene key="final" onReplay={() => goTo('intro')} />
          )}
        </Suspense>
      </AnimatePresence>

      {scene !== 'intro' && (
        <MusicControl audioRef={audioElRef} musicStarted={musicStarted} />
      )}
    </>
  );
}
