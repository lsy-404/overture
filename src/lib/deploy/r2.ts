// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

import type { ExistingResource } from "./types";
import { callCfJson } from "../relay";

const CONTEXT = "Workers R2 Storage Write";

interface R2Bucket {
  name?: string;
}

interface R2ListResult {
  buckets?: R2Bucket[];
}

/** A bucket has no id of its own; its name is what a binding carries. */
export async function listBuckets(accountId: string, signal?: AbortSignal): Promise<ExistingResource[]> {
  const result = await callCfJson<R2ListResult>(
    `/accounts/${accountId}/r2/buckets`,
    signal ? { signal } : undefined,
    CONTEXT,
  );
  return (result.buckets || [])
    .filter((bucket) => bucket.name)
    .map((bucket) => ({ name: bucket.name as string, id: bucket.name as string }));
}

export async function createBucket(accountId: string, name: string, signal?: AbortSignal): Promise<void> {
  await callCfJson(`/accounts/${accountId}/r2/buckets`, { method: "POST", body: JSON.stringify({ name }), signal }, CONTEXT);
}
