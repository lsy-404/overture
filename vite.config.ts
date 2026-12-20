// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

const pkg = JSON.parse(readFileSync(new URL("package.json", import.meta.url), "utf8"));

// A deployed instance has to be able to say which build it is. The commit is
// absent when this is not a git checkout — building from a release tarball is
// the normal way for that to happen, so it degrades to null rather than failing
// the build or inventing a placeholder.
function buildCommit(): string | null {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || null;
  } catch {
    return null;
  }
}

export default defineConfig({
  define: {
    __BUILD_VERSION__: JSON.stringify(pkg.version),
    __BUILD_COMMIT__: JSON.stringify(buildCommit()),
    __BUILD_REPOSITORY__: JSON.stringify(pkg.repository),
    __BUILD_LICENSE__: JSON.stringify(pkg.license),
  },
  // The deployed Worker can serve this from a subpath or a custom domain —
  // a relative base works in either without a build-time host guess.
  base: "./",
  plugins: [vue()],
  server: {
    port: 5174,
    // In production this app is same-origin with its own relay and policy
    // routes (see worker/index.ts) — `pnpm run dev` alone can't replicate that,
    // so forward those paths to a separately-running `wrangler dev`.
    proxy: {
      "/cf": "http://localhost:8787",
      "/r2": "http://localhost:8787",
      "/github": "http://localhost:8787",
      "/policy": "http://localhost:8787",
    },
  },
});
