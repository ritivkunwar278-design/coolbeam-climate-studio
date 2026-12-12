export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <circle cx="32" cy="26" r="9" className="fill-teal-glow" />
      <path
        d="M14 46h36M20 54h24"
        className="stroke-primary-foreground"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
