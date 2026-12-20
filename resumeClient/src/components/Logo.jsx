// Original mark: a page with a folded corner and a spark.
export default function Logo({ size = 28, withText = true }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect x="6" y="3" width="20" height="26" rx="4" fill="var(--accent)" />
        <path d="M11 11h10M11 16h10M11 21h6" stroke="var(--accent-text)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="24.5" cy="23.5" r="5.5" fill="var(--bg)" />
        <path d="M24.5 19.8l1 2.7 2.7 1-2.7 1-1 2.7-1-2.7-2.7-1 2.7-1z" fill="var(--accent)" />
      </svg>
      {withText && <span className="logo-text serif">Resumind</span>}
    </span>
  )
}
