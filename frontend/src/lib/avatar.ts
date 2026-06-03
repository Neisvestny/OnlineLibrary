export function parseAvatarUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) {
    throw new Error('URL cannot be empty');
  }

  const parsed = new URL(trimmed);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Avatar URL must use http or https');
  }

  return parsed.href;
}

export function getInitials(username: string): string {
  return username.slice(0, 2).toUpperCase();
}
