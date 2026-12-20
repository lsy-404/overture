// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

// The gate every route that reads or writes ov_session sits behind, GET
// included: an operator can self-host Overture on the same eTLD+1 as the
// package it deploys (deploy.example.com next to music.example.com), so
// SameSite alone does not draw the boundary here — a fixed header a
// cross-site <form>/<img>/top-level navigation cannot set does. Origin is a
// second, independent check whenever the browser supplies it: it must equal
// this exact origin, not merely be non-conflicting. Browsers may omit Origin
// on a same-origin GET or HEAD, so those read-only requests rely on the fixed
// header; every other method still requires Origin.

import type { Context, Next } from "hono";
import { jsonResponse } from "./http";

type RelayContext = Context<{ Bindings: Env }>;

const RELAY_HEADER_VALUE = "1";

export async function csrfGate(c: RelayContext, next: Next): Promise<Response | void> {
  if (c.req.header("Overture-Relay") !== RELAY_HEADER_VALUE) {
    return jsonResponse(c, 403, { ok: false, error: "Missing Overture-Relay header" });
  }
  const origin = c.req.header("Origin");
  const isRead = c.req.method === "GET" || c.req.method === "HEAD";
  if (!origin && !isRead) {
    return jsonResponse(c, 403, { ok: false, error: "Missing Origin header" });
  }
  if (origin && origin !== new URL(c.req.url).origin) {
    return jsonResponse(c, 403, { ok: false, error: "Origin does not match this deployment" });
  }
  await next();
}
