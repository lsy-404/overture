// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

import { CfApiError } from "../relay";

// Cloudflare publishes no stable "you are missing permission X" code — most 403s
// carry a generic auth message. 10051 (R2 not subscribed on this account) is the
// one code worth telling apart, because the fix is a signup rather than a
// permission. Everything else pairs Cloudflare's own message with the permission
// the failing call needed, which the caller supplies as `context`.
const R2_NOT_SUBSCRIBED_CODE = 10051;

export interface DescribedError {
  message: string;
  r2NotSubscribed: boolean;
}

export function describeCfError(error: unknown, context?: string): DescribedError {
  if (error instanceof CfApiError) {
    if (error.code === R2_NOT_SUBSCRIBED_CODE) {
      return { message: error.message, r2NotSubscribed: true };
    }
    if (error.status === 403) {
      const hint = context ? ` This call needs: ${context}.` : "";
      return { message: `Cloudflare rejected this as a permission error: ${error.message}.${hint}`, r2NotSubscribed: false };
    }
    return { message: error.message, r2NotSubscribed: false };
  }
  if (error instanceof Error) return { message: error.message, r2NotSubscribed: false };
  return { message: String(error), r2NotSubscribed: false };
}
