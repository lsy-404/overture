// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

export const MAX_BODY_BYTES = 20 * 1024 * 1024;

export class BodyTooLargeError extends Error {}

export async function readBodyWithLimit(req: Request, max: number): Promise<ArrayBuffer> {
  const declared = req.headers.get("Content-Length");
  if (declared) {
    const n = Number(declared);
    if (Number.isFinite(n) && n > max) {
      throw new BodyTooLargeError();
    }
  }
  const buf = await req.arrayBuffer();
  if (buf.byteLength > max) {
    throw new BodyTooLargeError();
  }
  return buf;
}
