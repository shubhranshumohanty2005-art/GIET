'use client';

import { useEffect, useRef } from 'react';

export default function SplineBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Remove "Built with Spline" watermark via MutationObserver
    const observer = new MutationObserver(() => {
      const container = containerRef.current;
      if (!container) return;

      // Target watermark elements
      const logos = container.querySelectorAll('a[href*="spline.design"], [class*="logo"], [id*="logo"]');
      logos.forEach(el => { el.style.display = 'none'; });

      // Attempt to reach inside iframe (works if same-origin)
      const iframe = container.querySelector('iframe');
      if (iframe) {
        try {
          const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
          if (iframeDoc) {
            const watermarks = iframeDoc.querySelectorAll('a[href*="spline.design"], [class*="logo"], [id*="logo"]');
            watermarks.forEach(el => { el.style.display = 'none'; });
          }
        } catch (e) {
          // Cross-origin — handled by CSS overlay strips
        }
      }
    });

    observer.observe(containerRef.current, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        ref={containerRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        <iframe
          src="https://my.spline.design/particleaibrain-Q0S784Dw19xN6BFuxFUvdy5a/"
          frameBorder="0"
          width="100%"
          height="100%"
          style={{
            border: 'none',
            pointerEvents: 'none',
          }}
          title="Spline Background"
          loading="lazy"
        />

        {/* Bottom strip — covers bottom watermark */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            height: '60px',
            background: 'linear-gradient(to bottom, transparent, var(--bg-primary, #0a0a1a))',
            zIndex: 2,
            pointerEvents: 'none',
          }}
        />

        {/* Bottom-right corner block — covers "Built with Spline" badge */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: '220px',
            height: '50px',
            background: 'var(--bg-primary, #0a0a1a)',
            zIndex: 3,
            pointerEvents: 'none',
            borderRadius: '8px 0 0 0',
          }}
        />
      </div>

      {/* Dark overlay for readability */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.3)',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />
    </>
  );
}
