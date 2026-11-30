import { Link } from 'react-router-dom'

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex min-h-12 items-center gap-2" aria-label="FARMCONNECT AI home">
      <svg width="42" height="42" viewBox="0 0 42 42" role="img" aria-label="FARMCONNECT leaf and field logo">
        <rect width="42" height="42" rx="12" fill="#14532D"/>
        <path d="M12 29V18c0-7 5-11 12-11 1 8-3 13-12 14" fill="#4ADE80"/>
        <path d="M12 29c4-7 9-11 17-15M13 29h19M17 25l3 4M22 21l3 6M27 17l3 5" fill="none" stroke="#FAF8F3" strokeWidth="1.8" strokeLinecap="round"/>
        <circle cx="29" cy="12" r="2" fill="#22C55E"/>
      </svg>
      {!compact && <span className="text-lg font-bold tracking-tight text-forest">FARMCONNECT <span className="text-leaf">AI</span></span>}
    </Link>
  )
}
