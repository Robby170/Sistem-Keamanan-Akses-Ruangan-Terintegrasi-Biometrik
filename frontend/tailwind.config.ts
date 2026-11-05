import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: 'rgba(15, 23, 42, 0.55)',
          solid: '#0f172a',
          hover: 'rgba(30, 41, 59, 0.65)',
        },
        canvas: '#060a14',
        accent: {
          cyan: '#00d4ff',
          purple: '#7c3aed',
          blue: '#3b82f6',
        },
        status: {
          granted: '#10b981',
          denied: '#ef4444',
          warning: '#f59e0b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      backdropBlur: {
        glass: '20px',
      },
      borderRadius: {
        glass: '16px',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.3)',
        'glass-inset': 'inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        glow: '0 0 20px rgba(0, 212, 255, 0.15)',
        'glow-granted': '0 0 20px rgba(16, 185, 129, 0.2)',
        'glow-denied': '0 0 20px rgba(239, 68, 68, 0.2)',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(0.8)', opacity: '1' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        'slide-in-bottom': {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slide-in-bottom 0.4s ease-out',
      },
    },
  },
  plugins: [],
};

export default config;
