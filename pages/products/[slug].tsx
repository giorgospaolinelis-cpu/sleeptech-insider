import { GetStaticPaths, GetStaticProps } from "next";
import Head from "next/head";
import Link from "next/link";
import { fetchProductBySlug, fetchProducts, type Product } from "@/lib/products";

type ProductPageProps = {
  product: Product;
};

export default function ProductPage({ product }: ProductPageProps) {
  const specs = product.specs ? Object.entries(product.specs) : [];

  return (
    <>
      <Head>
        <title>{product.title} | SleepTech Insider</title>
        <meta
          name="description"
          content={product.summary ?? "Sleep technology insights from SleepTech Insider."}
        />
      </Head>
      <header>
        <Link href="/">← Back to all gadgets</Link>
      </header>
      <main>
        <article className="card">
          {product.image_url ? (
            <img className="product-image" src={product.image_url} alt={product.title} />
          ) : null}
          <div className="badge-group">
            {product.category ? <span className="chip">{product.category}</span> : null}
            <span className="chip">Updated {new Date(product.updated_at ?? product.created_at).toLocaleDateString()}</span>
          </div>
          <h1 style={{ fontSize: "2.25rem", marginTop: "1.25rem" }}>{product.title}</h1>
          {product.headline ? <p style={{ marginTop: "0.75rem" }}>{product.headline}</p> : null}
          {product.price ? (
            <p style={{ fontWeight: 600, marginTop: "0.75rem" }}>Price snapshot: {product.price}</p>
          ) : null}
          <section style={{ marginTop: "1.25rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>Why it matters</h2>
            <p>{product.summary ?? "We are synthesizing data-backed insights for this device. Check back soon!"}</p>
          </section>
          {specs.length ? (
            <section style={{ marginTop: "1.25rem" }}>
              <h2 style={{ fontSize: "1.35rem", marginBottom: "0.5rem" }}>Specs at a glance</h2>
              <ul style={{ paddingLeft: "1.25rem" }}>
                {specs.map(([key, value]) => (
                  <li key={key} style={{ marginBottom: "0.35rem" }}>
                    <strong>{key}:</strong> {value}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <section style={{ marginTop: "1.25rem" }}>
            <h2 style={{ fontSize: "1.35rem", marginBottom: "0.5rem" }}>Nightly routine integration</h2>
            <p>
              Combine device insights with consistent bedtimes, light exposure, and temperature control. Try pairing it
              with evening wind-down rituals, a 10-minute HRV breathing session, and a quick check of your readiness
              score each morning to inform training.
            </p>
          </section>
          <div style={{ marginTop: "1.5rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            {product.affiliate_url ? (
              <a
                className="cta-button"
                href={product.affiliate_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Check latest price
              </a>
            ) : null}
            {product.source_url ? (
              <a
                className="cta-button"
                style={{ background: "#121a3a" }}
                href={product.source_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit manufacturer
              </a>
            ) : null}
          </div>
        </article>
      </main>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const products = await fetchProducts();
  const paths = products.map((product) => ({ params: { slug: product.slug } }));

  return {
    paths,
    fallback: "blocking"
  };
};

export const getStaticProps: GetStaticProps<ProductPageProps> = async ({ params }) => {
  const slug = params?.slug as string;
  const product = await fetchProductBySlug(slug);

  if (!product) {
    return {
      notFound: true
    };
  }

  return {
    props: { product },
    revalidate: 60 * 30
  };
};

