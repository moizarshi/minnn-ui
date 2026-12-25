import { useEffect, useRef } from 'react';
import gsap from 'gsap';
// countLoader() is the function from the HTML tab

export function FlagLoader({ onLift }) {
  const root = useRef(null);
  useEffect(() => countLoader(root.current, { onLift }), []);   // returns its own cleanup
  return <div ref={root} className="count-loader" role="status" aria-label="Loading" />;
}
