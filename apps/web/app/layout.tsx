import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './../styles/globals.css';
import { ServiceWorkerRegistration } from '@/components/ServiceWorkerRegistration';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Teacher\'s Command Center',
  description: 'The all-in-one hub teachers actually want — live classes, instant designs, and real funding for your classroom.',
  keywords: ['teaching', 'education', 'live classes', 'lesson planning', 'teacher tools'],
  authors: [{ name: 'Teacher\'s Command Center' }],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Teacher Hub',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#D9A441',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={inter.className}>
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
