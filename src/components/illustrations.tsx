// Original flat illustrations standing in for the reference site's stock artwork.
// Swap for licensed images at any time; each is used in one place.

export function HeroBuilder({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 380" className={className} role="img" aria-label="Cartoon builder with a bucket and trowel behind a brick wall">
      {/* body */}
      <rect x="140" y="160" width="120" height="150" rx="28" fill="#2f6fd0" />
      <path d="M150 190h100v120H150z" fill="#f26b1d" />
      <rect x="165" y="185" width="12" height="60" rx="5" fill="#d9560f" />
      <rect x="223" y="185" width="12" height="60" rx="5" fill="#d9560f" />
      <rect x="180" y="225" width="40" height="30" rx="4" fill="#d9560f" />
      {/* arms */}
      <path d="M145 185 Q95 205 92 160" stroke="#2f6fd0" strokeWidth="30" fill="none" strokeLinecap="round" />
      <path d="M255 185 Q305 200 310 150" stroke="#2f6fd0" strokeWidth="30" fill="none" strokeLinecap="round" />
      <circle cx="92" cy="150" r="17" fill="#f5c39a" />
      <circle cx="310" cy="142" r="17" fill="#f5c39a" />
      {/* bucket */}
      <path d="M50 150h80l-10 70H60z" fill="#b8c2cc" stroke="#7b8792" strokeWidth="3" />
      <ellipse cx="90" cy="150" rx="40" ry="9" fill="#6b7178" />
      <path d="M52 150 Q90 95 128 150" fill="none" stroke="#7b8792" strokeWidth="3" />
      {/* trowel */}
      <rect x="306" y="110" width="8" height="34" rx="3" fill="#8a5a2b" />
      <path d="M300 112 L350 40 L360 70 Z" fill="#c9d1d8" stroke="#8b96a0" strokeWidth="2" />
      {/* head */}
      <rect x="187" y="140" width="26" height="24" fill="#f5c39a" />
      <circle cx="200" cy="112" r="40" fill="#f5c39a" />
      <circle cx="186" cy="110" r="4.5" fill="#333" />
      <circle cx="214" cy="110" r="4.5" fill="#333" />
      <path d="M184 128 Q200 142 216 128" stroke="#a0522d" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* hard hat */}
      <path d="M156 100 Q160 52 200 50 Q240 52 244 100 Z" fill="#f7931e" />
      <rect x="148" y="94" width="104" height="12" rx="6" fill="#e07d0c" />
      <rect x="194" y="52" width="12" height="44" rx="4" fill="#ffb347" />
      {/* brick wall */}
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3, 4].map((col) => {
          const offset = row % 2 ? 30 : 0;
          const x = 40 + col * 66 + offset - (row % 2 ? 0 : 0);
          if (x > 330) return null;
          return <rect key={`${row}-${col}`} x={x} y={262 + row * 32} width="60" height="27" rx="3" fill="#f26b1d" stroke="#c4500f" strokeWidth="2" />;
        }),
      )}
      <rect x="30" y="356" width="340" height="10" rx="5" fill="#6b7178" opacity=".5" />
    </svg>
  );
}

export function LaptopScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 320" className={className} role="img" aria-label="Laptop on a desk showing a job posting form">
      <defs>
        <linearGradient id="desk" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#c8915b" />
          <stop offset="1" stopColor="#8b5a2b" />
        </linearGradient>
        <linearGradient id="wall" x1="0" x2="1">
          <stop offset="0" stopColor="#dfe9f6" />
          <stop offset="1" stopColor="#f4f8fd" />
        </linearGradient>
      </defs>
      <rect width="480" height="320" fill="url(#wall)" />
      <rect y="220" width="480" height="100" fill="url(#desk)" />
      <rect x="120" y="70" width="240" height="150" rx="8" fill="#2b2f36" />
      <rect x="130" y="80" width="220" height="130" rx="3" fill="#fff" />
      <rect x="130" y="80" width="220" height="18" fill="#3d87eb" />
      <rect x="145" y="110" width="120" height="8" rx="3" fill="#cfd8e3" />
      <rect x="145" y="126" width="190" height="14" rx="3" fill="#eef2f7" stroke="#cfd8e3" />
      <rect x="145" y="148" width="190" height="14" rx="3" fill="#eef2f7" stroke="#cfd8e3" />
      <rect x="145" y="170" width="190" height="20" rx="3" fill="#eef2f7" stroke="#cfd8e3" />
      <rect x="290" y="194" width="45" height="10" rx="2" fill="#3d87eb" />
      <path d="M95 220h290l20 14H75z" fill="#c4c9d0" />
      <rect x="380" y="180" width="40" height="40" rx="6" fill="#fff" stroke="#ddd" />
      <path d="M420 190q14 0 14 10t-14 10" fill="none" stroke="#ddd" strokeWidth="4" />
      <rect x="40" y="200" width="60" height="20" rx="3" fill="#3d87eb" opacity=".8" />
      <rect x="45" y="186" width="55" height="14" rx="3" fill="#f39e2b" opacity=".85" />
    </svg>
  );
}

export function TradesmanScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 320" className={className} role="img" aria-label="Tradesman laying bricks on a building site">
      <rect width="480" height="320" fill="#cfe4fb" />
      <rect y="250" width="480" height="70" fill="#a9b4bf" />
      {Array.from({ length: 6 }).map((_, r) =>
        Array.from({ length: 6 }).map((__, c) => (
          <rect key={`${r}${c}`} x={250 + c * 38 + (r % 2 ? 19 : 0)} y={110 + r * 24} width="34" height="20" fill="#b5532a" stroke="#8e3f1e" />
        )),
      )}
      <circle cx="160" cy="105" r="30" fill="#e9b48a" />
      <path d="M126 98q4-40 34-40t34 40z" fill="#f7d117" />
      <rect x="120" y="94" width="80" height="9" rx="4" fill="#d8b30a" />
      <path d="M110 140q50-15 100 0v110H110z" fill="#f26b1d" />
      <rect x="128" y="150" width="64" height="8" fill="#e6f03c" />
      <rect x="128" y="200" width="64" height="8" fill="#e6f03c" />
      <path d="M205 160 L255 185" stroke="#f26b1d" strokeWidth="24" strokeLinecap="round" />
      <circle cx="262" cy="188" r="12" fill="#2b2f36" />
      <rect x="40" y="215" width="70" height="35" rx="4" fill="#6b7178" />
    </svg>
  );
}
