
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter, Merriweather } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const merriweather = Merriweather({ 
  weight: ['300', '400', '700', '900'],
  subsets: ['latin'],
  variable: '--font-merriweather' 
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: 'Dexto | Professional Markdown to PDF Studio',
  description: 'Convert Markdown to beautiful, print-ready PDF documents with Dexto Studio. Customize typography, layout, and themes instantly in your browser.',
  keywords: ['markdown', 'pdf', 'converter', 'studio', 'typography', 'print', 'export', 'document', 'editor'],
  authors: [{ name: 'Dexto Team' }],
  robots: 'index, follow',
  openGraph: {
    title: 'Dexto | Professional Markdown to PDF Studio',
    description: 'Transform raw Markdown into professional, print-ready PDF documents instantly. Visual editor with live preview.',
    url: 'https://dexto.press',
    siteName: 'Dexto Studio',
    images: [
      {
        url: 'https://placehold.co/1200x630/0e1217/FF9F43?text=DEXTO+STUDIO',
        width: 1200,
        height: 630,
        alt: 'Dexto Studio Interface Preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dexto | Professional Markdown to PDF Studio',
    description: 'Convert Markdown to beautiful, print-ready PDF documents instantly.',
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
      <body className={`${inter.variable} ${merriweather.variable} font-sans antialiased bg-background text-foreground`} suppressHydrationWarning={true}>{children}</body>
    </html>
  );
}
