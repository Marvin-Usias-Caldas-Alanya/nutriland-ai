import { minorUnitsToPen } from "./import.ts";

export type ImportedCatalogItem = {
  externalId: string;
  name: string;
  slug: string;
  description: string;
  sourceUrl: string;
  categoryName: string | null;
  categorySlug: string | null;
  brandName: string | null;
  brandSlug: string | null;
  sku: string | null;
  regularPricePen: number;
  promotionalPricePen: number | null;
  presentation: string | null;
  images: { url: string; alt: string }[];
};

const CATEGORY_SLUGS: Record<string, { slug: string; name: string }> = {
  "vitaminas-minerales": { slug: "vitaminas-y-minerales", name: "Vitaminas y minerales" },
  "huesos-articulaciones": { slug: "huesos-y-articulaciones", name: "Huesos y articulaciones" },
};

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  mdash: "—",
  ndash: "–",
};

/** Precio que puede cobrarse: la oferta publicada solo si es menor que el regular. */
export function effectiveUnitPrice(
  regular: number | null,
  promotional: number | null,
): number | null {
  if (regular === null || !Number.isFinite(regular) || regular < 0) return null;
  if (
    promotional !== null &&
    Number.isFinite(promotional) &&
    promotional >= 0 &&
    promotional < regular
  ) {
    return roundMoney(promotional);
  }
  return roundMoney(regular);
}

export function lineAmount(unitPrice: number, quantity: number, discount = 0): number {
  const gross = roundMoney(unitPrice * quantity);
  const safeDiscount = Math.min(Math.max(discount, 0), gross);
  return roundMoney(gross - safeDiscount);
}

export function availabilityLabel(status: string, quantity: number | null): string {
  if (status === "unknown" || quantity === null) return "Existencia no registrada";
  if (quantity <= 0) return "Sin existencias registradas";
  return "Existencia registrada";
}

export function commercialErrorMessage(code: string): string {
  const messages: Record<string, string> = {
    inventory_unknown: "No hay una existencia registrada para confirmar este pedido.",
    inventory_insufficient: "La existencia registrada no cubre la cantidad solicitada.",
    cart_empty: "El carrito no tiene productos.",
    price_unavailable: "Este producto no tiene un precio publicado utilizable.",
    order_forbidden: "No tienes permiso para registrar este pedido.",
    invalid_transition: "Ese cambio de estado no está permitido.",
    payment_forbidden: "No tienes permiso para revisar este pago.",
    role_forbidden: "No tienes permiso para cambiar roles.",
    last_administrator: "Debe permanecer al menos un administrador activo.",
    customer_not_found: "No encontramos la ficha de cliente.",
  };
  return messages[code] ?? "No se pudo completar la operación.";
}

function collapseHyphens(value: string): string {
  let result = "";
  let hyphen = false;
  for (const character of value) {
    if (character === "-") {
      if (!hyphen) result += "-";
      hyphen = true;
      continue;
    }
    hyphen = false;
    result += character;
  }
  let start = 0;
  let end = result.length;
  while (result[start] === "-") start += 1;
  while (end > start && result[end - 1] === "-") end -= 1;
  return result.slice(start, end);
}

export function slugify(value: string): string {
  let ascii = "";
  for (const character of value.normalize("NFD")) {
    if (character >= "\u0300" && character <= "\u036f") continue;
    const lower = character.toLowerCase();
    const code = lower.codePointAt(0) ?? 0;
    const alphanumeric = (code >= 97 && code <= 122) || (code >= 48 && code <= 57);
    ascii += alphanumeric ? lower : "-";
  }
  const slug = collapseHyphens(ascii).slice(0, 80);
  return slug.length > 0 ? slug : "producto";
}

export function decodeHtml(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (entity, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const code = Number.parseInt(body.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : entity;
    }
    if (body.startsWith("#")) {
      const code = Number.parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : entity;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? entity;
  });
}

function stripTags(value: string): string {
  let result = "";
  let index = 0;
  while (index < value.length) {
    if (value[index] !== "<") {
      result += value[index];
      index += 1;
      continue;
    }
    const close = value.indexOf(">", index + 1);
    if (close === -1) {
      result += value.slice(index);
      break;
    }
    result += " ";
    index = close + 1;
  }
  return result;
}

export function stripHtml(value: string): string {
  return stripTags(decodeHtml(value)).replace(/\s+/g, " ").trim().slice(0, 5000);
}

export function mapStoreProduct(raw: unknown): {
  item: ImportedCatalogItem | null;
  issues: string[];
} {
  const issues: string[] = [];
  if (!isRecord(raw)) return { item: null, issues: ["El registro no es un objeto."] };

  const id = typeof raw.id === "number" ? raw.id : null;
  const name = typeof raw.name === "string" ? decodeHtml(raw.name).trim() : "";
  const permalink = typeof raw.permalink === "string" ? raw.permalink : "";
  if (id === null || name.length === 0 || !permalink.startsWith("https://")) {
    return { item: null, issues: ["Faltan identificador, nombre o URL de origen."] };
  }

  const prices = isRecord(raw.prices) ? raw.prices : null;
  const currency = typeof prices?.currency_code === "string" ? prices.currency_code : "";
  const minorUnit =
    typeof prices?.currency_minor_unit === "number" ? prices.currency_minor_unit : -1;
  if (currency !== "PEN") {
    return { item: null, issues: ["La moneda publicada no es PEN."] };
  }

  const regular = minorUnitsToPen(String(prices?.regular_price ?? ""), minorUnit);
  const current = minorUnitsToPen(String(prices?.price ?? ""), minorUnit);
  if (regular === null || regular <= 0) {
    return { item: null, issues: ["No hay un precio regular publicado en soles."] };
  }

  const promotional =
    current !== null && current > 0 && current < regular ? roundMoney(current) : null;
  const category = canonicalCategory(firstNamed(raw.categories));
  const brand = firstNamed(raw.brands);
  const slug = slugFromPermalink(permalink) || slugify(name);
  const presentation = presentationFromName(name);
  const description = stripHtml(
    typeof raw.short_description === "string" && raw.short_description.trim().length > 0
      ? raw.short_description
      : typeof raw.description === "string"
        ? raw.description
        : "",
  );
  const sku = typeof raw.sku === "string" && raw.sku.trim().length > 0 ? raw.sku.trim() : null;

  return {
    item: {
      externalId: `wc:${id}`,
      name,
      slug,
      description,
      sourceUrl: permalink,
      categoryName: category?.name ?? null,
      categorySlug: category ? slugify(category.name) : null,
      brandName: brand?.name ?? null,
      brandSlug: brand ? slugify(brand.name) : null,
      sku,
      regularPricePen: roundMoney(regular),
      promotionalPricePen: promotional,
      presentation,
      images: readImages(raw.images, name),
    },
    issues,
  };
}

function presentationFromName(name: string): string | null {
  const parts = name.split(/\s[—–-]\s/u);
  const presentation = parts.length > 1 ? parts[parts.length - 1]?.trim() : "";
  if (!presentation || presentation.length > 80) return null;
  return presentation;
}

function slugFromPermalink(permalink: string): string {
  const path = permalink.split("?")[0] ?? "";
  const segment = path.split("/").filter(Boolean).pop() ?? "";
  try {
    return slugify(decodeURIComponent(segment));
  } catch {
    return slugify(segment);
  }
}

function readImages(value: unknown, name: string): { url: string; alt: string }[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((image) => {
      if (!isRecord(image) || typeof image.src !== "string") return null;
      if (!image.src.startsWith("https://")) return null;
      const alt = typeof image.alt === "string" && image.alt.trim().length > 0 ? image.alt : name;
      return { url: image.src, alt: stripHtml(alt).slice(0, 180) };
    })
    .filter((image): image is { url: string; alt: string } => image !== null)
    .slice(0, 6);
}

function canonicalCategory(category: { name: string } | null): { name: string } | null {
  if (!category) return null;
  const alias = CATEGORY_SLUGS[slugify(category.name)];
  return alias ? { name: alias.name } : category;
}

function firstNamed(value: unknown): { name: string } | null {
  if (!Array.isArray(value)) return null;
  const found = value.find(
    (entry) => isRecord(entry) && typeof entry.name === "string" && entry.name.trim().length > 0,
  );
  if (!isRecord(found) || typeof found.name !== "string") return null;
  return { name: decodeHtml(found.name).trim() };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
