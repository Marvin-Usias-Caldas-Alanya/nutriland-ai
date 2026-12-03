import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = [
  "20261130120000_identity.sql",
  "20261130120100_catalog.sql",
  "20261130120200_inventory.sql",
  "20261130120300_customers.sql",
  "20261130120400_sales.sql",
  "20261130120500_marketing.sql",
  "20261130120600_knowledge.sql",
  "20261130120700_conversations.sql",
  "20261130120800_operations.sql",
  "20261130150000_phase06_closure.sql",
];

const purpose = {
  profiles: "Identidad visible de la cuenta.",
  roles: "Roles administrator, employee y customer.",
  permissions: "Permisos semilla por código.",
  role_permissions: "Permisos concedidos a cada rol.",
  user_roles: "Roles vigentes o revocados de una cuenta.",
  company_settings: "Datos institucionales publicados.",
  categories: "Categorías del catálogo.",
  brands: "Marcas del catálogo.",
  products: "Productos importados o de prueba.",
  product_variants: "Presentación, precio y existencia.",
  product_images: "Imágenes del producto publicado.",
  nutritional_facts: "Datos nutricionales solo si existen.",
  promotions: "Promociones con vigencia.",
  promotion_targets: "Productos alcanzados por una promoción.",
  inventory_lots: "Lotes y vencimiento.",
  inventory_balances: "Saldo conocido por variante.",
  inventory_movements: "Entradas, salidas y ajustes.",
  customers: "Cliente asociado a un perfil.",
  customer_preferences: "Preferencias del cliente.",
  leads: "Contactos comerciales del personal.",
  opportunities: "Oportunidades del personal.",
  customer_inquiries: "Consultas del cliente.",
  carts: "Carrito abierto.",
  cart_items: "Líneas del carrito.",
  orders: "Pedidos.",
  order_items: "Líneas del pedido.",
  order_events: "Transiciones del pedido.",
  sales: "Ventas internas.",
  sale_items: "Líneas de la venta.",
  payment_records: "Pagos informados o verificados.",
  campaigns: "Campañas de contenido.",
  social_channels: "Canales declarados, sin publicación automática.",
  content_items: "Piezas de contenido.",
  content_versions: "Versiones del borrador.",
  content_approvals: "Revisión humana.",
  publication_records: "Registro manual de publicación.",
  knowledge_sources: "Origen del conocimiento.",
  knowledge_documents: "Documentos versionados.",
  knowledge_chunks: "Fragmentos para la búsqueda textual.",
  faqs: "Preguntas previstas.",
  ai_assistants: "Asistentes configurados.",
  ai_assistant_tools: "Herramientas permitidas por asistente.",
  conversations: "Conversaciones y su estado.",
  conversation_participants: "Participantes de una conversación.",
  messages: "Mensajes visibles según rol.",
  conversation_summaries: "Resúmenes de conversación.",
  tool_executions: "Ejecuciones de herramientas.",
  handoff_requests: "Solicitudes de transferencia.",
  conversation_assignments: "Asignación a una persona.",
  copilot_suggestions: "Sugerencias privadas del copiloto.",
  notifications: "Avisos previstos. No tienen pantalla propia.",
  audit_logs: "Auditoría no insertable por el cliente.",
  measurement_events: "Eventos de instrumentación.",
  catalog_import_runs: "Corridas de importación.",
  catalog_import_issues: "Incidencias de importación.",
  pending_operations: "Confirmaciones de operaciones.",
  ai_call_log: "Cuota de llamadas. Esquema private.",
};

function splitColumns(body) {
  const columns = [];
  let current = "";
  let depth = 0;
  for (const char of body) {
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (char === "," && depth === 0) {
      columns.push(current.trim());
      current = "";
    } else current += char;
  }
  if (current.trim()) columns.push(current.trim());
  return columns;
}

const tables = [];
for (const file of files) {
  const sql = readFileSync(join(root, "backend/supabase/migrations", file), "utf8");
  const pattern = /create table (public|private)\.([a-z_]+) \(([\s\S]*?)\n\);/g;
  for (const match of sql.matchAll(pattern)) {
    const columns = splitColumns(match[3])
      .filter(
        (line) =>
          !line.startsWith("constraint ") &&
          !line.startsWith("primary key ") &&
          !line.startsWith("unique "),
      )
      .map((line) => {
        const name = line.split(/\s+/)[0];
        const rest = line.slice(name.length).trim().replace(/\s+/g, " ");
        const reference = rest.match(/references\s+([a-z_.() ]+)/i)?.[1]?.trim() ?? "";
        return { name, definition: rest, reference };
      });
    tables.push({ schema: match[1], name: match[2], file, columns });
  }
}

const lines = [
  "# Diccionario de datos",
  "",
  "Reconstrucción estática de las sentencias `create table` de las migraciones de esquema. No es una consulta del esquema remoto ejecutada el 2026-12-03: en esta máquina no se usó la clave de servicio. El cierre de v1.0.0 consultó 56 tablas públicas con RLS. Esta lista nombra esas 56 y, aparte, `private.ai_call_log`.",
  "",
  "La migración preparada `20261203180000_public_catalog_filters.sql` no crea tablas ni columnas. No está aplicada en el proyecto remoto.",
  "",
  "Los atributos salen del SQL. No se añadieron columnas que el archivo no declara. Las restricciones `check` quedan en la definición de la columna o en la migración, y este resumen no las reescribe como si fueran columnas.",
  "",
  "| Esquema | Tabla | Finalidad | Columnas declaradas | Migración |",
  "| --- | --- | --- | --- | --- |",
];
for (const table of tables) {
  const columns = table.columns
    .map((column) => `\`${column.name}\` ${column.definition}${column.reference ? "" : ""}`)
    .join("<br>");
  lines.push(
    `| ${table.schema} | \`${table.name}\` | ${purpose[table.name] ?? "Sin finalidad adicional inventada."} | ${columns} | \`${table.file}\` |`,
  );
}
lines.push("");
lines.push(
  `Tablas públicas nombradas: ${tables.filter((table) => table.schema === "public").length}. Tablas en \`private\` nombradas: ${tables.filter((table) => table.schema === "private").length}.`,
);
lines.push("");
lines.push(
  "El diccionario anterior resumía atributos relevantes y conservaba el conteo histórico de 55 tablas de la fase 03. Ese conteo correspondía a la consulta del 2026-11-30 anterior a `pending_operations`. El cierre posterior contó 56 tablas públicas. La tabla que completa las 56 en estas migraciones es `pending_operations`.",
);
lines.push("");
lines.push(
  "RLS: las migraciones de esquema habilitan RLS en las tablas públicas creadas. El detalle de políticas está en [POLITICAS_RLS.md](POLITICAS_RLS.md). Este archivo no vuelve a contar las políticas del servidor porque no se consultó `pg_policy` en esta corrección.",
);
writeFileSync(join(root, "docs/04-base-datos/DICCIONARIO_DATOS.md"), `${lines.join("\n")}\n`);
console.log(
  `tables ${tables.length} public ${tables.filter((table) => table.schema === "public").length}`,
);
