import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BioAccess — Sistem Keamanan Akses Ruangan',
  description:
    'Dashboard monitoring akses ruangan terintegrasi biometrik berbasis IoT.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen grid-bg bg-radial-glow">
        {children}
      </body>
    </html>
  );
}
