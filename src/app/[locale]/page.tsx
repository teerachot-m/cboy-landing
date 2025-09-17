import type { Locale } from "@/libs/i18n";
import { t, locales } from "@/libs/i18n";
import { HeroCover } from "@/components/pages/hero-cover";
import { CollectionIntro } from "@/components/pages/collection-intro";
import { ProductCard, type Product } from "@/components/common/product-card";
import { Globe } from "@/components/ui/globe";
import { Marquee3D } from "@/components/pages/marquee3d";

const products: Product[] = [
  {
    id: "1",
    title: "CBOY T-Shirt",
    price: 690,
    image: "https://images.unsplash.com/photo-1522724514897-24b0eb7ba3ea",
  },
  {
    id: "2",
    title: "CBOY Hoodie",
    price: 1590,
    image: "https://images.unsplash.com/photo-1517942420142-6a296f9ee4b1",
  },
  {
    id: "3",
    title: "CBOY Cap",
    price: 490,
    image: "https://images.unsplash.com/photo-1516826957135-700dedea698c",
  },
  {
    id: "4",
    title: "CBOY Tote",
    price: 390,
    image: "https://images.unsplash.com/photo-1630381260512-e3fe55c11973",
  },
  {
    id: "5",
    title: "CBOY Mug",
    price: 290,
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93",
  },
  {
    id: "6",
    title: "CBOY Sticker",
    price: 90,
    image: "https://images.unsplash.com/photo-1503602642458-232111445657",
  },
  {
    id: "7",
    title: "CBOY Poster",
    price: 190,
    image: "https://images.unsplash.com/photo-1494526585095-c41746248156",
  },
  {
    id: "8",
    title: "CBOY Phone Case",
    price: 390,
    image: "https://images.unsplash.com/photo-1613294064031-8935937266f4",
  },
  {
    id: "9",
    title: "CBOY Socks",
    price: 290,
    image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f",
  },
  {
    id: "10",
    title: "CBOY Jacket",
    price: 1990,
    image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c",
  },
];

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const L = (key: string) => t(locale, key);

  return (
    <main>
      <HeroCover title={L("home.heroTitle")} />
      <CollectionIntro locale={locale} />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} p={p} locale={locale} />
          ))}
        </div>
      </section>
      <Marquee3D />
    </main>
  );
}

export function generateStaticParams() {
  return (locales as readonly string[]).map((lc) => ({ locale: lc }));
}
