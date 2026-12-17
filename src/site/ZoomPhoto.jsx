import { useRef } from 'react';

// Product photo that magnifies under the mouse: the spot being pointed at stays
// under the pointer, so the surface can be looked at as if it were in hand.
// Pressing it opens the full screen viewer (on phones, pinch to zoom there).
export default function ZoomPhoto({ photo, onOpen, vtName }) {
  const ref = useRef(null);
  const follow = (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--zx', `${((e.clientX - box.left) / box.width) * 100}%`);
    ref.current.style.setProperty('--zy', `${((e.clientY - box.top) / box.height) * 100}%`);
  };
  return (
    <button ref={ref} type="button" className="il-zoom" onClick={onOpen} onPointerEnter={follow} onPointerMove={follow} aria-label={`View ${photo.alt} full screen`}>
      {/* key: another photo remounts and fades in (.ih-swap) */}
      <img
        key={photo.src}
        className="ih-swap"
        src={photo.src}
        srcSet={photo.srcSet}
        sizes="(max-width: 1023px) 100vw, 60vw"
        alt={photo.alt}
        width="1200"
        height="960"
        fetchPriority="high"
        style={vtName ? { viewTransitionName: vtName } : undefined}
      />
    </button>
  );
}
