// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

// Web-standard crypto helpers. Used for package integrity and to back the
// `crypto.*` capability a recipe calls when it needs a generated secret.

export async function sha256Hex(value: string | Uint8Array): Promise<string> {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  const digest = await crypto.subtle.digest("SHA-256", bytes.buffer as ArrayBuffer);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function base64Bytes(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

// Ambiguous glyphs are left out so a generated password survives being read off
// one screen and typed into another.
const PASSWORD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

export function generatePassword(length = 12): string {
  const size = Math.min(Math.max(Math.trunc(length) || 12, 4), 128);
  const values = crypto.getRandomValues(new Uint32Array(size));
  let out = "";
  for (const value of values) out += PASSWORD_ALPHABET[value % PASSWORD_ALPHABET.length];
  return out;
}

export function randomBase64(byteLength = 48): string {
  const size = Math.min(Math.max(Math.trunc(byteLength) || 48, 8), 256);
  return base64Bytes(crypto.getRandomValues(new Uint8Array(size)));
}
