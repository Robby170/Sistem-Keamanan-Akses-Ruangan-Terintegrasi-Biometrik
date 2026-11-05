'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  ShieldX,
  User,
  Clock,
  MapPin,
  Fingerprint,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import type { AccessLog } from '@/lib/api';

interface TimelineFeedProps {
  logs: AccessLog[];
  isLoading?: boolean;
}

const listVariants = {
  visible: {
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.97,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: { duration: 0.2 },
  },
};

function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
  });
}

function timeAgo(isoString: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(isoString).getTime()) / 1000,
  );
  if (seconds < 60) return `${seconds}d lalu`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m lalu`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}j lalu`;
  return formatDate(isoString);
}

function TimelineSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex gap-4 animate-pulse">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-white/[0.04]" />
            {i < 3 && <div className="flex-1 w-px bg-white/[0.04] mt-2" />}
          </div>
          <div className="flex-1 glass p-4 space-y-3">
            <div className="h-4 bg-white/[0.04] rounded w-2/3" />
            <div className="h-3 bg-white/[0.04] rounded w-1/2" />
            <div className="h-3 bg-white/[0.04] rounded w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function TimelineFeed({ logs, isLoading }: TimelineFeedProps) {
  if (isLoading) return <TimelineSkeleton />;

  if (logs.length === 0) {
    return (
      <div className="glass p-8 text-center">
        <Fingerprint className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <p className="text-slate-400 font-medium">Belum ada data akses</p>
        <p className="text-xs text-slate-600 mt-1">
          Log akan muncul saat ESP32-CAM mulai mengirim data
        </p>
      </div>
    );
  }

  return (
    <motion.div
      variants={listVariants}
      initial="hidden"
      animate="visible"
      className="relative"
    >
      <AnimatePresence mode="popLayout">
        {logs.map((log, index) => {
          const isGranted = log.status === 'GRANTED';
          const IconComponent = isGranted ? ShieldCheck : ShieldX;
          const iconColor = isGranted ? 'text-status-granted' : 'text-status-denied';
          const ringColor = isGranted
            ? 'border-status-granted/30 bg-status-granted/5'
            : 'border-status-denied/30 bg-status-denied/5';

          return (
            <motion.div
              key={log.id}
              variants={itemVariants}
              layout
              className="flex gap-3 sm:gap-4 mb-1 last:mb-0 group"
            >
              <div className="flex flex-col items-center pt-1">
                <div
                  className={`
                    relative z-10 flex items-center justify-center
                    w-10 h-10 rounded-full border-2
                    transition-all duration-300
                    group-hover:scale-110
                    ${ringColor}
                  `}
                >
                  <IconComponent
                    className={`w-4 h-4 ${iconColor}`}
                    strokeWidth={2.5}
                  />
                </div>

                {index < logs.length - 1 && (
                  <div
                    className="flex-1 w-px my-2"
                    style={{
                      background: `linear-gradient(to bottom, ${
                        isGranted
                          ? 'rgba(16, 185, 129, 0.25)'
                          : 'rgba(239, 68, 68, 0.25)'
                      }, transparent)`,
                    }}
                  />
                )}
              </div>

              <div
                className={`
                  flex-1 glass-hover p-4 sm:p-5 mb-3
                  transition-shadow duration-300
                  ${isGranted ? 'hover:shadow-glow-granted' : 'hover:shadow-glow-denied'}
                `}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="p-1.5 rounded-lg bg-white/[0.03]">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {log.user?.name ?? 'Tidak Dikenali'}
                      </p>
                      {log.user && (
                        <p className="text-[11px] text-slate-500 font-mono">
                          {log.user.nip}
                        </p>
                      )}
                    </div>
                  </div>
                  <StatusBadge status={log.status} />
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTime(log.timestamp)}
                  </span>

                  {log.roomName && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {log.roomName}
                    </span>
                  )}

                  {log.confidence != null && (
                    <span className="inline-flex items-center gap-1">
                      <Fingerprint className="w-3 h-3" />
                      {(log.confidence * 100).toFixed(1)}%
                    </span>
                  )}

                  <span className="ml-auto text-slate-600 font-mono">
                    {timeAgo(log.timestamp)}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </motion.div>
  );
}
