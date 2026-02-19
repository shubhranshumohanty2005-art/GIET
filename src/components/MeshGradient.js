'use client';

export default function MeshGradient() {
  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      overflow: 'hidden',
      zIndex: 0,
    }}>
      <div
        className="mesh-gradient-bg"
        style={{
          position: 'absolute',
          inset: 0,
          background: `
            radial-gradient(at 0% 0%, rgba(255, 107, 107, 0.5) 0px, transparent 50%),
            radial-gradient(at 50% 0%, rgba(78, 205, 196, 0.5) 0px, transparent 50%),
            radial-gradient(at 100% 0%, rgba(69, 183, 209, 0.5) 0px, transparent 50%),
            radial-gradient(at 0% 50%, rgba(247, 220, 111, 0.5) 0px, transparent 50%),
            radial-gradient(at 100% 50%, rgba(149, 225, 211, 0.5) 0px, transparent 50%),
            radial-gradient(at 0% 100%, rgba(163, 228, 215, 0.5) 0px, transparent 50%),
            radial-gradient(at 50% 100%, rgba(255, 107, 129, 0.5) 0px, transparent 50%),
            radial-gradient(at 100% 100%, rgba(196, 113, 237, 0.5) 0px, transparent 50%)
          `,
          backgroundColor: '#1a1a2e',
        }}
      />
    </div>
  );
}
