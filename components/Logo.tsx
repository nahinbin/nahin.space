// DEMO LOGO: placeholder until the real mark arrives. Swap the <svg> for yours.
// A single-stroke "N" drawn like a racing line, with an accent dot at the finish.

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M7 25V8.5c0-.9 1.1-1.4 1.8-.7l14.4 16.4c.7.7 1.8.2 1.8-.7V7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25" cy="7" r="1.6" fill="var(--color-accent)" />
    </svg>
  );
}
