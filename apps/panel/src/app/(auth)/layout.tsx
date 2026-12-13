import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main id="contenido" className="mx-auto max-w-page px-4 py-12 lg:px-6">
      {children}
    </main>
  );
}
