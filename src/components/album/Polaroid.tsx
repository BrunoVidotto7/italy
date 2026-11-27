import type { CSSProperties, JSX, ReactNode } from 'react';
import type { ResponsiveImage } from '../../content/chapters';

interface PolaroidProps {
  readonly image: ResponsiveImage;
  readonly alt: string;
  readonly caption: string;
  readonly detail?: string;
  readonly tilt?: number;
  readonly tape?: 'yellow' | 'green' | 'pink';
  readonly size?: 'sm' | 'md' | 'lg';
  readonly selected?: boolean;
  readonly className?: string;
  readonly dropGroup?: string;
  readonly children?: ReactNode;
  readonly as?: 'figure' | 'div';
}

export function Polaroid({
  image,
  alt,
  caption,
  detail,
  tilt = 0,
  tape = 'yellow',
  size = 'md',
  selected,
  className = '',
  dropGroup,
  children,
  as,
}: PolaroidProps): JSX.Element {
  const Tag = as === 'div' ? 'div' : 'figure';
  const Caption = as === 'div' ? 'span' : 'figcaption';
  return (
    <Tag
      className={`polaroid polaroid--${size} js-photo-drop ${className}`}
      data-drop-group={dropGroup}
      data-selected={selected ? 'true' : undefined}
      style={{ '--tilt': `${tilt}deg` } as CSSProperties}
    >
      <span aria-hidden="true" className={`tape tape--${tape}`} />
      <img src={image.src} srcSet={image.srcSet} sizes={image.sizes} alt={alt} loading="lazy" />
      <Caption>
        <span className="font-hand polaroid__caption">{caption}</span>
        {detail ? <span className="polaroid__detail">{detail}</span> : null}
      </Caption>
      {children}
    </Tag>
  );
}
