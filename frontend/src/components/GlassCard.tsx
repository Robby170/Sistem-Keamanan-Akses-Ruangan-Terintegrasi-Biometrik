'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: 'cyan' | 'purple' | 'granted' | 'denied';
  delay?: number;
}

const glowMap: Record<string, string> = {
  cyan: 'shadow-glow border-accent-cyan/20',
  purple: 'shadow-[0_0_20px_rgba(124,58,237,0.15)] border-accent-purple/20',
  granted: 'shadow-glow-granted border-status-granted/20',
  denied: 'shadow-glow-denied border-status-denied/20',
};

export default function GlassCard({
  children,
  className = '',
  glow,
  delay = 0,
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      className={`
        glass
        ${glow ? glowMap[glow] : ''}
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
}
