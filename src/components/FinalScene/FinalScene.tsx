import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MEDIA, MESSAGES } from '../../config/media';
import './FinalScene.css';

// ─── Rotating golden particles ─────────────────────────────────────────────────
function GoldenSky() {
  const ref = useRef<THREE.Points>(null!);
  const COUNT = 400;
  const { positions, colors } = React.useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const palette = [
      new THREE.Color('#FFD700'), new THREE.Color('#FFA500'),
      new THREE.Color('#FF69B4'), new THREE.Color('#FF8C00'),
      new THREE.Color('#FFFFFF'),
    ];
    for (let i = 0; i < COUNT; i++) {
      const r = 5 + Math.random() * 5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
      pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i*3+2] = r * Math.cos(phi);
      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i*3] = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.05;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color"    args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.07} vertexColors transparent opacity={0.85} sizeAttenuation />
    </points>
  );
}

// ─── Firework bursts ───────────────────────────────────────────────────────────
function FireworkBursts() {
  const ref = useRef<THREE.Group>(null!);
  const COUNT = 6;
  const bursts = React.useMemo(() =>
    Array.from({ length: COUNT }, (_, i) => ({
      pos: new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        Math.random() * 4,
        (Math.random() - 0.5) * 2,
      ),
      color: new THREE.Color(['#FFD700','#FF69B4','#00FFFF','#FF4500','#ADFF2F','#FF1493'][i]),
      phase: Math.random() * Math.PI * 2,
    })), []);

  const time = useRef(0);
  useFrame((_s, delta) => {
    time.current += delta;
    if (!ref.current) return;
    ref.current.children.forEach((group, i) => {
      const b = bursts[i];
      const scale = Math.abs(Math.sin(time.current * 0.7 + b.phase)) * 1.5 + 0.3;
      group.scale.setScalar(scale);
    });
  });

  return (
    <group ref={ref}>
      {bursts.map((b, i) => (
        <group key={i} position={b.pos}>
          {Array.from({ length: 12 }, (_, j) => {
            const angle = (j / 12) * Math.PI * 2;
            return (
              <mesh key={j} position={[Math.cos(angle) * 0.6, Math.sin(angle) * 0.6, 0]}>
                <sphereGeometry args={[0.05, 4, 4]} />
                <meshBasicMaterial color={b.color} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}

// ─── Couple photo display ──────────────────────────────────────────────────────
function CouplePhoto() {
  const [loaded, setLoaded] = React.useState(false);
  const [error, setError] = React.useState(false);

  if (error) {
    return (
      <div className="couple-fallback">
        <span>👫</span>
        <small>Add couple.jpg to public/images/</small>
      </div>
    );
  }

  return (
    <div className="couple-photo-frame">
      <div className="couple-glow" />
      <img
        src={MEDIA.couplePhoto}
        alt="Us together"
        className={`couple-photo ${loaded ? 'loaded' : ''}`}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        loading="lazy"
      />
      {!loaded && !error && <div className="couple-skeleton" />}
    </div>
  );
}

// ─── Main FinalScene ──────────────────────────────────────────────────────────
interface FinalSceneProps {
  onReplay: () => void;
}

export default function FinalScene({ onReplay }: FinalSceneProps) {
  return (
    <motion.div
      className="final-scene section-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      {/* 3D golden sky */}
      <div className="canvas-bg">
        <Canvas camera={{ position: [0, 0, 8], fov: 70 }} gl={{ alpha: true }}>
          <GoldenSky />
          <FireworkBursts />
        </Canvas>
      </div>

      {/* Sunset gradient overlay */}
      <div className="final-sunset-overlay" aria-hidden="true" />

      {/* Rose petals */}
      <div className="final-petals" aria-hidden="true">
        {Array.from({ length: 15 }, (_, i) => (
          <div
            key={i}
            className="petal"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${6 + Math.random() * 5}s`,
              width: 10 + Math.random() * 12,
              height: 10 + Math.random() * 12,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="final-content">
        <motion.div
          className="final-crown"
          animate={{ scale: [1, 1.1, 1], rotate: [-5, 5, -5] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        >
          👑
        </motion.div>

        <motion.h1
          className="final-heading text-shimmer"
          initial={{ opacity: 0, scale: 0.5, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, type: 'spring', stiffness: 120 }}
        >
          {MESSAGES.finalHeading}
        </motion.h1>

        <motion.p
          className="final-sub"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          {MESSAGES.finalSub}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.6 }}
        >
          <CouplePhoto />
        </motion.div>

        <motion.div
          className="final-heart-row"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2 }}
        >
          {['❤️','💕','🌹','💖','✨','🌙','💫','🌸'].map((h, i) => (
            <motion.span
              key={i}
              animate={{ y: [0, -12, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.2 }}
              className="final-heart"
            >
              {h}
            </motion.span>
          ))}
        </motion.div>

        <motion.button
          className="btn-primary final-replay-btn"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2.8, type: 'spring' }}
          onClick={onReplay}
          whileTap={{ scale: 0.94 }}
        >
          {MESSAGES.replayButton}
        </motion.button>

        <motion.p
          className="final-footer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 3.5 }}
        >
          Made with ❤️ just for you, Bachaa
        </motion.p>
      </div>
    </motion.div>
  );
}
