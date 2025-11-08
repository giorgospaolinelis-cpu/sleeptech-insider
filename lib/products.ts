import { supabase } from "./supabaseClient";

export type Product = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  affiliate_url: string | null;
  image_url: string | null;
  category: string | null;
  headline: string | null;
  price: string | null;
  specs: Record<string, string> | null;
  created_at: string;
  updated_at?: string;
};

export async function fetchProducts(limit = 24): Promise<Product[]> {
  let query = supabase.from<Product>("products").select("*").order("created_at", { ascending: false });
  if (limit > 0) {
    query = query.limit(limit);
  }
  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to load products: ${error.message}`);
  }

  return data ?? [];
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from<Product>("products")
    .select("*")
    .eq("slug", slug)
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load product: ${error.message}`);
  }

  return data ?? null;
}

