// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

// Checked against the Cloudflare API reference: GET
// /accounts/{id}/storage/kv/namespaces takes `page`/`per_page` and returns
// `{id, title, supports_url_encoding}` rows; POST to the same path takes
// `{title}` and returns the same shape — and answers 400 when the account
// already owns that title, which is why a title is resolved against the
// inventory the options page already read before anything is created.

import type { ExistingResource } from "./types";
import { callCfJson } from "../relay";

const CONTEXT = "Workers KV Storage Write";

interface KvNamespace {
  id?: string;
  title?: string;
}

export async function listNamespaces(accountId: string, signal?: AbortSignal): Promise<ExistingResource[]> {
  const namespaces = await callCfJson<KvNamespace[]>(
    `/accounts/${accountId}/storage/kv/namespaces?per_page=100`,
    signal ? { signal } : undefined,
    CONTEXT,
  );
  return namespaces
    .filter((namespace) => namespace.title && namespace.id)
    .map((namespace) => ({ name: namespace.title as string, id: namespace.id as string }));
}

export async function createNamespace(accountId: string, title: string, signal?: AbortSignal): Promise<string> {
  const created = await callCfJson<KvNamespace>(
    `/accounts/${accountId}/storage/kv/namespaces`,
    { method: "POST", body: JSON.stringify({ title }), signal },
    CONTEXT,
  );
  if (!created.id) throw new Error("Cloudflare didn't return a KV namespace id");
  return created.id;
}
