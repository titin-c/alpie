'use client';

import { Copy } from '@phosphor-icons/react/dist/ssr/Copy';
import { Envelope } from '@phosphor-icons/react/dist/ssr/Envelope';
import { ShareNetwork } from '@phosphor-icons/react/dist/ssr/ShareNetwork';
import { WhatsappLogo } from '@phosphor-icons/react/dist/ssr/WhatsappLogo';
import { Button, ButtonContent, buttonClassName } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { IconButton } from '@repo/ui/icon-button';
import { useTranslations } from 'next-intl';
import { useId, useRef, useState } from 'react';
import { LazyDrawer, preloadDrawer } from '../organisms/LazyDrawer';

type SharePanelProps = {
  /** Título de lo que se comparte (ficha, colección…). */
  title: string;
  /** Zona para el identificador de analítica ("listing", "product"). */
  trackZone: string;
  /** Compartir también la búsqueda de la URL (comparador: `?ids=…`, sin `desde`). */
  withQuery?: boolean;
  /** Ruta que se comparte en lugar de la de la página (idea de la ruleta: su ficha). */
  path?: string;
};

/**
 * Compartir (CLAUDE.md: el botón se llama solo "Compartir"). En el móvil abre el menú del teléfono
 * (navigator.share); si no lo tiene, un drawer con el enlace, WhatsApp, correo y "Copiar enlace".
 * Se comparte la URL canónica de la página sin filtros (con `withQuery`, con su búsqueda).
 */
export function SharePanel({ title, trackZone, withQuery = false, path }: SharePanelProps) {
  const t = useTranslations('SharePanel');
  const tCommon = useTranslations('Common');
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('');
  const button = useRef<HTMLButtonElement>(null);
  const [url, setUrl] = useState('');
  const inputId = useId();

  const share = async () => {
    const query = new URLSearchParams(window.location.search);
    query.delete('desde');
    const search = withQuery && query.size > 0 ? `?${query.toString()}` : '';
    const pageUrl = path
      ? `${window.location.origin}${path}`
      : `${window.location.origin}${window.location.pathname}${search}`;
    setUrl(pageUrl);
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title, url: pageUrl });
        return;
      } catch (error) {
        // Cancelado por la persona: no es un error. Otro fallo: se abre el drawer.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    setStatus('');
    setOpen(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus(t('copied'));
    } catch (error) {
      console.error('No se ha podido copiar el enlace', error);
    }
  };

  return (
    <>
      <IconButton
        ref={button}
        label={t('share')}
        aria-haspopup="dialog"
        onPointerEnter={preloadDrawer}
        onFocus={preloadDrawer}
        onClick={share}
        data-track-id={`share-open:${trackZone}`}
      >
        <Icon icon={ShareNetwork} size="lg" />
      </IconButton>
      <LazyDrawer
        open={open}
        onOpenChange={setOpen}
        title={t('share')}
        closeLabel={tCommon('close')}
        returnFocusRef={button}
        footer={
          <Button
            variant="primary"
            onClick={copy}
            icon={<Icon icon={Copy} />}
            data-track-id={`share-copy:${trackZone}`}
          >
            {t('copy')}
          </Button>
        }
      >
        <p className="mt-0 mb-4 text-xs text-text-meta">{t('intro')}</p>
        <label htmlFor={inputId} className="mb-1 block text-sm font-semibold">
          {t('linkLabel')}
        </label>
        <input
          id={inputId}
          type="text"
          readOnly
          value={url}
          data-initial-focus
          onFocus={(e) => e.currentTarget.select()}
          className="min-h-control w-full rounded-field border border-border-control bg-background px-4 text-md font-light focus-control"
        />
        <p role="status" className="mt-2 mb-0 min-h-touch text-sm">
          {status}
        </p>
        <ul aria-label={t('sendBy')} className="m-0 flex list-none flex-wrap gap-2 p-0">
          <li>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(url)}`}
              target="_blank"
              rel="noopener"
              data-track-id={`share-whatsapp:${trackZone}`}
              className={buttonClassName({ variant: 'secondary', size: 'md' })}
            >
              <ButtonContent icon={<Icon icon={WhatsappLogo} />}>{t('whatsapp')}</ButtonContent>
              <span className="sr-only"> {tCommon('opensInNewTab')}</span>
            </a>
          </li>
          <li>
            <a
              href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}
              data-track-id={`share-email:${trackZone}`}
              className={buttonClassName({ variant: 'secondary', size: 'md' })}
            >
              <ButtonContent icon={<Icon icon={Envelope} />}>{t('email')}</ButtonContent>
            </a>
          </li>
        </ul>
      </LazyDrawer>
    </>
  );
}
