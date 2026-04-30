export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Modern gradient background */}
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="50%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      
      {/* Rounded square with gradient */}
      <rect x="10" y="10" width="80" height="80" rx="24" fill="url(#logoGradient)" />
      
      {/* Coin/Money icon */}
      <circle cx="50" cy="50" r="28" fill="white" fillOpacity="0.2" />
      <circle cx="50" cy="50" r="22" fill="none" stroke="white" strokeWidth="3" />
      
      {/* Dollar/Currency symbol */}
      <text
        x="50"
        y="50"
        textAnchor="middle"
        dominantBaseline="central"
        fill="white"
        fontSize="32"
        fontWeight="bold"
        fontFamily="Arial, sans-serif"
        filter="url(#glow)"
      >
        $
      </text>
      
      {/* Small coins floating */}
      <circle cx="30" cy="30" r="6" fill="white" fillOpacity="0.5" />
      <circle cx="70" cy="30" r="5" fill="white" fillOpacity="0.4" />
      <circle cx="75" cy="65" r="4" fill="white" fillOpacity="0.3" />
    </svg>
  );
}
