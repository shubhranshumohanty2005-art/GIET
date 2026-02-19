'use client';

export default function PrismLight() {
  const rays = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    rotation: i * 30,
    color: ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3'][i % 7]
  }));

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      background: '#000',
      overflow: 'hidden',
      zIndex: 0,
    }}>
      <div style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {rays.map(ray => (
          <div
            key={ray.id}
            className="prism-ray"
            style={{
              position: 'absolute',
              width: '2px',
              height: '100%',
              transformOrigin: 'center',
              background: `linear-gradient(to bottom, ${ray.color} 0%, transparent 50%)`,
              transform: `rotate(${ray.rotation}deg)`,
              opacity: 0.6,
              filter: 'blur(2px)',
              animationDelay: `${ray.id * 0.2}s`,
            }}
          />
        ))}
        <div
          className="prism-core"
          style={{
            position: 'absolute',
            width: '256px',
            height: '256px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, white 0%, rgba(255,255,255,0.8) 20%, transparent 70%)',
            boxShadow: '0 0 100px 50px rgba(255,255,255,0.3)',
          }}
        />
      </div>
    </div>
  );
}
