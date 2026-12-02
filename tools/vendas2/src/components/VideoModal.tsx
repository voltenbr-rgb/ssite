import { useEffect, useRef, useState } from 'react';
import { X } from '../lucide-react';
import { C } from '../cfg';
import { inlineVideo } from '../lib/inlineVideo';

/** Vídeo de apresentação em tela cheia, com som. */
export function VideoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    inlineVideo.current?.pause();
    videoRef.current?.play().catch(() => {});

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={C.method?.videoLabel || 'Vídeo de apresentação'}
      onClick={onClose}
      className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative w-[min(360px,calc((100svh-6rem)*9/16))]"
      >
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="Fechar vídeo"
          className="absolute -top-12 right-0 grid h-10 w-10 place-items-center rounded-full border border-line-2 bg-panel text-ink transition-colors hover:border-accent"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-line-2 bg-black shadow-2xl shadow-black/60">
          <img
            src={C.method?.poster}
            alt=""
            width={720}
            height={1280}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <video
            ref={videoRef}
            src={C.method?.video}
            controls
            autoPlay
            playsInline
            onPlaying={() => setPlaying(true)}
            onError={() => setFailed(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              playing && !failed ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
