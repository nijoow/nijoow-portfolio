'use client';

import { COLOR_TOKENS } from '@/lib/designTokens';
import { OrbitControls, Sparkles } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentRef,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { ParticleLogo } from './ParticleLogo';
import type { SignatureQuality } from './signatureQuality';

const QUALITY = {
  high: { count: 40000, dpr: 1.5, sparkles: 30 },
  medium: { count: 24000, dpr: 1.25, sparkles: 22 },
  low: { count: 12000, dpr: 1, sparkles: 12 },
};
interface SceneProps {
  quality: Exclude<SignatureQuality, 'fallback'>;
  card: RefObject<HTMLDivElement | null>;
  dialog: RefObject<HTMLDialogElement | null>;
  intro: boolean;
  visible: boolean;
  burst: number;
  run: number;
  onReady: () => void;
  onFailure: () => void;
}

function ContextLoss({ onFailure }: { onFailure: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onFailure);
    return () => canvas.removeEventListener('webglcontextlost', onFailure);
  }, [canvas, onFailure]);
  return null;
}

export default function SignatureExperience({
  card,
  dialog,
  quality,
  intro,
  visible,
  burst,
  run,
  onReady,
  onFailure,
}: SceneProps) {
  const config = QUALITY[quality];
  const orbit = useRef<ComponentRef<typeof OrbitControls>>(null);
  // Keep one WebGL context and resize its viewport to the card or native modal.
  const [host] = useState(() => {
    const container = document.createElement('div');
    container.className = 'absolute inset-0';
    return container;
  });
  useLayoutEffect(() => {
    const parent = intro ? dialog.current : card.current;
    parent?.appendChild(host);
    if (intro) orbit.current?.reset();
    return () => host.remove();
  }, [host, card, dialog, intro]);
  return createPortal(
    <Canvas
      camera={{ position: [0, 0, 2.8], fov: 42 }}
      dpr={[1, config.dpr]}
      frameloop={visible ? 'always' : 'never'}
      gl={{
        alpha: true,
        antialias: false,
        powerPreference: quality === 'low' ? 'low-power' : 'default',
      }}
    >
      <ContextLoss onFailure={onFailure} />
      {quality !== 'low' && (
        <OrbitControls
          ref={orbit}
          enabled={!intro}
          enablePan={false}
          minDistance={1.8}
          maxDistance={3}
        />
      )}
      <ParticleLogo
        count={config.count}
        interactive={false}
        rotate={!intro}
        clickBurst={!intro}
        burstSignal={burst}
        entranceSignal={run}
        animateEntrance={intro || run === 0}
        onReady={onReady}
        onFailure={onFailure}
      />
      <Sparkles
        count={config.sparkles}
        scale={intro ? [16, 10, 6] : [9, 4.5, 4]}
        size={1.4}
        speed={0.3}
        color={COLOR_TOKENS.brand.lavender}
        opacity={0.4}
      />
    </Canvas>,
    host,
  );
}
