'use client';

import {
  Activity,
  ShieldCheck,
  ShieldX,
  TrendingUp,
  History,
  RefreshCw,
} from 'lucide-react';
import TopNav from '@/components/TopNav';
import MetricCard from '@/components/MetricCard';
import TimelineFeed from '@/components/TimelineFeed';
import GlassCard from '@/components/GlassCard';
import { useAccessLogs, useDailyStats } from '@/hooks/useAccessLogs';

const DEMO_STATS = {
  totalToday: 147,
  grantedToday: 132,
  deniedToday: 15,
  successRate: 89.8,
};

const DEMO_LOGS = [
  {
    id: '1',
    userId: 'u1',
    status: 'GRANTED' as const,
    confidence: 0.974,
    snapshotUrl: null,
    deviceId: 'ESP32-LAB-01',
    roomName: 'Lab Komputer A',
    timestamp: new Date(Date.now() - 120_000).toISOString(),
    user: {
      id: 'u1',
      nip: '2024001',
      name: 'Ahmad Fauzan',
      role: 'MAHASISWA' as const,
      department: 'Teknik Informatika',
    },
  },
  {
    id: '2',
    userId: null,
    status: 'DENIED' as const,
    confidence: 0.312,
    snapshotUrl: null,
    deviceId: 'ESP32-LAB-02',
    roomName: 'Ruang Server',
    timestamp: new Date(Date.now() - 480_000).toISOString(),
    user: null,
  },
  {
    id: '3',
    userId: 'u2',
    status: 'GRANTED' as const,
    confidence: 0.991,
    snapshotUrl: null,
    deviceId: 'ESP32-DOOR-01',
    roomName: 'Ruang Dosen',
    timestamp: new Date(Date.now() - 900_000).toISOString(),
    user: {
      id: 'u2',
      nip: 'K198701',
      name: 'Dr. Siti Rahayu',
      role: 'KARYAWAN' as const,
      department: 'Sistem Informasi',
    },
  },
  {
    id: '4',
    userId: 'u3',
    status: 'GRANTED' as const,
    confidence: 0.885,
    snapshotUrl: null,
    deviceId: 'ESP32-LAB-01',
    roomName: 'Lab Komputer A',
    timestamp: new Date(Date.now() - 1_800_000).toISOString(),
    user: {
      id: 'u3',
      nip: '2024015',
      name: 'Budi Santoso',
      role: 'MAHASISWA' as const,
      department: 'Teknik Informatika',
    },
  },
  {
    id: '5',
    userId: null,
    status: 'DENIED' as const,
    confidence: 0.201,
    snapshotUrl: null,
    deviceId: 'ESP32-DOOR-03',
    roomName: 'Ruang Arsip',
    timestamp: new Date(Date.now() - 3_600_000).toISOString(),
    user: null,
  },
  {
    id: '6',
    userId: 'u4',
    status: 'GRANTED' as const,
    confidence: 0.963,
    snapshotUrl: null,
    deviceId: 'ESP32-LAB-03',
    roomName: 'Lab Jaringan',
    timestamp: new Date(Date.now() - 5_400_000).toISOString(),
    user: {
      id: 'u4',
      nip: 'K200102',
      name: 'Ir. Hendra Wijaya',
      role: 'KARYAWAN' as const,
      department: 'Teknik Elektro',
    },
  },
];

export default function DashboardPage() {
  const { logs, isLoading: logsLoading, refresh } = useAccessLogs({ limit: 20 });
  const { stats, isLoading: statsLoading } = useDailyStats();

  const displayStats = stats ?? DEMO_STATS;
  const displayLogs = logs.length > 0 ? logs : DEMO_LOGS;
  const isUsingDemo = !stats && !statsLoading;

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {isUsingDemo && (
          <div className="mb-6 glass px-4 py-2.5 rounded-xl flex items-center gap-2
            border-status-warning/20 text-status-warning text-xs font-medium">
            <Activity className="w-3.5 h-3.5 flex-shrink-0" />
            <span>
              Mode demo — Menampilkan data contoh. Jalankan backend untuk data real-time.
            </span>
          </div>
        )}

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8 sm:mb-10">
          <MetricCard
            label="Total Akses"
            value={displayStats.totalToday}
            icon={<Activity className="w-5 h-5 text-accent-cyan" />}
            accent="cyan"
            subtitle="Hari ini"
            delay={0}
          />
          <MetricCard
            label="Diizinkan"
            value={displayStats.grantedToday}
            icon={<ShieldCheck className="w-5 h-5 text-status-granted" />}
            accent="green"
            subtitle="Akses berhasil"
            delay={0.08}
          />
          <MetricCard
            label="Ditolak"
            value={displayStats.deniedToday}
            icon={<ShieldX className="w-5 h-5 text-status-denied" />}
            accent="red"
            subtitle="Percobaan gagal"
            delay={0.16}
          />
          <MetricCard
            label="Tingkat Sukses"
            value={`${displayStats.successRate}%`}
            icon={<TrendingUp className="w-5 h-5 text-status-warning" />}
            accent="amber"
            subtitle="Hari ini"
            delay={0.24}
          />
        </section>

        <section>
          <GlassCard delay={0.3} className="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20">
                  <History className="w-4 h-4 text-accent-cyan" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white">
                    Riwayat Akses
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Feed real-time dari seluruh perangkat
                  </p>
                </div>
              </div>

              <button
                onClick={() => refresh()}
                className="p-2 rounded-xl glass-hover text-slate-400
                  hover:text-accent-cyan transition-colors"
                title="Refresh"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <TimelineFeed
              logs={displayLogs}
              isLoading={logsLoading && logs.length === 0}
            />
          </GlassCard>
        </section>
      </main>

      <footer className="py-4 text-center">
        <p className="text-[10px] text-slate-600 tracking-widest uppercase font-mono">
          BioAccess IoT Security System • ESP32-CAM
        </p>
      </footer>
    </div>
  );
}
