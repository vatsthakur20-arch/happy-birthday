import React, { useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { MESSAGES } from '../../config/media';
import './BirthdayCake.css';

// ─── 3D Cake model ─────────────────────────────────────────────────────────────
function Cake3D({ candlesOut }: { candlesOut: boolean }) {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.2;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.8, 0]}>
      {/* Bottom tier */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.4, 1.5, 0.9, 32]} />
        <meshStandardMaterial color="#f9d1e0" roughness={0.3} metalness={0.1} />
      </mesh>
      {/* Bottom frosting drips */}
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 1.35, 0.3, Math.sin(angle) * 1.35]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={0.2} />
          </mesh>
        );
      })}

      {/* Middle tier */}
      <mesh position={[0, 0.95, 0]}>
        <cylinderGeometry args={[1.1, 1.2, 0.85, 32]} />
        <meshStandardMaterial color="#fce4ec" roughness={0.3} metalness={0.1} />
      </mesh>

      {/* Top tier */}
      <mesh position={[0, 1.85, 0]}>
        <cylinderGeometry args={[0.75, 0.85, 0.8, 32]} />
        <meshStandardMaterial color="#f8bbd9" roughness={0.3} metalness={0.1} />
      </mesh>

      {/* White frosting top */}
      <mesh position={[0, 2.3, 0]}>
        <cylinderGeometry args={[0.75, 0.75, 0.1, 32]} />
        <meshStandardMaterial color="#ffffff" roughness={0.1} />
      </mesh>

      {/* Gold decorations */}
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 0.65, 2.0, Math.sin(angle) * 0.65]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color="#FFD700" metalness={0.9} roughness={0.1} emissive="#FFD700" emissiveIntensity={0.3} />
          </mesh>
        );
      })}

      {/* Candles */}
      {Array.from({ length: 5 }, (_, i) => {
        const angle = (i / 5) * Math.PI * 2;
        const cx = Math.cos(angle) * 0.5;
        const cz = Math.sin(angle) * 0.5;
        return (
          <group key={i} position={[cx, 2.4, cz]}>
            {/* Candle body */}
            <mesh>
              <cylinderGeometry args={[0.045, 0.045, 0.35, 12]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#FF69B4' : '#FFD700'} />
            </mesh>
            {/* Flame — only if candles are lit */}
            {!candlesOut && (
              <group position={[0, 0.22, 0]}>
                <mesh>
                  <coneGeometry args={[0.055, 0.14, 8]} />
                  <meshStandardMaterial
                    color="#FF8C00"
                    emissive="#FF4500"
                    emissiveIntensity={2}
                    transparent
                    opacity={0.9}
                  />
                </mesh>
                <pointLight color="#FF8C00" intensity={0.3} distance={1} />
              </group>
            )}
            {/* Smoke when blown out */}
            {candlesOut && (
              <mesh position={[0, 0.3, 0]}>
                <sphereGeometry args={[0.04, 6, 6]} />
                <meshStandardMaterial color="#aaaaaa" transparent opacity={0.4} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Heart topper */}
      <mesh position={[0, 2.65, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.15, 0.15, 0.05]} />
        <meshStandardMaterial color="#FF1493" metalness={0.5} emissive="#FF1493" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

// ─── Confetti explosion ────────────────────────────────────────────────────────
function ConfettiExplosion({ active }: { active: boolean }) {
  const pieces = React.useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: 30 + Math.random() * 40,
      delay: Math.random() * 0.5,
      dur: 1 + Math.random() * 1.5,
      color: ['#FFD700','#FF69B4','#00FFFF','#ADFF2F','#FF6347'][i % 5],
      size: 6 + Math.random() * 8,
    })), []);

  if (!active) return null;
  return (
    <div className="confetti-container" aria-hidden="true">
      {pieces.map(p => (
        <motion.div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.x}%`,
            top: '50%',
            background: p.color,
            width: p.size,
            height: p.size,
          }}
          initial={{ y: 0, opacity: 1 }}
          animate={{ y: [-20, -200, 300], opacity: [1, 1, 0], rotate: [0, 360, 720] }}
          transition={{ duration: p.dur, delay: p.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}

// ─── Wish message ─────────────────────────────────────────────────────────────
function WishMessage({ visible }: { visible: boolean }) {
  const wishes = [
    'Your wish has been sent to the stars! ⭐',
    'May all your dreams come true! 🌙',
    'The universe heard your wish! 💫',
    'Your birthday magic is working! ✨',
  ];
  const [msg] = useState(() => wishes[Math.floor(Math.random() * wishes.length)]);
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="wish-message glass-card"
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <span className="wish-emoji">🌟</span>
          <p>{msg}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Main BirthdayCake ────────────────────────────────────────────────────────
interface BirthdayCakeProps {
  onComplete: () => void;
}

export default function BirthdayCake({ onComplete }: BirthdayCakeProps) {
  const [candlesOut, setCandlesOut] = useState(false);
  const [showWish, setShowWish] = useState(false);
  const [explode, setExplode] = useState(false);

  const blowCandles = useCallback(() => {
    if (candlesOut) return;
    setCandlesOut(true);
    setExplode(true);
    setTimeout(() => {
      setShowWish(true);
      setExplode(false);
    }, 1500);
  }, [candlesOut]);

  return (
    <motion.div
      className="birthday-cake section-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      {/* 3D scene */}
      <div className="cake-canvas glass-card">
        <Canvas
          camera={{ position: [0, 1.5, 5], fov: 50 }}
          gl={{ antialias: true, alpha: true }}
          style={{ height: '100%', width: '100%' }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 5, 3]} intensity={1.2} />
          <pointLight position={[-2, 3, 2]} color="#FF69B4" intensity={0.8} />
          <pointLight position={[2, 2, -2]} color="#FFD700" intensity={0.6} />
          <Cake3D candlesOut={candlesOut} />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            maxPolarAngle={Math.PI / 2}
            minPolarAngle={Math.PI / 4}
          />
        </Canvas>
      </div>

      <ConfettiExplosion active={explode} />

      {/* Text and button */}
      <div className="cake-content">
        <motion.h2
          className="cake-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {MESSAGES.cakeTitle}
        </motion.h2>

        <WishMessage visible={showWish} />

        <AnimatePresence>
          {!candlesOut ? (
            <motion.button
              key="blow"
              className="btn-primary cake-btn"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ delay: 0.6, type: 'spring' }}
              onClick={blowCandles}
              whileTap={{ scale: 0.94 }}
            >
              {MESSAGES.cakeButton}
            </motion.button>
          ) : (
            <motion.div
              key="after"
              className="cake-blown-msg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
            >
              <p>Your wish is on its way! 🌟</p>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          className="btn-primary cake-next"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: candlesOut ? 2 : 1.5 }}
          onClick={onComplete}
        >
          Read My Letter ❤️
        </motion.button>
      </div>
    </motion.div>
  );
}
