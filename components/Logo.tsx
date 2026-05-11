import Link from "next/link";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  href?: string;
}

export default function Logo({ size = "md", href = "/" }: LogoProps) {
  const dim =
    size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const text =
    size === "sm"
      ? "text-base"
      : size === "lg"
        ? "text-2xl"
        : "text-lg";

  const inner = (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`${dim} relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-mint-500 text-white shadow-sm shadow-brand-600/30`}
        aria-hidden
      >
        <svg
          viewBox="0 0 24 24"
          className="h-3/5 w-3/5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 4h11a3 3 0 0 1 3 3v13l-4-2-4 2-4-2-4 2V6a2 2 0 0 1 2-2Z" />
          <path d="M9 9h7" />
          <path d="M9 13h4" />
        </svg>
      </span>
      <span
        className={`${text} font-semibold tracking-tight text-slate-900 dark:text-slate-50`}
      >
        Scenara
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} className="inline-flex items-center">
      {inner}
    </Link>
  );
}
