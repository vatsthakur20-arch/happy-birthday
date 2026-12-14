import { useMemo } from 'react';
import * as THREE from 'three';

export interface Particle {
  position: [number, number, number];
  velocity: [number, number, number];
  color: string;
  size: number;
  opacity: number;
}

export function useParticlePositions(count: number, spread = 10) {
  return useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread;
      positions[i * 3 + 1] = (Math.random() - 0.5) * spread;
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread * 0.5;
    }
    return positions;
  }, [count, spread]);
}

export function useGoldenParticleColors(count: number) {
  return useMemo(() => {
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#FFD700'),
      new THREE.Color('#FFA500'),
      new THREE.Color('#FFB6C1'),
      new THREE.Color('#FF69B4'),
      new THREE.Color('#FFFFFF'),
    ];
    for (let i = 0; i < count; i++) {
      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return colors;
  }, [count]);
}
