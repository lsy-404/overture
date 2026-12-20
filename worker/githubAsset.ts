// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

// Release asset download host does not send CORS headers, so the bytes come
// through here. Two independent checks keep this from being an open fetcher: the
// URL has to be a release download of the repository named in `src`, and that
// repository has to pass the operator's deploy policy.

import type { Context } from "hono";
import { isReleaseAssetUrl, MAX_ARTIFACT_BYTES, parseSource } from "../shared/package";
import { isSourceAllowed, policyFromVars } from "../shared/policy";
import { jsonResponse } from "./http";

type RelayContext = Context<{ Bindings: Env }>;

const GITHUB_API = "https://api.github.com";

async function canonicalSource(ref: ReturnType<typeof parseSource>): Promise<ReturnType<typeof parseSource>> {
  if (!ref) return null;
  try {
    const response = await fetch(`${GITHUB_API}/repos/${ref.owner}/${ref.repo}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "overture-release-relay",
      },
    });
    if (!response.ok) return null;
    const repository = (await response.json()) as { full_name?: unknown };
    return typeof repository.full_name === "string" ? parseSource(repository.full_name) : null;
  } catch {
    return null;
  }
}

export async function handleGithubAsset(c: RelayContext): Promise<Response> {
  const ref = parseSource(c.req.query("src") || "");
  if (!ref) {
    return jsonResponse(c, 400, { ok: false, error: "Expected src=owner/repo" });
  }

  const policy = policyFromVars(c.env);
  if (!isSourceAllowed(policy, ref)) {
    return jsonResponse(c, 403, {
      ok: false,
      error: `This Overture deployment only serves packages from its allow-listed sources; ${ref.owner}/${ref.repo} is not one of them.`,
    });
  }

  const url = c.req.query("url") || "";
  const source = isReleaseAssetUrl(url, ref) ? ref : await canonicalSource(ref);
  if (!source || !isReleaseAssetUrl(url, source)) {
    return jsonResponse(c, 400, {
      ok: false,
      error: "url must be a release download of the repository named in src",
    });
  }

  let upstream: Response;
  try {
    upstream = await fetch(url, { headers: { Accept: "application/octet-stream" } });
  } catch {
    return jsonResponse(c, 502, { ok: false, error: "Unable to download the release asset" });
  }
  if (!upstream.ok || !upstream.body) {
    return jsonResponse(c, upstream.status || 502, {
      ok: false,
      error: "Release asset download failed",
    });
  }

  const length = Number(upstream.headers.get("content-length") || "0");
  if (length > MAX_ARTIFACT_BYTES) {
    return jsonResponse(c, 413, { ok: false, error: "Release asset is too large" });
  }

  const headers = new Headers({
    "Content-Type": upstream.headers.get("content-type") || "application/octet-stream",
  });
  if (length > 0) headers.set("Content-Length", String(length));
  return new Response(upstream.body, { status: 200, headers });
}
