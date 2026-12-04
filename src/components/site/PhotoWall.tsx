'use client';

import Image from 'next/image';
import { useMemo, useState, type CSSProperties } from 'react';
import { PhotoViewer, usePhotoViewer, type ViewerPhoto } from './PhotoViewer';

export type WallPhoto = ViewerPhoto & {
  shape: 'wide' | 'tall' | 'square';
  group?: string;
  groupLabel?: string;
};

/** The About page photo wall with optional event filter tabs and full-screen lightbox viewer. */
export function PhotoWall({ photos, label }: { photos: WallPhoto[]; label: string }) {
  const groups = useMemo(() => {
    const map = new Map<string, { id: string; label: string; count: number }>();
    for (const item of photos) {
      if (!item.group) continue;
      const existing = map.get(item.group);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.group, { id: item.group, label: item.groupLabel ?? item.group, count: 1 });
      }
    }
    return Array.from(map.values());
  }, [photos]);

  const [activeGroup, setActiveGroup] = useState<string>('all');

  const visiblePhotos = useMemo(
    () => (activeGroup === 'all' ? photos : photos.filter((item) => item.group === activeGroup)),
    [photos, activeGroup],
  );

  const viewer = usePhotoViewer(visiblePhotos.length);

  return (
    <>
      {groups.length > 1 && (
        <div className="gallery-filters" role="group" aria-label="Filter gallery by event">
          <button
            type="button"
            className="gallery-filter-btn"
            aria-pressed={activeGroup === 'all'}
            onClick={() => setActiveGroup('all')}
          >
            All ({photos.length})
          </button>
          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              className="gallery-filter-btn"
              aria-pressed={activeGroup === group.id}
              onClick={() => setActiveGroup(group.id)}
            >
              {group.label} ({group.count})
            </button>
          ))}
        </div>
      )}
      <div className="photo-wall" data-reveal="steps">
        {visiblePhotos.map((item, index) => (
          <figure key={item.src} className={`wall-${item.shape}`} style={{ '--i': index } as CSSProperties}>
            <button
              type="button"
              className="wall-photo select-none"
              onClick={(event) => viewer.open(index, event.currentTarget)}
              aria-label={`Open photo ${index + 1} of ${visiblePhotos.length}: ${item.alt}`}
            >
              <Image src={item.src} alt={item.alt} fill sizes="(min-width: 1024px) 33vw, 50vw" />
            </button>
          </figure>
        ))}
      </div>
      <PhotoViewer photos={visiblePhotos} index={viewer.index} label={label} onClose={viewer.close} onStep={viewer.step} />
    </>
  );
}
