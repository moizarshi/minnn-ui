import { useEffect, useRef } from 'react';
import gsap from 'gsap';
// imageTrail() is the function from the HTML tab

export function ImageTrail({ images }) {
  const root = useRef(null);
  useEffect(() => imageTrail(root.current, { images }), [images]);   // returns its own cleanup
  return <section ref={root} className="image-trail" aria-label="Image trail" />;
}
