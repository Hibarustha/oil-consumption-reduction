'use client';

import { Inter } from 'next/font/google';
import { PolicyMakerAuthProvider } from '@/context/PolicyMakerAuthContext';
import './policy-layout.css';

const inter = Inter({ subsets: ['latin'] });

export default function PolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${inter.className} min-h-screen bg-gray-100`}>
      <PolicyMakerAuthProvider>
        {children}
      </PolicyMakerAuthProvider>
    </div>
  );
}
