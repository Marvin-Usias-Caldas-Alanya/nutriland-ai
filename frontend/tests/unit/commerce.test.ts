import { describe, expect, it } from "vitest";

import {
  availabilityLabel,
  commercialErrorMessage,
  effectiveUnitPrice,
  lineAmount,
  mapStoreProduct,
} from "@nutriland/shared";

const publishedProduct = {
  id: 4054,
  name: "PROVEN BLEND &#8212; 2 Libras",
  permalink: "https://nutrilandsport.pe/product/proven-blend-2-libras/",
  sku: "",
  short_description: "<p>Mezcla proteica.</p>",
  prices: {
    price: "19900",
    regular_price: "21900",
    currency_code: "PEN",
    currency_minor_unit: 2,
  },
  categories: [{ name: "Proteínas" }],
  brands: [{ name: "Gaspari nutrition" }],
  images: [{ src: "https://nutrilandsport.pe/imagen.jpg", alt: "" }],
};

describe("comercio", () => {
  it("usa la oferta solo cuando es menor que el precio regular", () => {
    expect(effectiveUnitPrice(219, 199)).toBe(199);
    expect(effectiveUnitPrice(219, 219)).toBe(219);
    expect(effectiveUnitPrice(null, 10)).toBeNull();
  });

  it("no deja que un descuento supere el importe de la línea", () => {
    expect(lineAmount(100, 2, 50)).toBe(150);
    expect(lineAmount(100, 1, 500)).toBe(0);
  });

  it("no presenta una existencia desconocida como stock cero", () => {
    expect(availabilityLabel("unknown", null)).toBe("Existencia no registrada");
    expect(availabilityLabel("in_stock", 0)).toBe("Sin existencias registradas");
  });

  it("normaliza un producto público sin inventar inventario", () => {
    const result = mapStoreProduct(publishedProduct);

    expect(result.item).toMatchObject({
      externalId: "wc:4054",
      name: "PROVEN BLEND — 2 Libras",
      slug: "proven-blend-2-libras",
      categorySlug: "proteinas",
      brandSlug: "gaspari-nutrition",
      regularPricePen: 219,
      promotionalPricePen: 199,
      presentation: "2 Libras",
      sku: null,
    });
    expect(result.item?.description).toBe("Mezcla proteica.");
    expect(JSON.stringify(result.item)).not.toContain("quantity");
  });

  it("rechaza un precio que no está en soles", () => {
    const result = mapStoreProduct({
      ...publishedProduct,
      prices: { ...publishedProduct.prices, currency_code: "USD" },
    });

    expect(result.item).toBeNull();
  });

  it("traduce los bloqueos comerciales", () => {
    expect(commercialErrorMessage("inventory_unknown")).toMatch(/existencia registrada/i);
  });
});
