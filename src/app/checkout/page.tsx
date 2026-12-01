import type { Metadata } from "next";
import { BASE_PATH } from "@/data/site";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Check out your Peak Side order.",
  alternates: { canonical: "/checkout/" },
  robots: { index: false, follow: true },
};

/** The checkout itself is the framework-free <ps-checkout> element (src/interactive/cart.ts). */
export default function CheckoutPage() {
  return (
    <div className="wrap pb-28 pt-8 sm:pt-12">
      <ps-checkout shop-href={`${BASE_PATH}/shop/`} policy-href={`${BASE_PATH}/shipping-returns/`} />
      <noscript>
        <p className="mt-6 text-[15px]">Checkout needs JavaScript turned on.</p>
      </noscript>
    </div>
  );
}
