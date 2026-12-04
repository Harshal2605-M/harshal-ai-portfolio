'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [cursorText, setCursorText] = useState('');

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springConfig = { damping: 28, stiffness: 380, mass: 0.4 };
  const ringX = useSpring(mouseX, springConfig);
  const ringY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: fine)');
    if (!mediaQuery.matches) return;

    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button, [data-cursor="pointer"]');
      const textEl = target?.closest('[data-cursor-text]') as HTMLElement | null;

      setHovered(Boolean(interactive));
      setCursorText(textEl?.dataset.cursorText ?? '');
    };

    const handleLeave = () => {
      mouseX.set(-100);
      mouseY.set(-100);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] print:hidden" aria-hidden="true">
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          width: cursorText ? 76 : hovered ? 46 : 30,
          height: cursorText ? 76 : hovered ? 46 : 30,
          borderColor: hovered || cursorText ? '#C8FF00' : 'rgba(245, 245, 245, 0.35)',
          backgroundColor: cursorText ? 'rgba(200, 255, 0, 0.14)' : 'rgba(0, 0, 0, 0)',
        }}
        transition={{ duration: 0.18 }}
        className="-translate-x-1/2 -translate-y-1/2 rounded-full border backdrop-blur-[1px] flex items-center justify-center"
      >
        {cursorText && (
          <span className="font-mono text-[10px] font-semibold tracking-widest text-[#C8FF00]">
            {cursorText}
          </span>
        )}
      </motion.div>

      <motion.div
        style={{ x: mouseX, y: mouseY }}
        animate={{
          scale: hovered ? 0.45 : 1,
          backgroundColor: hovered ? '#C8FF00' : '#F5F5F5',
        }}
        transition={{ duration: 0.12 }}
        className="fixed top-0 left-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
      />
    </div>
  );
}
