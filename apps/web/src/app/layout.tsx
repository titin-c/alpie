import type { ReactNode } from 'react';

// El <html> vive en SiteDocument, que pintan [locale]/layout.tsx (idioma de la URL) y app/not-found.tsx.
// Este layout solo pasa el contenido.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
