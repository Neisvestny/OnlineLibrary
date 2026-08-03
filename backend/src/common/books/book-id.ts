import { BadRequestException } from '@nestjs/common';

/**
 * Extract a normalized Open Library work id (e.g. OL123W) from a raw key or id.
 * Returns null when the format is invalid.
 */
export function extractOlid(keyOrOlid: string): string | null {
  if (!keyOrOlid) {
    return null;
  }

  if (keyOrOlid.startsWith('/works/')) {
    return keyOrOlid.replace('/works/', '').toUpperCase();
  }

  if (/^OL\d+W$/i.test(keyOrOlid)) {
    return keyOrOlid.toUpperCase();
  }

  const embedded = keyOrOlid.match(/OL\d+W/i);
  if (embedded) {
    return embedded[0].toUpperCase();
  }

  return null;
}

/**
 * Normalize an Open Library work id or throw BadRequestException.
 */
export function normalizeOlid(olid: string): string {
  const extracted = extractOlid(olid);
  if (!extracted) {
    throw new BadRequestException(`Invalid Open Library work id: ${olid}`);
  }
  return extracted;
}
