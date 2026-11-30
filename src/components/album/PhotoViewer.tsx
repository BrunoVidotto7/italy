import { useEffect, useRef, type JSX } from 'react';
import type { ResponsiveImage } from '../../content/chapters';
import { activeLenis } from '../../hooks/useSmoothScroll';

export interface PhotoViewerProps {
  readonly image: ResponsiveImage;
  readonly alt: string;
  readonly caption: string;
  readonly detail?: string;
  readonly note?: string;
  readonly open: boolean;
  readonly onClose: () => void;
}

export function PhotoViewer({
  image,
  alt,
  caption,
  detail,
  note,
  open,
  onClose,
}: PhotoViewerProps): JSX.Element | null {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    const handleClose = (): void => onClose();
    const handleCancel = (event: Event): void => {
      event.preventDefault();
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
    };
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add('viewer-open');
      activeLenis.current?.stop();
      const blockScroll = (event: Event): void => {
        if (!(event.target as Element | null)?.closest?.('.photo-viewer__card')) {
          event.preventDefault();
          event.stopPropagation();
        }
      };
      window.addEventListener('wheel', blockScroll, { passive: false, capture: true });
      window.addEventListener('touchmove', blockScroll, { passive: false, capture: true });
      return () => {
        document.documentElement.classList.remove('viewer-open');
        activeLenis.current?.start();
        window.removeEventListener('wheel', blockScroll, true);
        window.removeEventListener('touchmove', blockScroll, true);
      };
    }
    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={`Foto grande: ${caption}`}
      data-lenis-prevent
      className="photo-viewer"
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar"
        className="photo-viewer__close btn-sketch"
      >
        ✕ Fechar
      </button>
      <div className="photo-viewer__card">
        <figure className="photo-viewer__figure">
          <img src={image.src} srcSet={image.srcSet} sizes="100vw" alt={alt} />
          <figcaption className="photo-viewer__text">
            <p className="font-hand photo-viewer__caption">{caption}</p>
            {detail ? <p className="photo-viewer__detail">{detail}</p> : null}
            {note ? <p className="photo-viewer__note">{note}</p> : null}
          </figcaption>
        </figure>
      </div>
    </dialog>
  );
}
