import type { JSX } from 'react';
import type { ResponsiveImage } from '../../content/chapters';
import { Polaroid } from '../album/Polaroid';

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
      className={`grid grid-cols-2 gap-4 sm:gap-6 ${places.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}
    >
      {places.map((place, index) => {
        const isSelected = place.id === activePlaceId;
        const tilt = tilts ? parseFloat(tilts[index % tilts.length]) : index % 2 === 0 ? -2 : 2.5;
        return (
          <Polaroid
            key={place.id}
            image={place.image}
            alt={place.imageAlt}
            caption={place.captionTitle}
            detail={place.captionDetail}
            tilt={tilt}
            tape={index % 3 === 0 ? 'green' : index % 3 === 1 ? 'yellow' : 'pink'}
            selected={isSelected}
            dropGroup={places[0]?.id}
          />
        );
      })}
    </div>
  );
}
