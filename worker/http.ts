// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

// The SPA and this Worker are always the same origin — there is no separately
// hosted frontend fork to grant cross-origin access to, so there is no CORS
// layer here at all (no Access-Control-* headers, no OPTIONS handling). A
// cross-site caller that tries anyway gets a plain 404 or a same-origin-only
// rejection from a route's own check, never a permissive header.

import type { Context } from "hono";

type RelayContext = Context<{ Bindings: Env }>;

export function jsonResponse(c: RelayContext, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
