export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Modern gradient background */}
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      
      {/* Circle with gradient */}
      <circle cx="50" cy="50" r="45" fill="url(#logoGradient)" />
      
      {/* Stylized "B" letter */}
      <path
        d="M30 30 L30 70 L55 70 C65 70 70 65 70 55 C70 50 65 45 55 45 C65 45 70 40 70 35 C70 25 65 30 55 30 L30 30 Z M40 40 L55 40 C58 40 60 38 60 35 C60 32 58 30 55 30 L40 30 L40 40 Z M40 50 L55 50 C60 50 62 52 62 55 C62 58 60 60 55 60 L40 60 L40 50 Z"
        fill="white"
      />
      
      {/* Checkmark integrated */}
      <path
        d="M58 65 L65 72 L78 55"
        stroke="#22C55E"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
