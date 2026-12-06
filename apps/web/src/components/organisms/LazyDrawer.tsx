'use client';

import dynamic from 'next/dynamic';
import type { ComponentProps } from 'react';

// El Drawer (Radix Dialog, ~16 KB gzip) se descarga la primera vez que se abre o al acercar el
// puntero a su botón, no con la página: así la portada y los listados caben en el presupuesto
// de JS (10-wpo §3). Mientras se descarga, el botón ya está pulsado y el drawer aparece al llegar.
const loadDrawer = () => import('@repo/ui/drawer').then((m) => m.Drawer);
const Drawer = dynamic(loadDrawer, { ssr: false });

/** Precarga el código del drawer (onPointerEnter/onFocus del botón que lo abre). */
export const preloadDrawer = () => void loadDrawer();

type LazyDrawerProps = Omit<ComponentProps<typeof Drawer>, 'trigger'>;

/** Drawer montado solo mientras está abierto; el foco vuelve al botón de `returnFocusRef`. */
export function LazyDrawer(props: LazyDrawerProps) {
  if (!props.open) return null;
  return <Drawer {...props} />;
}
