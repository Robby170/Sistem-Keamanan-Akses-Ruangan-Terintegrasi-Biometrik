'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import GlassCard from './GlassCard';

interface MetricCardProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  accent?: 'cyan' | 'green' | 'red' | 'amber';
  subtitle?: string;
  delay?: number;
}

const accentColorMap: Record<string, string> = {
  cyan: 'text-accent-cyan',
  green: 'text-status-granted',
  red: 'text-status-denied',
  amber: 'text-status-warning',
};

export default function MetricCard({
  label,
  value,
  icon,
  accent = 'cyan',
  subtitle,
  delay = 0,
}: MetricCardProps) {
  return (
    <GlassCard
      delay={delay}
      glow={accent === 'green' ? 'granted' : accent === 'red' ? 'denied' : 'cyan'}
      className="p-5 sm:p-6 relative overflow-hidden group"
    >
      <div
        className="absolute -top-8 -right-8 w-28 h-28 rounded-full opacity-20 blur-2xl
          transition-opacity duration-500 group-hover:opacity-35"
        style={{
          background:
            accent === 'green'
              ? '#10b981'
              : accent === 'red'
                ? '#ef4444'
                : accent === 'amber'
                  ? '#f59e0b'
                  : '#00d4ff',
        }}
      />

      <div className="relative z-10 flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-xs sm:text-sm font-medium text-slate-400 uppercase tracking-wider">
            {label}
          </p>

          <motion.p
            key={String(value)}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className={`text-3xl sm:text-4xl font-bold tabular-nums ${accentColorMap[accent]}`}
          >
            {value}
          </motion.p>

          {subtitle && (
            <p className="text-xs text-slate-500">{subtitle}</p>
          )}
        </div>

        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          {icon}
        </div>
      </div>
    </GlassCard>
  );
}
