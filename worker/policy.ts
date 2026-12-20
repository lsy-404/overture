// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

// Read-only: the policy is computed from the Worker's own vars on every
// request. Nothing is stored, nothing is written, and there is no admin
// token — an operator changes the policy by editing wrangler config and
// redeploying. `oauthEnabled` rides along on the same response so the wizard
// can tell, before offering a mode selector, whether this deployment even has
// an OAuth client configured — auto mode needs nothing from the operator and
// is always available.

import type { Context } from "hono";
import { policyFromVars } from "../shared/policy";
import { jsonResponse } from "./http";

type RelayContext = Context<{ Bindings: Env }>;

export function handleGetPolicy(c: RelayContext): Response {
  return jsonResponse(c, 200, { ...policyFromVars(c.env), oauthEnabled: !!c.env.OAUTH_CLIENT_ID });
}
