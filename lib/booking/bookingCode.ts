/**
 * Booking-code generator for the shared Booking_Task.
 *
 * Produces an 8-character alphanumeric code from a safe character set that
 * excludes ambiguous glyphs (0, O, 1, I) so codes are legible at a glance.
 * Uses `crypto.randomUUID` when available for uniform randomness, falling back
 * to `Math.random` in environments where the crypto API is unavailable.
 */

/** Characters used for booking codes — no 0, O, 1, or I to avoid confusion. */
const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Length of a generated booking code. */
const CODE_LENGTH = 8;

/**
 * Generate a random 8-character booking confirmation code.
 *
 * @example
 * generateBookingCode(); // e.g. "K7N3WXPQ"
 */
export function generateBookingCode(): string {
  const chars: string[] = [];

  // Prefer crypto for better distribution; fall back to Math.random.
  const crypto = (globalThis as { crypto?: Crypto }).crypto;
  if (crypto && typeof crypto.getRandomValues === "function") {
    // Use Uint8Array of 32 bytes as entropy pool; take modulo CHARS.length.
    const pool = new Uint8Array(CODE_LENGTH * 4); // extra bytes to discard bias
    crypto.getRandomValues(pool);
    let taken = 0;
    for (let i = 0; i < pool.length && taken < CODE_LENGTH; i++) {
      // Discard values that would introduce modulo bias.
      const limit = 256 - (256 % CHARS.length);
      if (pool[i] < limit) {
        chars.push(CHARS[pool[i] % CHARS.length]);
        taken++;
      }
    }
    // If pool exhausted (extremely unlikely), pad with Math.random fallback.
    while (chars.length < CODE_LENGTH) {
      chars.push(CHARS[Math.floor(Math.random() * CHARS.length)]);
    }
  } else {
    for (let i = 0; i < CODE_LENGTH; i++) {
      chars.push(CHARS[Math.floor(Math.random() * CHARS.length)]);
    }
  }

  return chars.join("");
}
