import type { NextApiRequest, NextApiResponse } from "next";
import { fetchProducts } from "@/lib/products";

export default async function handler(_: NextApiRequest, res: NextApiResponse) {
  try {
    const products = await fetchProducts();
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "https://sleeptechinsider.vercel.app";
    const urls = products
      .map(
        (product) => `<url>
  <loc>${baseUrl}/products/${product.slug}</loc>
  <lastmod>${new Date(product.updated_at ?? product.created_at).toISOString()}</lastmod>
</url>`
      )
      .join("\n");

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url>
  <loc>${baseUrl}</loc>
</url>
${urls}
</urlset>`;

    res.setHeader("Content-Type", "application/xml");
    res.status(200).send(sitemap);
  } catch (error) {
    res.status(500).json({ error: "Failed to build sitemap" });
  }
}

