import { ShopProvider } from "@/lib/shop-store";
import { Nav } from "@/components/layout/Nav";
import { Hero } from "@/components/sections/Hero";
import { Shop } from "@/components/sections/Shop";
import { Checkout } from "@/components/sections/Checkout";
import { Automation } from "@/components/sections/Automation";
import { Footer } from "@/components/layout/Footer";

export default function Page() {
  return (
    <ShopProvider>
      <Nav />
      <main>
        <Hero />
        <Shop />
        <Checkout />
        <Automation />
      </main>
      <Footer />
    </ShopProvider>
  );
}
