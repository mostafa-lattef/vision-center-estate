import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";
import { formatMoney, type ShopifyProduct } from "@/lib/shopify";

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const addItem = useCartStore((state) => state.addItem);
  const isLoading = useCartStore((state) => state.isLoading);
  const node = product.node;
  const variant = node.variants.edges[0]?.node;
  const image = node.images.edges[0]?.node;

  const handleAddToCart = async () => {
    if (!variant) return;
    await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions ?? [],
    });
    toast.success(`${node.title} added to cart`, { position: "top-center" });
  };

  return (
    <article className="group overflow-hidden rounded-sm border border-gold/25 bg-navy-deep/60">
      <Link to="/product/$handle" params={{ handle: node.handle }} className="block">
        <div className="aspect-square overflow-hidden bg-navy">
          {image ? (
            <img
              src={image.url}
              alt={image.altText ?? node.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-4xl text-gold/40">◇</div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-display text-lg text-marble">{node.title}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-marble/60">{node.description}</p>
          <p className="mt-2 font-display text-base gold-text">
            {formatMoney(node.priceRange.minVariantPrice.amount, node.priceRange.minVariantPrice.currencyCode)}
          </p>
        </div>
      </Link>
      <div className="px-4 pb-4">
        <Button onClick={handleAddToCart} disabled={isLoading || !variant?.availableForSale} className="w-full">
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : variant?.availableForSale ? "Add to Cart" : "Sold out"}
        </Button>
      </div>
    </article>
  );
}
