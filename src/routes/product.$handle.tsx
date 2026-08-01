import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fetchShopifyProduct, formatMoney } from "@/lib/shopify";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { useCartStore } from "@/stores/cartStore";

export const Route = createFileRoute("/product/$handle")({
  head: () => ({
    meta: [
      { title: "Product — The Fashion City Shop" },
      { name: "description", content: "Product details and secure Shopify checkout at The Fashion City boutique." },
      { property: "og:title", content: "Product — The Fashion City Shop" },
      { property: "og:description", content: "Product details and secure Shopify checkout at The Fashion City boutique." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { handle } = Route.useParams();
  const [variantIndex, setVariantIndex] = useState(0);
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);

  const query = useQuery({ queryKey: ["shopify-product", handle], queryFn: () => fetchShopifyProduct(handle) });
  const node = query.data?.node;
  const variants = node?.variants.edges ?? [];
  const variant = variants[variantIndex]?.node;
  const image = node?.images.edges[0]?.node;

  const handleAdd = async () => {
    if (!query.data || !variant) return;
    await addItem({
      product: query.data,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions ?? [],
    });
    toast.success(`${node?.title} added to cart`, { position: "top-center" });
  };

  return (
    <div className="min-h-screen bg-navy-deep text-marble">
      <header className="border-b border-gold/20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/shop" className="font-display text-xl gold-text">
            ← The Boutique
          </Link>
          <CartDrawer />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        {query.isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-gold" />
          </div>
        ) : !node ? (
          <p className="py-20 text-center text-marble/60">Product not found</p>
        ) : (
          <div className="grid gap-10 md:grid-cols-2">
            <div className="aspect-square overflow-hidden rounded-sm border border-gold/25 bg-navy">
              {image ? (
                <img src={image.url} alt={image.altText ?? node.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center font-display text-6xl text-gold/40">◇</div>
              )}
            </div>
            <div>
              <h1 className="font-display text-3xl gold-text">{node.title}</h1>
              <p className="mt-3 font-display text-xl text-marble">
                {variant ? formatMoney(variant.price.amount, variant.price.currencyCode) : ""}
              </p>
              <p className="mt-5 whitespace-pre-line text-marble/70">{node.description}</p>

              {variants.length > 1 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {variants.map((v, i) => (
                    <button
                      key={v.node.id}
                      onClick={() => setVariantIndex(i)}
                      className={[
                        "rounded-sm border px-3 py-1.5 text-sm transition",
                        i === variantIndex ? "border-gold bg-gold/10 text-gold" : "border-marble/25 text-marble/70",
                      ].join(" ")}
                    >
                      {v.node.title}
                    </button>
                  ))}
                </div>
              )}

              <Button onClick={handleAdd} disabled={isLoading || !variant?.availableForSale} className="mt-8 w-full sm:w-auto">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : variant?.availableForSale ? "Add to Cart" : "Sold out"}
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
