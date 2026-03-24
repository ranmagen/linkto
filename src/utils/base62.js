/**
 * Base62 Encoder/Decoder
 *
 * Base62 uses 62 characters: digits 0-9 (10), lowercase a-z (26), uppercase A-Z (26).
 * This lets us represent any integer as a compact alphanumeric string.
 *
 * Math recap — converting decimal N to base62:
 *   1. remainder = N % 62  → maps to a character in CHARSET
 *   2. N = Math.floor(N / 62)
 *   3. Repeat until N === 0, then reverse the collected characters.
 *
 * Example: encode(12345678)
 *   12345678 % 62 = 56  → '4' (56th char in CHARSET)
 *   199123 % 62  = 13  → 'D'
 *   ... until N = 0
 */

const CHARSET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const BASE = CHARSET.length; // 62
const SHORT_ID_LENGTH = 6;

/**
 * Encodes a non-negative integer into a Base62 string.
 * @param {number} num - A non-negative integer (e.g. a DB counter).
 * @returns {string} Base62 representation.
 */
function encode(num) {
  if (num === 0) return CHARSET[0];

  let result = '';
  while (num > 0) {
    // Pick the character at position (num mod 62)
    result = CHARSET[num % BASE] + result;
    // Integer-divide num by 62 to process the next "digit"
    num = Math.floor(num / BASE);
  }
  return result;
}

/**
 * Decodes a Base62 string back to its original integer.
 * @param {string} str - A Base62 encoded string.
 * @returns {number} The original integer.
 */
function decode(str) {
  let num = 0;
  for (const char of str) {
    // Horner's method: shift existing value left (×62) and add new digit's index
    num = num * BASE + CHARSET.indexOf(char);
  }
  return num;
}

/**
 * Generates a fixed-length 6-character Base62 ID from a counter.
 * We pad with leading '0' characters if the encoded value is shorter than 6.
 * This gives us 62^6 ≈ 56 billion unique IDs.
 *
 * @param {number} counter - A unique auto-incrementing integer from the DB.
 * @returns {string} A 6-character Base62 short ID.
 */
function generateId(counter) {
  const encoded = encode(counter);
  // Left-pad with '0' (CHARSET[0]) to ensure consistent 6-char length
  return encoded.padStart(SHORT_ID_LENGTH, CHARSET[0]);
}

module.exports = { encode, decode, generateId };
