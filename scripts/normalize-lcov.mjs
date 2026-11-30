import { readFileSync, writeFileSync } from "node:fs";

const path = "frontend/coverage/lcov.info";
const source = readFileSync(path, "utf8");
const normalized = source
  .split(/\r?\n/)
  .map((line) => {
    if (!line.startsWith("SF:")) return line;
    return line
      .replaceAll("\\", "/")
      .replace("SF:src/", "SF:frontend/src/")
      .replace("SF:../shared/src/", "SF:shared/src/");
  })
  .join("\n");
writeFileSync(path, normalized.endsWith("\n") ? normalized : `${normalized}\n`);
