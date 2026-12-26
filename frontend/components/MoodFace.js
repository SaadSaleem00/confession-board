// Quick doodles, the kind people leave next to what they wrote.
const FACES = {
  happy: ['Happy', 'M10 13.500v2M20 12.800v2.200M8.500 19.500c3 4.800 10 5 12.800-.6'],
  sad: ['Sad', 'M10 13v2.200M20 13.200v2M9.500 23.500c2.500-4.300 8.500-4.500 11-.3M21.500 17.500c1.300 2 1.200 3.300.2 3.300s-1.200-1.400-.2-3.300'],
  angry: ['Angry', 'M7.500 10.500l4.500 2.700M22.500 10.300l-4.300 2.900M10.800 15.500v1M19.300 15.500v1M9.500 22.500l2.800-1.700 2.700 1.700 2.900-1.800 2.600 1.700'],
  funny: ['Funny', 'M7.800 14.800l2.300-2.300 2.200 2.300M17.800 14.600l2.200-2.200 2.300 2.200M8.500 18.500h13c-.3 7.500-12.600 7.700-13 0z'],
  neutral: ['Neutral', 'M10 13.500v2M20 13.300v2M10 21.300l10-.6'],
};

export default function MoodFace({ mood }) {
  if (!FACES[mood]) return null;
  const [name, path] = FACES[mood];
  return (
    <svg
      viewBox="0 0 30 32"
      width="34"
      height="36"
      role="img"
      aria-label={`Mood: ${name}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.900"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="flex-none"
    >
      <title>{name}</title>
      <path d="M17 3.200C8.500 2 2.500 8.500 3 17c.5 7.500 6.500 12 13 11.500 7-.5 11.700-6 11.200-13.200C26.800 8 21.500 3.500 14 3.800" />
      <path d={path} />
    </svg>
  );
}
