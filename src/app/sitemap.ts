import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/products";
import { site } from "@/lib/site";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  return ["", "/products", "/policies/returns", "/policies/shipping", "/policies/privacy", ...products.map((p) => `/products/${p.slug}`)]
    .map((path) => ({ url: site.url + path }));
}
