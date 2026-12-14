import Link from "next/link";
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 group">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-ink dark:bg-orange overflow-hidden">
        <span className="absolute h-2.5 w-2.5 rounded-full bg-lime top-2" />
        <svg viewBox="0 0 24 24" className="absolute bottom-1.5 w-5 h-3" fill="none">
          <path d="M4 16c0-2 1.3-3.3 3-3.3.9 0 1.4.5 1.1 1.1s.2 1.1 1.1 1.1C10.8 14.9 12 13.6 12 12.4"
            stroke="#FF6B35" strokeWidth="2.2" strokeLinecap="round"/>
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-lg font-semibold tracking-tight">
          Ish<span className="text-orange">Bot</span>
        </span>
      )}
    </Link>
  );
}
