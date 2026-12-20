// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

import { callCfJson } from "../relay";

export async function pushSecret(accountId: string, script: string, name: string, text: string, signal?: AbortSignal): Promise<void> {
  await callCfJson(
    `/accounts/${accountId}/workers/scripts/${encodeURIComponent(script)}/secrets`,
    { method: "PUT", body: JSON.stringify({ name, text, type: "secret_text" }), signal },
    "Workers Scripts Write",
  );
}
