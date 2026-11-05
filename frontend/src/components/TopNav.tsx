'use client';

import { Shield, Radio } from 'lucide-react';

export default function TopNav() {
  return (
    <nav className="sticky top-0 z-50 w-full">
      <div
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center
          justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="relative p-2 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20">
            <Shield className="w-5 h-5 text-accent-cyan" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
              Bio<span className="text-gradient">Access</span>
            </h1>
            <p className="text-[10px] sm:text-xs text-slate-500 font-medium tracking-widest uppercase">
              Security Control
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <div className="hidden sm:flex items-center gap-2 glass px-3 py-1.5 rounded-full">
            <span className="live-dot" />
            <span className="text-xs font-medium text-emerald-400">Live</span>
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <Radio className="w-3.5 h-3.5" />
            <span className="text-xs font-mono">
              {new Date().toLocaleDateString('id-ID', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
          </div>
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
    </nav>
  );
}
