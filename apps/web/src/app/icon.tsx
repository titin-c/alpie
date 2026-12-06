import { brand } from '@repo/brand/brand';
import { SoccerBallIcon } from '@phosphor-icons/react/dist/ssr/SoccerBall';
import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

// Favicon (06 §6): icono soccer-ball de Phosphor (MIT), grosor Light, en la tinta de la marca.
export default function Icon() {
  return new ImageResponse(
    <SoccerBallIcon size={32} weight="light" color={brand.faviconColor} />,
    size,
  );
}
