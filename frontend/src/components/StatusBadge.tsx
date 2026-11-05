'use client';

interface StatusBadgeProps {
  status: 'GRANTED' | 'DENIED';
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const isGranted = status === 'GRANTED';

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
        tracking-wide uppercase transition-colors
        ${
          isGranted
            ? 'bg-status-granted/10 text-status-granted border border-status-granted/20'
            : 'bg-status-denied/10 text-status-denied border border-status-denied/20'
        }
      `}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isGranted ? 'bg-status-granted' : 'bg-status-denied'
        }`}
      />
      {isGranted ? 'Granted' : 'Denied'}
    </span>
  );
}
