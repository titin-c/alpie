import { brand } from '@repo/brand/brand';
import { brandFont } from '@repo/brand/fonts';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: { default: `Panel | ${brand.name}`, template: `%s | Panel | ${brand.name}` },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-ES" className={brandFont.variable}>
      <body>
        <main className="mx-auto max-w-page px-4 py-12 lg:px-6">{children}</main>
      </body>
    </html>
  );
}
