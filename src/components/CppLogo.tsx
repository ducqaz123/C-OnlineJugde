interface CppLogoProps {
  size?: number;
  className?: string;
}

export function CppLogo({ size = 80, className = '' }: CppLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Pac-Man circle with mouth opening */}
      <path
        d="M 50 50 
           L 70 35
           A 28 28 0 1 1 70 65
           Z"
        fill="#5B9BD5"
        stroke="#2E5C8A"
        strokeWidth="2.5"
      />
      
      {/* First + symbol */}
      <g>
        <line x1="76" y1="44" x2="76" y2="56" stroke="#5B9BD5" strokeWidth="3" strokeLinecap="round" />
        <line x1="70" y1="50" x2="82" y2="50" stroke="#5B9BD5" strokeWidth="3" strokeLinecap="round" />
      </g>
      
      {/* Second + symbol */}
      <g>
        <line x1="88" y1="44" x2="88" y2="56" stroke="#5B9BD5" strokeWidth="3" strokeLinecap="round" />
        <line x1="82" y1="50" x2="94" y2="50" stroke="#5B9BD5" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}