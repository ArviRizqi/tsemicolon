import type { SVGProps } from "react";

/** Ikon garis tipis, mewarisi warna teks (currentColor). Dekoratif: aria-hidden. */
function Base({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

type FilledProps = SVGProps<SVGSVGElement> & { filled?: boolean };

/** Gema: gelombang yang merambat keluar. `filled` mengisi titik pusat. */
export function EchoIcon({ filled, ...props }: FilledProps) {
  return (
    <Base {...props}>
      <circle cx="12" cy="12" r="2" fill={filled ? "currentColor" : "none"} />
      <path d="M7.5 7.5a6 6 0 0 0 0 9M16.5 7.5a6 6 0 0 1 0 9M4.5 4.5a10 10 0 0 0 0 15M19.5 4.5a10 10 0 0 1 0 15" />
    </Base>
  );
}

export function BookmarkIcon({ filled, ...props }: FilledProps) {
  return (
    <Base {...props}>
      <path d="M6 3h12v18l-6-4-6 4z" fill={filled ? "currentColor" : "none"} />
    </Base>
  );
}

export function CommentIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <path d="M4 5h16v11H9l-5 4z" />
    </Base>
  );
}

export function ShareIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <path d="M12 15V4M7 8l5-5 5 5M5 13v7h14v-7" />
    </Base>
  );
}

export function ChevronLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <path d="M15 6l-6 6 6 6" />
    </Base>
  );
}

export function SunIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Base>
  );
}

export function MoonIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
    </Base>
  );
}
