import type { Metadata } from 'next';
import './globals.css';
import { clsx } from 'clsx';

export const metadata: Metadata = {
  title: 'SEO Optimize AI Agent',
  description: 'Analyze and optimize your pages for SEO instantly.',
  metadataBase: new URL('https://agentic-ca8b0595.vercel.app'),
  openGraph: {
    title: 'SEO Optimize AI Agent',
    description: 'Analyze and optimize your pages for SEO instantly.',
    url: 'https://agentic-ca8b0595.vercel.app',
    siteName: 'SEO Optimize AI Agent',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SEO Optimize AI Agent',
    description: 'Analyze and optimize your pages for SEO instantly.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={clsx('min-h-screen bg-white text-slate-900 antialiased')}
      >
        <div className="container py-8">
          {children}
        </div>
      </body>
    </html>
  );
}
