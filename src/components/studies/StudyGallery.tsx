import type { CSSProperties, JSX } from 'react';
import type { ResponsiveImage } from '../../content/chapters';

export interface StudyPlace {
  readonly id: string;
  readonly image: ResponsiveImage;
  readonly imageAlt: string;
  readonly captionTitle: string;
  readonly captionDetail: string;
}

interface StudyGalleryProps {
  places: readonly StudyPlace[];
  activePlaceId: string;
  tilts?: readonly string[];
}

export function StudyGallery({ places, activePlaceId, tilts }: StudyGalleryProps): JSX.Element {
  return (
    <div
      className={`grid grid-cols-1 gap-6 ${places.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}
    >
      {places.map((place, index) => {
        const isSelected = place.id === activePlaceId;
        return (
          <figure
            key={place.id}
            data-selected={String(isSelected)}
            style={tilts ? ({ '--tilt': tilts[index % tilts.length] } as CSSProperties) : undefined}
            className={`postcard p-2.5 transition-colors duration-300 ${
              isSelected
                ? 'border-[var(--color-sienna)] bg-[var(--color-travertine)]/55'
                : 'border-[var(--color-rule)]'
            }`}
          >
            <div className="overflow-hidden">
              <img
                src={place.image.src}
                srcSet={place.image.srcSet}
                sizes={place.image.sizes}
                alt={place.imageAlt}
                className="codex-photo aspect-[3/4] w-full object-cover"
                loading="lazy"
              />
            </div>
            <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-rule-soft)] pt-2 font-sans text-[11px] tracking-[0.12em] uppercase text-[var(--color-ink-muted)]">
              <span className={isSelected ? 'text-[var(--color-sienna)]' : undefined}>
                {place.captionTitle}
              </span>
              <span>{place.captionDetail}</span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
