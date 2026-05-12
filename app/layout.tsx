import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MindfulAI — Journaling & Habit Tracker',
  description: 'Your AI-powered space for mindfulness, journaling, and habit building.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
