import { useEffect, useRef } from 'react';
import gsap from 'gsap';
// boxReveal() is the function from the HTML tab

export function BoxReveal({ paragraphs }) {
  const root = useRef(null);
  useEffect(() => boxReveal(root.current), []);   // returns its own cleanup
  return (
    <section ref={root} className="box-reveal">
      <div className="mf-stick">
        <div className="mf-body">
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </div>
    </section>
  );
}
