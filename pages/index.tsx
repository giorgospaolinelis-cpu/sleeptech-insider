import Head from "next/head";
import Link from "next/link";
import useSWR from "swr";
import { fetchProducts, type Product } from "@/lib/products";

async function productFetcher(): Promise<Product[]> {
  return fetchProducts();
}

function Hero() {
  return (
    <header>
      <div className="badge-group">
        <span className="chip">Sleep Score Sunday</span>
        <span className="chip">Daily Curations</span>
        <span className="chip">Free Newsletter</span>
      </div>
      <h1 style={{ fontSize: "2.75rem", marginTop: "1.25rem", lineHeight: 1.15 }}>
        SleepTech Insider
      </h1>
      <p style={{ fontSize: "1.1rem", marginTop: "0.85rem", maxWidth: "640px" }}>
        Discover the smartest sleep gadgets—from Oura and Eight Sleep to Hatch and Whoop—with data-backed
        breakdowns and nightly routine ideas tailored for high performers, shift workers, and parents.
      </p>
      <a
        className="cta-button"
        href="#newsletter"
      >
        Join Sleep Score Sunday
      </a>
    </header>
  );
}

function ProductCard({ product }: { product: Product }) {
  const specs = product.specs ? Object.entries(product.specs) : [];

  return (
    <article className="card">
      {product.image_url ? (
        <img className="product-image" src={product.image_url} alt={product.title} />
      ) : null}
      <div className="badge-group">
        {product.category ? <span className="chip">{product.category}</span> : null}
        <span className="chip">Updated {new Date(product.created_at).toLocaleDateString()}</span>
      </div>
      <h2>
        <Link href={`/products/${product.slug}`}>{product.title}</Link>
      </h2>
      {product.headline ? <p style={{ marginBottom: "0.75rem" }}>{product.headline}</p> : null}
      {product.price ? (
        <p style={{ fontWeight: 600, marginBottom: "0.75rem" }}>Price: {product.price}</p>
      ) : null}
      {product.summary ? (
        <p style={{ marginBottom: "0.85rem" }}>{product.summary}</p>
      ) : (
        <p style={{ marginBottom: "0.85rem", fontStyle: "italic" }}>Summary updating shortly…</p>
      )}
      {specs.length ? (
        <ul style={{ marginBottom: "0.85rem", paddingLeft: "1.1rem" }}>
          {specs.map(([key, value]) => (
            <li key={key}>
              <strong>{key}:</strong> {value}
            </li>
          ))}
        </ul>
      ) : null}
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        {product.affiliate_url ? (
          <a
            className="cta-button"
            href={product.affiliate_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            View Latest Offer
          </a>
        ) : null}
        <Link href={`/products/${product.slug}`} className="cta-button" style={{ background: "#121a3a" }}>
          Deep Dive
        </Link>
      </div>
    </article>
  );
}

function Newsletter() {
  return (
    <section id="newsletter" className="card">
      <h2>Join Sleep Score Sunday</h2>
      <p style={{ marginTop: "0.75rem" }}>
        Weekly 5-minute email that connects gadget data with simple habits. No spam, unsubscribe anytime.
      </p>
      <form
        className="newsletter-form"
        action="/api/subscribe"
        method="post"
      >
        <input
          type="email"
          name="email"
          placeholder="you@example.com"
          required
        />
        <button type="submit">Subscribe free</button>
      </form>
    </section>
  );
}

export default function Home() {
  const { data: products, error, isLoading } = useSWR("products", productFetcher, {
    refreshInterval: 1000 * 60 * 10,
    revalidateOnFocus: false
  });

  return (
    <>
      <Head>
        <title>SleepTech Insider | Smart sleep gadgets & routines</title>
      </Head>
      <Hero />
      <main>
        <section className="grid">
          {isLoading && <p>Loading latest sleep gadgets…</p>}
          {error && <p style={{ color: "#ff8389" }}>Unable to load gadgets. Please refresh.</p>}
          {!isLoading && !error && products && products.length === 0 ? (
            <p>No products yet. Check back soon.</p>
          ) : null}
          {products?.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
        <Newsletter />
      </main>
      <footer>
        <p style={{ fontSize: "0.85rem", color: "#9aaacd" }}>
          Commission disclosure: We may earn affiliate commissions when you purchase via our links. Sleep better with
          transparency.
        </p>
      </footer>
    </>
  );
}

