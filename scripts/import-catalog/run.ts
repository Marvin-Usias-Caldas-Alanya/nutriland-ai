import { exec } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { mapStoreProduct, type ImportedCatalogItem } from "../../shared/src/catalog/commerce.ts";

const SOURCE = "https://nutrilandsport.pe/wp-json/wc/store/v1/products";
const PAGE_SIZE = 50;
const MAX_PAGES = 12;

type Summary = {
  consultedAt: string;
  sourceTotal: number | null;
  pagesRead: number;
  processed: number;
  accepted: number;
  rejected: number;
  issues: { externalId: string | null; message: string }[];
};

const apply = process.argv.includes("--apply");

const summary: Summary = {
  consultedAt: new Date().toISOString(),
  sourceTotal: null,
  pagesRead: 0,
  processed: 0,
  accepted: 0,
  rejected: 0,
  issues: [],
};

const items: ImportedCatalogItem[] = [];
const slugs = new Set<string>();

let page = 1;
let totalPages = 1;

while (page <= totalPages && page <= MAX_PAGES) {
  const response = await fetch(`${SOURCE}?per_page=${PAGE_SIZE}&page=${page}`, {
    headers: {
      accept: "application/json",
      "user-agent": "NutrilandAI-catalog-import/1.0 (academic; non-commercial sync)",
    },
  });
  if (!response.ok) {
    throw new Error(`La Store API respondió ${response.status} en la página ${page}.`);
  }

  summary.sourceTotal = numberHeader(response.headers.get("x-wp-total")) ?? summary.sourceTotal;
  totalPages = numberHeader(response.headers.get("x-wp-totalpages")) ?? page;
  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) throw new Error("La Store API no devolvió una lista.");

  summary.pagesRead += 1;
  for (const entry of payload) {
    summary.processed += 1;
    const externalId = isRecord(entry) && typeof entry.id === "number" ? `wc:${entry.id}` : null;
    const mapped = mapStoreProduct(entry);
    if (!mapped.item || mapped.issues.some((issue) => issue.includes("moneda"))) {
      summary.rejected += 1;
      summary.issues.push({
        externalId,
        message: mapped.issues[0] ?? "Registro rechazado.",
      });
      continue;
    }
    let slug = mapped.item.slug;
    let suffix = 2;
    while (slugs.has(slug)) {
      slug = `${mapped.item.slug}-${suffix}`;
      suffix += 1;
    }
    slugs.add(slug);
    items.push({ ...mapped.item, slug });
    summary.accepted += 1;
    for (const issue of mapped.issues) {
      summary.issues.push({ externalId: mapped.item.externalId, message: issue });
    }
  }

  page += 1;
  if (page <= totalPages) await delay(400);
}

const outputDir = path.resolve("scripts/import-catalog/output");
await mkdir(outputDir, { recursive: true });
await writeFile(
  path.join(outputDir, apply ? "apply-summary.json" : "dry-run-summary.json"),
  JSON.stringify({ ...summary, sample: items.slice(0, 3) }, null, 2),
);

console.log(
  JSON.stringify(
    {
      mode: apply ? "apply" : "dry_run",
      sourceTotal: summary.sourceTotal,
      pagesRead: summary.pagesRead,
      processed: summary.processed,
      accepted: summary.accepted,
      rejected: summary.rejected,
      truncated: summary.sourceTotal !== null && summary.processed < summary.sourceTotal,
    },
    null,
    2,
  ),
);

if (!apply) process.exit(0);

const payload = JSON.stringify(items);
if (payload.includes("$nlbatch$")) {
  throw new Error("El catálogo contiene el delimitador SQL reservado.");
}
const sql = `select private.import_store_batch($nlbatch$${payload}$nlbatch$::jsonb);\n`;
const sqlPath = path.join(outputDir, "apply.sql");
await writeFile(sqlPath, sql);

await new Promise<void>((resolve, reject) => {
  exec(
    "npx --yes supabase@3.4.0 db query --remote --workdir backend --yes -f ../scripts/import-catalog/output/apply.sql",
    (error) => {
      if (error) reject(error);
      else resolve();
    },
  );
});

function numberHeader(value: string | null): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  return Number(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
