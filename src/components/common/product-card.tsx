import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import type { Locale } from "@/libs/i18n";
import { formatCurrency } from "@/libs/utils";
import { Marquee3D } from "@/components/pages/marquee3d";

export type Product = {
  id: string;
  title: string;
  price: number;
  image: string;
};

export function ProductCard({ p, locale }: { p: Product; locale: Locale }) {
  return (
    <Card className="group border-0 shadow-none transition-transform duration-300 ease-out hover:-translate-y-1">
      <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-muted/40">
        <Image
          src={p.image}
          alt={p.title}
          fill
          className="object-cover transition-transform duration-300 ease-out will-change-transform group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none"
          sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 25vw"
        />
      </div>
      <CardContent className="px-0">
        <div className="mt-3 flex items-center justify-between">
          <p className="text-sm">{p.title}</p>
          <p className="text-sm font-semibold">
            {formatCurrency(p.price, locale)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
