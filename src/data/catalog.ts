import { products, categoryLabel, type Product } from "./products";
import { site } from "./site";
import manifest from "./image-manifest.json";
import type { Catalog } from "../interactive/cart";

const M = manifest as Record<string, unknown>;

/** Image used for a colourway in the bag and checkout: the transparent cut-out when one exists. */
export const bagImage = (c: Product["colorways"][number]) => {
  const front = c.spin?.front ?? c.images[0];
  return M[`${front}-cut`] ? `${front}-cut` : front;
};

/** Products that can be bought on the site: priced, with sizes, and in stock or on pre-order. */
export const buyable = (p: Product) => p.price !== null && p.sizes.length > 0 && (p.inStock || !!p.comingSoon);

/**
 * The only product data the bag and checkout trust (rendered as <script id="ps-catalog">).
 * `href` and `img` turn a product / image name into a URL for the page it's used on.
 */
export function buildCatalog(href: (p: Product) => string, img: (name: string) => string): Catalog {
  return {
    items: Object.fromEntries(
      products.filter(buyable).map((p) => [
        p.slug,
        {
          name: p.name,
          price: p.price as number,
          href: href(p),
          kind: categoryLabel(p.category),
          preorder: !!p.comingSoon,
          sizes: p.sizes,
          colours: p.colorways.map((c) => ({ name: c.name, img: img(bagImage(c)) })),
        },
      ])
    ),
    promo: { code: site.promo.code, label: site.promo.label },
    processing: site.policies.processing,
    email: site.email,
  };
}
