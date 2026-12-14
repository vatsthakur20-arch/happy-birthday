import React, { useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MESSAGES } from '../../config/media';
import './IntroScreen.css';

// ─── Floating particle field (Three.js) ───────────────────────────────────────
function ParticleField({ exploding }: { exploding: boolean }) {
  const meshRef = useRef<THREE.Points>(null!);
  const COUNT = 300;

  const { positions, colors } = React.useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const palette = [
      new THREE.Color('#FFD700'),
      new THREE.Color('#FFA500'),
      new THREE.Color('#FF69B4'),
      new THREE.Color('#DDA0DD'),
      new THREE.Color('#FFFFFF'),
    ];
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  const velocities = React.useMemo(() => {
    const v = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      v[i * 3]     = (Math.random() - 0.5) * 0.05;
      v[i * 3 + 1] = Math.random() * 0.02 + 0.005;
      v[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
    }
    return v;
  }, []);

  useFrame(() => {
    if (!meshRef.current) return;
    const pos = meshRef.current.geometry.attributes.position.array as Float32Array;
    const scale = exploding ? 3 : 1;
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3]     += velocities[i * 3]     * scale;
      pos[i * 3 + 1] += velocities[i * 3 + 1] * scale;
      pos[i * 3 + 2] += velocities[i * 3 + 2] * scale;
      if (pos[i * 3 + 1] > 10) pos[i * 3 + 1] = -10;
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;
    meshRef.current.rotation.y += 0.001;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color"    args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.08} vertexColors transparent opacity={0.85} sizeAttenuation />
    </points>
  );
}

// ─── Falling rose petals ───────────────────────────────────────────────────────
interface Petal {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  rotate: number;
}

function RosePetals() {
  const petals = React.useMemo<Petal[]>(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 8,
      duration: 6 + Math.random() * 6,
      size: 8 + Math.random() * 14,
      rotate: Math.random() * 360,
    })), []);

  return (
    <div className="petals-container" aria-hidden="true">
      {petals.map(p => (
        <div
          key={p.id}
          className="petal"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            width: p.size,
            height: p.size,
            '--rotate': `${p.rotate}deg`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

// ─── Stars ─────────────────────────────────────────────────────────────────────
function Stars() {
  const stars = React.useMemo(() =>
    Array.from({ length: 50 }, (_, i) => ({
      id: i,
      top: Math.random() * 100,
      left: Math.random() * 100,
      delay: Math.random() * 4,
      size: 2 + Math.random() * 3,
    })), []);

  return (
    <div className="stars-container" aria-hidden="true">
      {stars.map(s => (
        <div
          key={s.id}
          className="star"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            animationDelay: `${s.delay}s`,
            width: s.size,
            height: s.size,
          }}
        />
      ))}
    </div>
  );
}

// ─── Main IntroScreen ──────────────────────────────────────────────────────────
interface IntroScreenProps {
  onOpen: () => void;
}

export default function IntroScreen({ onOpen }: IntroScreenProps) {
  const [exploding, setExploding] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const handleOpen = useCallback(() => {
    setExploding(true);
    setTimeout(() => {
      setLeaving(true);
      setTimeout(onOpen, 800);
    }, 600);
  }, [onOpen]);

  return (
    <AnimatePresence>
      {!leaving && (
        <motion.div
          className="intro-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
        >
          {/* Three.js particle background */}
          <div className="canvas-bg">
            <Canvas camera={{ position: [0, 0, 8], fov: 60 }} gl={{ alpha: true }}>
              <ParticleField exploding={exploding} />
            </Canvas>
          </div>

          {/* CSS decorations */}
          <Stars />
          <RosePetals />

          {/* Radial glow */}
          <div className="intro-glow" aria-hidden="true" />

          {/* Content */}
          <div className="intro-content">
            <motion.div
              className="intro-emoji"
              animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              💝
            </motion.div>

            <motion.h1
              className="intro-line1"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3 }}
            >
              {MESSAGES.heroLine1}
            </motion.h1>

            <motion.p
              className="intro-line2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.8 }}
            >
              {MESSAGES.heroLine2}
            </motion.p>

            <motion.button
              className="btn-primary intro-btn"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 1.4, type: 'spring', stiffness: 200 }}
              onClick={handleOpen}
              whileTap={{ scale: 0.94 }}
            >
              {MESSAGES.openButton}
            </motion.button>

            <motion.p
              className="intro-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 2.5 }}
            >
              tap to begin ✨
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
