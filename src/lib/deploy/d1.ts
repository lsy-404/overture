// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

import type { ExistingResource } from "./types";
import { callCfJson } from "../relay";

const CONTEXT = "D1 Write";

interface D1Database {
  uuid?: string;
  name?: string;
}

export async function listDatabases(accountId: string, signal?: AbortSignal): Promise<ExistingResource[]> {
  const databases = await callCfJson<D1Database[]>(
    `/accounts/${accountId}/d1/database?per_page=100`,
    signal ? { signal } : undefined,
    CONTEXT,
  );
  return databases
    .filter((database) => database.name && database.uuid)
    .map((database) => ({ name: database.name as string, id: database.uuid as string }));
}

export async function createDatabase(accountId: string, name: string, signal?: AbortSignal): Promise<string> {
  const created = await callCfJson<D1Database>(
    `/accounts/${accountId}/d1/database`,
    { method: "POST", body: JSON.stringify({ name }), signal },
    CONTEXT,
  );
  if (!created.uuid) throw new Error("Cloudflare didn't return a database id");
  return created.uuid;
}

// D1's query endpoint accepts a semicolon-joined batch in one call, so a whole
// migration file can be replayed in a single request.
export async function runQuery(
  accountId: string,
  databaseId: string,
  sql: string,
  params?: unknown[],
  signal?: AbortSignal,
): Promise<unknown> {
  return callCfJson<unknown>(
    `/accounts/${accountId}/d1/database/${encodeURIComponent(databaseId)}/query`,
    { method: "POST", body: JSON.stringify(params ? { sql, params } : { sql }), signal },
    CONTEXT,
  );
}
