import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'Cayena - Vibe Coding Template',
    template: '%s | Cayena',
  },
  description:
    'A modern Next.js template for rapid application development with built-in design system, accessibility, and quality guardrails.',
  keywords: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Design System', 'Template'],
  authors: [{ name: 'Cayena' }],
  creator: 'Cayena',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    title: 'Cayena - Vibe Coding Template',
    description:
      'A modern Next.js template for rapid application development with built-in design system, accessibility, and quality guardrails.',
    siteName: 'Cayena',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cayena - Vibe Coding Template',
    description:
      'A modern Next.js template for rapid application development with built-in design system, accessibility, and quality guardrails.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} overflow-x-hidden antialiased`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
