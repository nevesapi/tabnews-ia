'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';

const Confetti = dynamic(() => import('react-confetti'), {
  ssr: false,
});

const CONFETTI_COLORS = [
  '#0969da',
  '#1a7f37',
  '#bf8700',
  '#8250df',
  '#cf222e',
  '#1f2328',
];

const CONFETTI_STYLE = {
  position: 'fixed',
  pointerEvents: 'none',
  zIndex: 50,
};

const VELOCITY_Y_REDUCED = { min: 1, max: 4 };
const VELOCITY_Y_DEFAULT = { min: 2, max: 8 };

function readViewport() {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

export default function ConfettiBurst() {
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => {
      setReducedMotion(mediaQuery.matches);
    };

    updateMotionPreference();
    mediaQuery.addEventListener('change', updateMotionPreference);

    const startInitialBurst = () => {
      if (hasTriggeredRef.current) {
        return;
      }

      hasTriggeredRef.current = true;
      setViewport(readViewport());
      setBurstKey(1);
      setIsRunning(true);
    };

    let idleHandle;
    let timeoutHandle;

    if (typeof window.requestIdleCallback === 'function') {
      idleHandle = window.requestIdleCallback(startInitialBurst, {
        timeout: 600,
      });
    } else {
      timeoutHandle = window.setTimeout(startInitialBurst, 150);
    }

    return () => {
      mediaQuery.removeEventListener('change', updateMotionPreference);
      if (
        idleHandle !== undefined &&
        typeof window.cancelIdleCallback === 'function'
      ) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== undefined) {
        window.clearTimeout(timeoutHandle);
      }
    };
  }, []);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    let rafId = 0;

    const handleResize = () => {
      if (rafId !== 0) {
        return;
      }

      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const nextWidth = window.innerWidth;
        const nextHeight = window.innerHeight;

        setViewport((current) =>
          current.width === nextWidth && current.height === nextHeight
            ? current
            : { width: nextWidth, height: nextHeight },
        );
      });
    };

    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isRunning]);

  const handleComplete = useCallback(() => {
    setIsRunning(false);
  }, []);

  const handleToggle = () => {
    hasTriggeredRef.current = true;

    if (isRunning) {
      setIsRunning(false);
      setAnnouncement('Animação de confetes interrompida.');
      return;
    }

    setViewport(readViewport());
    setBurstKey((current) => current + 1);
    setIsRunning(true);
    setAnnouncement('Animação de confetes disparada.');
  };

  return (
    <>
      {isRunning && viewport.width > 0 && viewport.height > 0 ? (
        <Confetti
          key={burstKey}
          width={viewport.width}
          height={viewport.height}
          numberOfPieces={reducedMotion ? 70 : 260}
          recycle={false}
          gravity={reducedMotion ? 0.14 : 0.22}
          initialVelocityX={reducedMotion ? 2 : 5}
          initialVelocityY={
            reducedMotion ? VELOCITY_Y_REDUCED : VELOCITY_Y_DEFAULT
          }
          tweenDuration={reducedMotion ? 800 : 1200}
          colors={CONFETTI_COLORS}
          onConfettiComplete={handleComplete}
          aria-hidden="true"
          style={CONFETTI_STYLE}
        />
      ) : null}

      <button
        type="button"
        className="confetti-toggle"
        onClick={handleToggle}
      >
        {isRunning ? 'Parar confetes' : 'Soltar confetes novamente'}
      </button>

      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}
