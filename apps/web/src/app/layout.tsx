import type { ReactNode } from 'react';

// El <html> vive en [locale]/layout.tsx (idioma de la URL). Este layout solo pasa el contenido.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
