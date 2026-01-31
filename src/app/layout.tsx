
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: 'Dexto - Markdown to PDF Studio',
  description: 'Professional markdown to PDF conversion utility for high-quality documents.',
  openGraph: {
    title: 'Dexto - Markdown to PDF Studio',
    description: 'Transform raw Markdown into professional, print-ready PDF documents instantly.',
    url: 'https://dexto.press',
    siteName: 'Dexto',
    images: [
      {
        url: 'https://placehold.co/1200x630/0e1217/FF9F43?text=DEXTO+STUDIO',
        width: 1200,
        height: 630,
        alt: 'Dexto Studio Preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dexto - Markdown to PDF Studio',
    description: 'Professional markdown to PDF conversion utility.',
    images: ['https://placehold.co/1200x630/0e1217/FF9F43?text=DEXTO+STUDIO'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className} suppressHydrationWarning={true}>{children}</body>
    </html>
  );
}
