import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MESSAGES, MEDIA } from '../../config/media';
import './BirthdayReveal.css';

// ─── 3D Confetti / Firework particles ─────────────────────────────────────────
function FireworkParticles() {
  const ref = useRef<THREE.Points>(null!);
  const COUNT = 500;
  const { positions, colors, velocities } = React.useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const vel = new Float32Array(COUNT * 3);
    const palette = [
      new THREE.Color('#FFD700'), new THREE.Color('#FF69B4'),
      new THREE.Color('#00FFFF'), new THREE.Color('#FF4500'),
      new THREE.Color('#ADFF2F'), new THREE.Color('#FFFFFF'),
    ];
    for (let i = 0; i < COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const angle2 = Math.random() * Math.PI;
      const speed = Math.random() * 0.08 + 0.01;
      vel[i*3]   = Math.sin(angle2) * Math.cos(angle) * speed;
      vel[i*3+1] = Math.cos(angle2) * speed;
      vel[i*3+2] = Math.sin(angle2) * Math.sin(angle) * speed;
      pos[i*3] = pos[i*3+1] = pos[i*3+2] = 0;
      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i*3] = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;
    }
    return { positions: pos, colors: col, velocities: vel };
  }, []);

  const time = useRef(0);
  useFrame((_s, delta) => {
    if (!ref.current) return;
    time.current += delta;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < COUNT; i++) {
      pos[i*3]   += velocities[i*3];
      pos[i*3+1] += velocities[i*3+1] - 0.001; // gravity
      pos[i*3+2] += velocities[i*3+2];
    }
    // reset every 3 seconds
    if (time.current > 3) {
      time.current = 0;
      for (let i = 0; i < COUNT; i++) pos[i*3] = pos[i*3+1] = pos[i*3+2] = 0;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color"    args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.1} vertexColors transparent opacity={0.9} sizeAttenuation />
    </points>
  );
}

// ─── Floating 3D hearts ────────────────────────────────────────────────────────
function FloatingHearts() {
  const groupRef = useRef<THREE.Group>(null!);
  const COUNT = 15;
  const hearts = React.useMemo(() =>
    Array.from({ length: COUNT }, () => ({
      x: (Math.random() - 0.5) * 10,
      y: (Math.random() - 0.5) * 6,
      z: (Math.random() - 0.5) * 2,
      speed: 0.3 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    })), []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, i) => {
      const h = hearts[i];
      child.position.y = h.y + Math.sin(clock.elapsedTime * h.speed + h.phase) * 0.5;
      child.rotation.y = clock.elapsedTime * 0.5;
    });
  });

  return (
    <group ref={groupRef}>
      {hearts.map((h, i) => (
        <mesh key={i} position={[h.x, h.y, h.z]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshBasicMaterial color="#FF69B4" />
        </mesh>
      ))}
    </group>
  );
}

// ─── Photo component with graceful fallback ────────────────────────────────────
function GirlfriendPhoto() {
  const [loaded, setLoaded] = React.useState(false);
  const [error, setError] = React.useState(false);

  if (error) {
    return (
      <div className="reveal-photo-fallback">
        <span>👸</span>
        <p>Your photo goes here</p>
        <small>Add girlfriend.jpg to public/images/</small>
      </div>
    );
  }

  return (
    <div className="reveal-photo-frame">
      <div className="reveal-photo-glow" />
      <img
        src={MEDIA.girlfriendPhoto}
        alt="My princess"
        className={`reveal-photo ${loaded ? 'loaded' : ''}`}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        loading="lazy"
      />
      {!loaded && !error && <div className="reveal-photo-skeleton" />}
    </div>
  );
}

// ─── CSS confetti rain ─────────────────────────────────────────────────────────
function ConfettiRain() {
  const pieces = React.useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 4,
      duration: 3 + Math.random() * 4,
      color: ['#FFD700','#FF69B4','#00FFFF','#ADFF2F','#FF6347'][i % 5],
      size: 6 + Math.random() * 8,
    })), []);

  return (
    <div className="confetti-container" aria-hidden="true">
      {pieces.map(p => (
        <div key={p.id} className="confetti-piece"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            background: p.color,
            width: p.size, height: p.size,
          }}
        />
      ))}
    </div>
  );
}

// ─── Main BirthdayReveal ───────────────────────────────────────────────────────
interface BirthdayRevealProps {
  onComplete: () => void;
}

export default function BirthdayReveal({ onComplete }: BirthdayRevealProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    timerRef.current = setTimeout(onComplete, 6000);
    return () => clearTimeout(timerRef.current);
  }, [onComplete]);

  return (
    <motion.div
      className="birthday-reveal section-full"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* 3D fireworks background */}
      <div className="canvas-bg">
        <Canvas camera={{ position: [0, 0, 8], fov: 70 }} gl={{ alpha: true }}>
          <FireworkParticles />
          <FloatingHearts />
        </Canvas>
      </div>

      <ConfettiRain />

      {/* Content */}
      <div className="reveal-content">
        <motion.div
          className="reveal-crown"
          animate={{ rotate: [-5, 5, -5], y: [0, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          👑
        </motion.div>

        <motion.h1
          className="reveal-heading text-shimmer"
          initial={{ opacity: 0, scale: 0.5, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3, type: 'spring', stiffness: 150 }}
        >
          {MESSAGES.birthdayHeading}
        </motion.h1>

        <motion.p
          className="reveal-subtitle"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.9 }}
        >
          {MESSAGES.birthdaySubtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 1.4 }}
        >
          <GirlfriendPhoto />
        </motion.div>

        <motion.div
          className="reveal-hearts"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
        >
          {['❤️','💕','💖','💗','💝'].map((h, i) => (
            <motion.span
              key={i}
              className="reveal-heart"
              animate={{ y: [0, -20, 0], scale: [1, 1.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
            >
              {h}
            </motion.span>
          ))}
        </motion.div>

        <motion.button
          className="btn-primary reveal-skip-btn"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3 }}
          onClick={onComplete}
        >
          Continue ❤️
        </motion.button>
      </div>
    </motion.div>
  );
}
