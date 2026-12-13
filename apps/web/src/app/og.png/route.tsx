import { brand } from '@repo/brand/brand';
import { SoccerBallIcon } from '@phosphor-icons/react/dist/ssr/SoccerBall';
import { ImageResponse } from 'next/og';

/**
 * Imagen para compartir (03 §7.4; 15-seo M3, primera parte): 1200×630, generada por nosotros, nunca la
 * foto del feed ni de Amazon y nunca con precio. Por ahora una sola para toda la web, con la marca: la
 * plantilla por tipo de página con su título queda en docs/PENDIENTES.md. Negro de la marca (el mismo
 * valor que el favicon, que también se genera sin CSS) y texto blanco.
 */
export const dynamic = 'force-static';

const OG_IMAGE_SIZE = { width: 1200, height: 630 };

export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 32,
        background: brand.faviconColor,
        color: 'white',
      }}
    >
      <SoccerBallIcon size={120} weight="light" color="white" />
      <div style={{ fontSize: 80, fontWeight: 600 }}>{brand.name}</div>
    </div>,
    OG_IMAGE_SIZE,
  );
}
