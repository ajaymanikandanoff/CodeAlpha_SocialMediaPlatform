export function emitPostChange() {
  window.dispatchEvent(new CustomEvent('verve:post-change'));
}

export function cx(...classes: unknown[]) {
  return classes.filter(Boolean).map(String).join(' ');
}

export function timeAgo(date: string | Date | undefined): string {
  if (!date) return '';
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (Number.isNaN(seconds)) return '';
  if (seconds < 60) return 'just now';
  const units: [number, string][] = [
    [31536000, 'y'],
    [2592000, 'mo'],
    [604800, 'w'],
    [86400, 'd'],
    [3600, 'h'],
    [60, 'm'],
  ];
  for (const [size, label] of units) {
    if (seconds >= size) return `${Math.floor(seconds / size)}${label}`;
  }
  return 'just now';
}

export function fullDate(date: string | Date | undefined): string {
  if (!date) return '';
  return new Date(date).toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function compactNumber(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}m`;
  if (value >= 1000) return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  return String(value);
}

export function highlightHashtags(text: string) {
  return text.split(/(#[\p{L}\p{N}_]+)/gu).map((part, index) =>
    part.startsWith('#') ? (
      <a
        key={index}
        href={`/hashtag/${part.slice(1)}`}
        onClick={(event) => event.preventDefault()}
        className="font-semibold text-brand-500 hover:text-brand-400 dark:text-brand-400"
      >
        {part}
      </a>
    ) : (
      <span key={index}>{part}</span>
    )
  );
}
