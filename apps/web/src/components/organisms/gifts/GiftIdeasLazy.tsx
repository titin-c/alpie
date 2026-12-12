'use client';

import dynamic from 'next/dynamic';

/** GiftIdeas en su propio trozo de JS: /guias/[slug]/ también pinta guías y listas (ronda 6). */
export const GiftIdeasLazy = dynamic(() => import('./GiftIdeas').then((m) => m.GiftIdeas));
