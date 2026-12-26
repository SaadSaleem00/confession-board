export const CATEGORIES = ['Relationships', 'Work', 'School', 'Life', 'Funny'];
export const MAX_CONFESSION_LENGTH = 500;
export const MAX_BIO_LENGTH = 200;

const MOOD_EMOJI = {
  happy: '😊',
  sad: '😢',
  angry: '😠',
  funny: '😂',
  neutral: '😐',
};

export function moodEmoji(mood) {
  return MOOD_EMOJI[mood] || '';
}
