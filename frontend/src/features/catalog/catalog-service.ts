import { callCommerce, getCommerceClient } from "@/features/commerce/commerce-client.ts";

export type CatalogItem = {
  id: string;
  name: string;
  slug: string;
  summary: string | null;
  category_name: string | null;
  category_slug: string | null;
  brand_name: string | null;
  brand_slug: string | null;
  variant_id: string | null;
  presentation: string | null;
  regular_price_pen: number | null;
  promotional_price_pen: number | null;
  availability_status: string | null;
  effective_price: number | null;
  image_url: string | null;
};

export type CatalogPageResult = { total: number; items: CatalogItem[] };

export type ProductDetails = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  brandName: string | null;
  brandSlug: string | null;
  sourceUrl: string | null;
  variants: {
    id: string;
    presentation: string | null;
    flavor: string | null;
    sku: string | null;
    regularPricePen: number | null;
    promotionalPricePen: number | null;
    effectivePricePen: number | null;
    availabilityStatus: string;
  }[];
  images: { url: string; alt: string }[];
  related: {
    name: string;
    slug: string;
    effectivePricePen: number | null;
    imageUrl: string | null;
  }[];
};

export type CatalogQuery = {
  query?: string;
  categorySlug?: string | null;
  brandSlug?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  sort?: "name" | "price_asc" | "price_desc";
  limit?: number;
  offset?: number;
};

export async function searchProducts(input: CatalogQuery = {}): Promise<CatalogPageResult> {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  return callCommerce<CatalogPageResult>(client, "search_products", {
    p_query: input.query ?? "",
    p_category_slug: input.categorySlug ?? null,
    p_brand_slug: input.brandSlug ?? null,
    p_min_price: input.minPrice ?? null,
    p_max_price: input.maxPrice ?? null,
    p_sort: input.sort ?? "name",
    p_limit: input.limit ?? 12,
    p_offset: input.offset ?? 0,
  });
}

export async function getProductDetails(slug: string): Promise<ProductDetails | null> {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  return callCommerce<ProductDetails | null>(client, "get_product_details", { p_slug: slug });
}

export async function recordProductView(productId: string): Promise<void> {
  const client = getCommerceClient();
  if (!client) return;
  await callCommerce<void>(client, "record_product_view", { p_product_id: productId });
}

export async function listFilterOptions(): Promise<{
  categories: { name: string; slug: string }[];
  brands: { name: string; slug: string }[];
}> {
  const client = getCommerceClient();
  if (!client) return { categories: [], brands: [] };
  const [categories, brands] = await Promise.all([
    client
      .from("categories")
      .select("name,slug")
      .eq("publication_status", "published")
      .order("name"),
    client.from("brands").select("name,slug").eq("publication_status", "published").order("name"),
  ]);
  if (categories.error) throw categories.error;
  if (brands.error) throw brands.error;
  return { categories: categories.data, brands: brands.data };
}

export function formatPen(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "Precio no publicado";
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return "Precio no publicado";
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
  }).format(amount);
}
