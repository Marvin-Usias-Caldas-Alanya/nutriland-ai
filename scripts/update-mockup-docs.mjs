import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const csvPath = join(root, "docs/14-diseno-ux-ui/MATRIZ_MOCKUPS.csv");

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else quoted = false;
      } else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") cell += char;
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function toCsv(rows) {
  return rows
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
}

const rows = parseCsv(readFileSync(csvPath, "utf8"));
const header = rows[0];
const records = rows.slice(1).filter((row) => row.length > 1);
const index = Object.fromEntries(header.map((name, position) => [name, position]));
for (const record of records) {
  if (record[index.Código] === "MK-012") {
    record[index["Archivo fuente"]] = "frontend/src/features/ai-assistant/pages/AssistantPage.tsx";
  }
  record[index.Estado] = `${record[index.Estado]}. Detalle visual del 2026-12-03`;
  record[index.Observaciones] =
    `${record[index.Observaciones]} Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.`.trim();
}
writeFileSync(csvPath, `${toCsv([header, ...records])}\n`);

const groups = new Map();
for (const record of records) {
  const actor = record[index.Actor];
  if (!groups.has(actor)) groups.set(actor, []);
  groups.get(actor).push(record);
}

const catalog = ["# Catálogo de mockups", ""];
catalog.push(
  "Los 29 archivos conservan los identificadores MK-001 a MK-029. El 2026-12-03 se rehicieron como reconstrucciones visuales de la interfaz publicada en v1.0.0. No son diseños históricos anteriores al desarrollo ni capturas. Las capturas reales siguen siendo solo las públicas de `capturas-implementacion/`.",
);
catalog.push("");
catalog.push(
  "Cada SVG permanece editable en `mockups/`. El PNG de alta resolución, 2880 px de ancho, está en `mockups/png/` y sirve para insertarlo en Word. Se generó con `@resvg/resvg-js`, herramienta gratuita, fuera de las dependencias del proyecto.",
);
catalog.push("");
for (const [actor, items] of groups) {
  catalog.push(`## ${actor}`);
  catalog.push("");
  for (const record of items) {
    const code = record[index.Código];
    catalog.push(`### ${code} — ${record[index.Pantalla]}`);
    catalog.push("");
    catalog.push(`![${code} ${record[index.Pantalla]}](mockups/png/${code}.png)`);
    catalog.push("");
    catalog.push(`- **Identificador:** ${code}`);
    catalog.push(`- **Nombre:** ${record[index.Pantalla]}`);
    catalog.push(`- **Actor:** ${record[index.Actor]}`);
    catalog.push(`- **Ruta:** \`${record[index.Ruta]}\``);
    catalog.push(`- **Objetivo:** ${record[index.Objetivo]}`);
    catalog.push(`- **Componentes:** ${record[index.Componentes]}`);
    catalog.push(`- **Requisitos:** ${record[index["Requisito funcional"]]}`);
    catalog.push(`- **Interacciones:** ${record[index.Observaciones]}`);
    catalog.push(`- **Archivo fuente:** \`${record[index["Archivo fuente"]]}\``);
    catalog.push(`- **Mockup editable:** [${code}.svg](${record[index.Mockup]})`);
    catalog.push(`- **Estado:** ${record[index.Estado]}`);
    catalog.push("");
  }
}
writeFileSync(join(root, "docs/14-diseno-ux-ui/CATALOGO_MOCKUPS.md"), `${catalog.join("\n")}\n`);

const matrix = ["# Matriz de mockups", ""];
matrix.push(
  "Los SVG son reconstrucciones visuales de la versión publicada, rehechas el 2026-12-03. No son wireframes previos ni capturas. Las capturas reales están en `capturas-implementacion/` y solo cubren pantallas públicas. La galería está en [CATALOGO_MOCKUPS.md](CATALOGO_MOCKUPS.md). Los datos coinciden con [MATRIZ_MOCKUPS.csv](MATRIZ_MOCKUPS.csv).",
);
matrix.push("");
for (const record of records) {
  const code = record[index.Código];
  matrix.push(`## ${code} — ${record[index.Pantalla]}`);
  matrix.push("");
  matrix.push(`- **Actor:** ${record[index.Actor]}`);
  matrix.push(`- **Ruta:** ${record[index.Ruta]}`);
  matrix.push(`- **Objetivo:** ${record[index.Objetivo]}`);
  matrix.push(`- **Requisito:** ${record[index["Requisito funcional"]]}`);
  matrix.push(`- **Historia:** ${record[index["Historia de usuario"]]}`);
  matrix.push(`- **Componentes:** ${record[index.Componentes]}`);
  matrix.push(`- **Fuente:** \`${record[index["Archivo fuente"]]}\``);
  matrix.push(`- **Mockup:** [${code}](${record[index.Mockup]})`);
  matrix.push(`- **Imagen:** [PNG](mockups/png/${code}.png)`);
  const capture = record[index["Captura implementada"]];
  matrix.push(
    capture.startsWith("capturas")
      ? `- **Captura:** [${capture}](${capture})`
      : `- **Captura:** ${capture}`,
  );
  matrix.push(`- **Prueba:** ${record[index["Caso de prueba"]]}`);
  matrix.push(`- **Estado:** ${record[index.Estado]}`);
  matrix.push(`- **Observaciones:** ${record[index.Observaciones]}`);
  matrix.push("");
}
writeFileSync(join(root, "docs/14-diseno-ux-ui/MATRIZ_MOCKUPS.md"), `${matrix.join("\n")}\n`);
console.log(`catalog ${records.length}`);
