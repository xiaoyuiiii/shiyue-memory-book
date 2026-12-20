interface OrnamentProps {
  className?: string
}

/** A small engraved sunburst, used as the recurring book emblem. */
export function Sunburst({ className }: OrnamentProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <circle cx="32" cy="32" r="6.2" />
        <circle cx="32" cy="32" r="2.1" fill="currentColor" stroke="none" />
        <path d="M32 5v12M32 47v12M5 32h12M47 32h12" />
        <path d="M12.9 12.9l8.5 8.5M42.6 42.6l8.5 8.5M51.1 12.9l-8.5 8.5M21.4 42.6l-8.5 8.5" />
        <path d="M18.4 8.2l5.3 10.7M45.6 55.8l-5.3-10.7M55.8 18.4L45.1 23.7M8.2 45.6l10.7-5.3" opacity=".72" />
        <path d="M45.6 8.2l-5.3 10.7M18.4 55.8l5.3-10.7M8.2 18.4l10.7 5.3M55.8 45.6L45.1 40.3" opacity=".72" />
      </g>
    </svg>
  )
}

/** Delicate divider: a hairline on each side of a small four-point star. */
export function Flourish({ className }: OrnamentProps) {
  return (
    <svg className={className} viewBox="0 0 180 18" fill="none" aria-hidden="true">
      <path d="M2 9h62M116 9h62" stroke="currentColor" strokeWidth="1" opacity=".55" />
      <path d="M90 1.5c1.4 5.2 3.8 7.6 9 7.5-5.2-.1-7.6 2.3-9 7.5-1.4-5.2-3.8-7.6-9-7.5 5.2.1 7.6-2.3 9-7.5Z" fill="currentColor" />
      <circle cx="74" cy="9" r="1.5" fill="currentColor" opacity=".8" />
      <circle cx="106" cy="9" r="1.5" fill="currentColor" opacity=".8" />
    </svg>
  )
}

/** A tiny sprig drawn in one line, used on empty pages. */
export function Sprig({ className }: OrnamentProps) {
  return (
    <svg className={className} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M26 98c22-16 37-38 47-70" />
        <path d="M45 78c-14-1-22-8-24-22 14 2 23 10 24 22Z" />
        <path d="M58 57c13-2 21-10 23-24-14 3-21 11-23 24Z" />
        <path d="M36 86c12 1 21-4 28-15-13-1-22 4-28 15Z" />
        <path d="M67 43c-10-4-15-12-14-25 10 6 15 14 14 25Z" />
        <path d="M78 32c5-2 9-6 11-11" />
      </g>
    </svg>
  )
}

/** Little organic corner flourish for cover borders. */
export function CornerFlourish({ className }: OrnamentProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M3 30V11c0-5 3-8 8-8h19" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M9 26V13c0-3 1-4 4-4h13" stroke="currentColor" strokeWidth=".9" strokeLinecap="round" opacity=".7" />
      <path d="M12 12c7 1 11 4 14 11-7-1-12-4-14-11Z" fill="currentColor" opacity=".9" />
      <circle cx="10" cy="10" r="1.6" fill="currentColor" />
    </svg>
  )
}
