// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

/// <reference types="vite/client" />

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}

// Stamped in at build time by vite.config.ts. The commit is null when the tree
// was not built from a git checkout, which a release tarball legitimately is.
declare const __BUILD_VERSION__: string;
declare const __BUILD_COMMIT__: string | null;
declare const __BUILD_REPOSITORY__: string;
declare const __BUILD_LICENSE__: string;

interface ImportMetaEnv {
  readonly VITE_RELAY_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
