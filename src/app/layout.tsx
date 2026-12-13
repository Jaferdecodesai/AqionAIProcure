import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AqionProcure · UAE tenders and RFQs',
  description:
    'Open-source procurement workspace for UAE teams. Search sample tenders and RFQs across sectors, filter by category, emirate, and buyer type, and export or share an RFQ.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-slate-950 text-slate-200 min-h-screen selection:bg-amber-500/30 selection:text-amber-200">
        {children}
      </body>
    </html>
  );
}
