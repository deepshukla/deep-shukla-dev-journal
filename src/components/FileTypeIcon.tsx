import type { FileIconKind } from '../types/workspace';

interface FileTypeIconProps {
  kind: FileIconKind;
  className?: string;
}

export function FileTypeIcon({ kind, className = 'h-4 w-4 shrink-0' }: FileTypeIconProps) {
  switch (kind) {
    case 'kotlin':
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path d="M2.5 2.5H13.5L8 8L13.5 13.5H2.5V2.5Z" fill="#7F52FF" />
          <path d="M2.5 2.5H8.5L2.5 8.5V2.5Z" fill="#B125EA" />
        </svg>
      );
    case 'kts':
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path d="M2.5 2.5H13.5L8 8L13.5 13.5H2.5V2.5Z" fill="#E44857" />
          <path d="M2.5 2.5H8.5L2.5 8.5V2.5Z" fill="#7F52FF" />
        </svg>
      );
    case 'markdown':
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <rect
            x="1.5"
            y="3"
            width="13"
            height="10"
            rx="1.75"
            stroke="#3574F0"
            strokeWidth="1.25"
            className="dark:stroke-[#6B9BFA]"
          />
          <path
            d="M3.8 10.5V5.5L5.7 7.8L7.6 5.5V10.5M10.8 5.5V9.8M9.3 8.4L10.8 10L12.3 8.4"
            stroke="#3574F0"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="dark:stroke-[#6B9BFA]"
          />
        </svg>
      );
    case 'xml':
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path
            d="M5.5 4.25L2 8L5.5 11.75M10.5 4.25L14 8L10.5 11.75M8.9 3.5L7.1 12.5"
            stroke="#D97706"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="dark:stroke-[#F0B449]"
          />
        </svg>
      );
    case 'folder':
    default:
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path
            d="M2 4.25C2 3.56 2.56 3 3.25 3H6.15C6.52 3 6.87 3.16 7.11 3.44L7.85 4.3H12.75C13.44 4.3 14 4.86 14 5.55V11.75C14 12.44 13.44 13 12.75 13H3.25C2.56 13 2 12.44 2 11.75V4.25Z"
            fill="#818794"
            fillOpacity="0.22"
            stroke="#6E7480"
            strokeWidth="1.15"
            className="dark:fill-[#868A91]/25 dark:stroke-[#9DA0A8]"
          />
        </svg>
      );
  }
}
