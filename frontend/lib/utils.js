export const CATEGORIES = ['Relationships', 'Work', 'School', 'Life', 'Funny'];
export const PENS = ['biro', 'marker', 'lipstick', 'pencil'];
export const MAX_CONFESSION_LENGTH = 500;
export const MAX_BIO_LENGTH = 200;

const UNITS = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

// "3 hours ago"
export function timeAgo(iso) {
  const seconds = Math.max(0, (Date.now() - new Date(iso)) / 1000);
  const [unit, size] = UNITS.find(([, length]) => seconds >= length) ?? [];
  if (!unit) return 'just now';
  return new Intl.RelativeTimeFormat('en').format(-Math.floor(seconds / size), unit);
}
