'use client';

import { useCallback, useEffect, useRef } from 'react';

type Props = { kind: 'folio' | 'anatomy'; name: string; title: string; locale: 'vi' | 'en' };

/** Illustrations run in an opaque-origin sandbox; messages contain no user data. */
export function IllustrationFrame({ kind, name, title, locale }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const sync = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: 'game9k:language', language: locale }, '*');
    if (kind === 'folio') frame.current?.contentWindow?.postMessage({ type: 'game9k:folio:measure' }, '*');
  }, [locale, kind]);
  useEffect(() => {
    sync();
    if (kind !== 'folio') return;
    const resize = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.data?.folio !== name || typeof event.data.h !== 'number' || !Number.isFinite(event.data.h)) return;
      frame.current.style.height = `${Math.max(300, Math.min(1800, Math.ceil(event.data.h)))}px`;
    };
    window.addEventListener('message', resize);
    return () => window.removeEventListener('message', resize);
  }, [kind, name, sync]);
  return <iframe ref={frame} className={`illustration-frame illustration-frame--${kind}`} src={`/${kind}/${name}.html`} title={title} loading="lazy" sandbox="allow-scripts" referrerPolicy="no-referrer" onLoad={sync} />;
}
