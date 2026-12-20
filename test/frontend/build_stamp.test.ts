// SPDX-License-Identifier: LicenseRef-AGPL-3.0-under-RS

// The footer's build identity is substituted at build time, so a mistake there
// is invisible to every other test: the app still compiles and runs, it just
// tells the user the wrong thing about which build they are looking at — or
// prints the placeholder itself. Asserted against the built output, since that
// is the only place the substitution has actually happened.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../../", import.meta.url).pathname;
const ASSETS = join(ROOT, "dist", "assets");

const checks: Array<[string, boolean, string?]> = [];

if (!existsSync(ASSETS)) {
  execFileSync("pnpm", ["run", "build"], { cwd: ROOT, stdio: "ignore" });
}

const bundle = readdirSync(ASSETS)
  .filter((name) => name.endsWith(".js"))
  .map((name) => readFileSync(join(ASSETS, name), "utf8"))
  .join("\n");

const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
let checkedOutCommit: string | null = null;
try {
  checkedOutCommit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim() || null;
} catch {
  // Release archives legitimately have no Git metadata. Placeholder checks
  // above still verify that their build supplied the static identity values.
}

const placeholders = ["__BUILD_VERSION__", "__BUILD_COMMIT__", "__BUILD_REPOSITORY__"].filter((name) =>
  bundle.includes(name),
);

checks.push(["every build placeholder is substituted", placeholders.length === 0, placeholders.join(", ")]);
// Quote style is the minifier's business, so match the values themselves.
checks.push(["the built bundle carries the package version", bundle.includes(pkg.version)]);
checks.push(["the built bundle carries the repository address", bundle.includes(pkg.repository)]);
checks.push(["package.json declares a repository to link to", typeof pkg.repository === "string" && pkg.repository.startsWith("https://")]);
checks.push(["the built bundle reports the checked-out commit", !checkedOutCommit || bundle.includes(checkedOutCommit), checkedOutCommit || undefined]);

let failures = 0;
for (const [label, passed, detail] of checks) {
  if (passed) console.log(`  PASS ${label}`);
  else {
    failures++;
    console.error(`  FAIL ${label}${detail ? ` — ${detail}` : ""}`);
  }
}
console.log(`${checks.length - failures}/${checks.length} assertions passed`);
if (failures > 0) {
  console.error(`${failures} FAILURE(S)`);
  process.exit(1);
}
