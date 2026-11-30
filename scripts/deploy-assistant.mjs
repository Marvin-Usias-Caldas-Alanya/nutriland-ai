import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sharedDir = join(root, "backend/supabase/functions/_shared");
const aiDir = join(root, "shared/src/ai");
const lifecycle = join(sharedDir, "lifecycle.ts");
const originals = ["orchestrator.ts", "policy.ts", "tools.ts", "runtime.ts", "http.ts"];
const backups = new Map(
  originals.map((name) => [name, readFileSync(join(sharedDir, name), "utf8")]),
);

function materialize() {
  const rewrite = (name) =>
    readFileSync(join(aiDir, name), "utf8").replaceAll(
      "../conversations/lifecycle.ts",
      "./lifecycle.ts",
    );
  writeFileSync(lifecycle, readFileSync(join(root, "shared/src/conversations/lifecycle.ts")));
  for (const name of originals) writeFileSync(join(sharedDir, name), rewrite(name));
}

function restore() {
  for (const [name, contents] of backups) writeFileSync(join(sharedDir, name), contents);
  rmSync(lifecycle, { force: true });
}

materialize();
const result = spawnSync(
  "npx",
  [
    "--yes",
    "supabase@3.4.0",
    "functions",
    "deploy",
    "assistant",
    "--workdir",
    "backend",
    "--project-ref",
    "kcqnainnntrnmyoqvyna",
    "--yes",
  ],
  { cwd: root, stdio: "inherit", shell: true },
);
restore();
process.exit(result.status ?? 1);
