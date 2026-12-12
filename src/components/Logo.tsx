export function LogoMark({ size = 46, filled = false }: { size?: number; filled?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <circle cx="50" cy="50" r="45" fill={filled ? "#0F2B22" : "none"} stroke="#D4AF5A" strokeWidth="2.6" />
      <g stroke="#D4AF5A" strokeWidth="2.8" strokeLinecap="round">
        <line x1="50" y1="11" x2="50" y2="20" /><line x1="89" y1="50" x2="80" y2="50" />
        <line x1="50" y1="89" x2="50" y2="80" /><line x1="11" y1="50" x2="20" y2="50" />
      </g>
      <g stroke="#D4AF5A" strokeWidth="1.8" strokeLinecap="round">
        <line x1="69" y1="17" x2="71" y2="13" /><line x1="83" y1="31" x2="87" y2="29" />
        <line x1="83" y1="69" x2="87" y2="71" /><line x1="69" y1="83" x2="71" y2="87" />
        <line x1="31" y1="83" x2="29" y2="87" /><line x1="17" y1="69" x2="13" y2="71" />
        <line x1="17" y1="31" x2="13" y2="29" /><line x1="31" y1="17" x2="29" y2="13" />
      </g>
      <polygon points="50,50 74,24 63,46" fill="#3DBE4A" />
      <polygon points="50,50 62,53 71,76" fill="#0A2418" stroke="#D4AF5A" strokeWidth="1" />
    </svg>
  );
}
