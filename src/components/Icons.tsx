import type { SVGProps } from 'react';
/** WhatsApp glyph drawn as an inline stroke icon to match the lucide set. */
export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" />
      <path d="M9 8.6c0 3.3 3 6.4 6.4 6.4l1.1-1.4-2-1.1-.9.8a4.6 4.6 0 0 1-2.9-2.9l.8-.9-1.1-2z" />
    </svg>
  );
}
