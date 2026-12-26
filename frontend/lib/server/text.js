// Removes HTML tags and invisible control characters, then trims. React already
// escapes text when it renders, so this is a second layer of protection.
// Ordinary uses of < and & (such as "<3" or "me & you") are left alone.
export function cleanText(input) {
  return input
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}
