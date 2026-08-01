import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { fetchShopifyProducts } from "@/lib/shopify";
import { ProductCard } from "@/components/shop/ProductCard";
import { CartDrawer } from "@/components/shop/CartDrawer";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "The Fashion City Shop — Curated Pieces" },
      { name: "description", content: "Shop curated fashion pieces from The Fashion City towers — secure checkout powered by Shopify." },
      { property: "og:title", content: "The Fashion City Shop — Curated Pieces" },
      { property: "og:description", content: "Browse and buy curated fashion pieces from The Fashion City." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const products = useQuery({ queryKey: ["shopify-products"], queryFn: () => fetchShopifyProducts(24) });

  return (
    <div className="min-h-screen bg-navy-deep text-marble">
      <header className="border-b border-gold/20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-display text-xl gold-text">
            The Fashion City
          </Link>
          <CartDrawer />
        </div>
      </header>

      <section className="border-b border-gold/20 py-14 text-center">
        <h1 className="font-display text-4xl gold-text md:text-5xl">The Boutique</h1>
        <p className="mx-auto mt-4 max-w-xl px-6 text-marble/70">
          Curated pieces from the towers of The Fashion City, delivered worldwide.
        </p>
      </section>

      <main className="mx-auto max-w-6xl px-6 py-12">
        {products.isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-gold" />
          </div>
        ) : products.data && products.data.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.data.map((p) => (
              <ProductCard key={p.node.id} product={p} />
            ))}
          </div>
        ) : (
          <p className="py-20 text-center text-marble/60">No products found</p>
        )}
      </main>
    </div>
  );
}
