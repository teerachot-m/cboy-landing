import Image from "next/image"

export function HeroCover({ title }: { title: string }) {
  return (
    <section className="relative h-[46vh] supports-[height:100svh]:h-[46svh] min-h-[380px] w-full overflow-hidden">
      <Image
        src="https://images.unsplash.com/photo-1752041593295-29a7546096e4"
        alt=""
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute inset-0 grid place-items-center">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white">
          {title}
        </h1>
      </div>
    </section>
  )
}
