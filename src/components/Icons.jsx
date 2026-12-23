export function HeartIcon({ filled = true, ...props }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <path
        d="M12 21.1l-1.5-1.35C5.4 15.1 2 12.05 2 8.35 2 5.3 4.4 2.9 7.45 2.9c1.73 0 3.4.8 4.55 2.07A6.05 6.05 0 0 1 16.55 2.9C19.6 2.9 22 5.3 22 8.35c0 3.7-3.4 6.75-8.5 11.4L12 21.1z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 1.8}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SparkleIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <path
        d="M12 1.6c.72 5.42 2.94 7.64 8.36 8.36v.08c-5.42.72-7.64 2.94-8.36 8.36h-.08c-.72-5.42-2.94-7.64-8.36-8.36v-.08C9.06 9.24 11.28 7.02 12 1.6h.08z"
        fill="currentColor"
      />
      <path
        d="M19.4 15.6c.28 2.1 1.14 2.96 3.24 3.24v.04c-2.1.28-2.96 1.14-3.24 3.24h-.04c-.28-2.1-1.14-2.96-3.24-3.24v-.04c2.1-.28 2.96-1.14 3.24-3.24h.04z"
        fill="currentColor"
        opacity=".85"
      />
    </svg>
  );
}

export function ArrowLeftIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" {...props}>
      <path d="M14.5 5.5L8 12l6.5 6.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowRightIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" {...props}>
      <path d="M9.5 5.5L16 12l-6.5 6.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MusicNoteIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <path
        d="M9 18.2V6.4c0-.55.38-1.03.92-1.15l8.2-1.8c.7-.15 1.38.38 1.38 1.1v11.05"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cx="6.6" cy="18.3" rx="2.6" ry="2.25" fill="currentColor" />
      <ellipse cx="16.9" cy="15.7" rx="2.6" ry="2.25" fill="currentColor" />
    </svg>
  );
}

export function PlayIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <path d="M8 5.4v13.2c0 .8.88 1.28 1.55.85l10.1-6.6a1 1 0 0 0 0-1.7L9.55 4.55C8.88 4.12 8 4.6 8 5.4z" fill="currentColor" />
    </svg>
  );
}

export function PauseIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <rect x="6.4" y="4.8" width="4" height="14.4" rx="1.6" fill="currentColor" />
      <rect x="13.6" y="4.8" width="4" height="14.4" rx="1.6" fill="currentColor" />
    </svg>
  );
}

export function PencilIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" {...props}>
      <path
        d="M4.5 19.5l4.1-1 10-10a2.05 2.05 0 0 0 0-2.9l-.2-.2a2.05 2.05 0 0 0-2.9 0l-10 10-1 4.1z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M13.8 7l3.2 3.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function QuillIcon(props) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" {...props}>
      <path
        d="M39.5 7.5c-10 .6-19.2 4.3-24.4 10.2-3.7 4.2-5 9.3-4 13.9 1.4-4.7 4.4-8.2 8.6-10.1-1.4 1.8-2.3 3.9-2.7 6.2 2.6-3.7 6-6 10.2-7.3-2.3 2.4-3.7 5.1-4.2 8.1 2.6-3.5 6.1-5.7 10.5-6.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12.5 39.5c4.6-1.3 8.3-4.2 10.8-8.4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
