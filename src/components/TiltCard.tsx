import React from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** Maximum rotation angle in degrees (desktop pointer only) */
  maxTilt?: number;
  /** Tune glare highlight for dark backgrounds */
  variant?: 'light' | 'dark';
  /** Glare overlay opacity (0–1) */
  glareOpacity?: number;
}

function useCanHoverFinePointer(): boolean {
  const [canHover, setCanHover] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    if (mq.addEventListener) {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  return canHover;
}

/**
 * Lightweight GPU-accelerated 3D tilt card using CSS perspective + motion values.
 * Automatically disables pointer-driven tilt on touch/mobile devices and when
 * prefers-reduced-motion is enabled.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxTilt = 6,
  variant = 'light',
  glareOpacity = 0.14,
}) => {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const canHover = useCanHoverFinePointer();
  const tiltEnabled = canHover && !prefersReduced;

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlareX = useMotionValue(50);
  const rawGlareY = useMotionValue(50);
  const rawGlareAlpha = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24, mass: 0.6 });
  const glareAlpha = useSpring(rawGlareAlpha, { stiffness: 220, damping: 26 });

  const glareColor =
    variant === 'dark' ? 'rgba(253, 230, 138, 0.55)' : 'rgba(255, 255, 255, 0.9)';

  const glareBackground = useMotionTemplate`radial-gradient(circle at ${rawGlareX}% ${rawGlareY}%, ${glareColor} 0%, transparent 62%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tiltEnabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rY = (px - 0.5) * maxTilt * 2;
    const rX = (0.5 - py) * maxTilt * 2;

    rawRotateX.set(rX);
    rawRotateY.set(rY);
    rawGlareX.set(px * 100);
    rawGlareY.set(py * 100);
    rawGlareAlpha.set(glareOpacity);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawGlareAlpha.set(0);
  };

  return (
    <div style={{ perspective: '1000px' }} className="min-w-0">
      <motion.div
        ref={cardRef}
        onPointerMove={tiltEnabled ? handlePointerMove : undefined}
        onPointerLeave={tiltEnabled ? handlePointerLeave : undefined}
        style={
          tiltEnabled
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
                willChange: 'transform',
              }
            : undefined
        }
        whileHover={tiltEnabled ? { y: -3 } : undefined}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className={`relative overflow-hidden ${className}`}
      >
        {children}
        {tiltEnabled && (
          <motion.div
            aria-hidden="true"
            style={{
              background: glareBackground,
              opacity: glareAlpha,
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-soft-light"
          />
        )}
      </motion.div>
    </div>
  );
};
