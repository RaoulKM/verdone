"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ images }: { images: { url: string; alt: string }[] }) {
  const [i, setI] = useState(0);
  const cur = images[i];
  return (
    <div className="flex min-w-0 flex-1 flex-col-reverse gap-3 sm:flex-row sm:gap-4 md:basis-[520px]">
      {images.length > 1 && (
        <div className="flex flex-none gap-2.5 overflow-x-auto sm:w-[88px] sm:flex-col sm:gap-3">
          {images.map((img, n) => (
            <button key={img.url} type="button" aria-label={`Photo ${n + 1}`} onClick={() => setI(n)}
              className={`relative h-[72px] w-[72px] flex-none overflow-hidden transition-opacity sm:h-[88px] sm:w-[88px] bg-ink-3 ${n === i ? "outline outline-1 outline-offset-[3px] outline-gold-dark" : "opacity-75 hover:opacity-100"}`}>
              <Image src={img.url} alt="" fill sizes="88px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-[4/5] min-w-0 flex-1 overflow-hidden bg-ink-3">
        {cur ? <Image key={cur.url} src={cur.url} alt={cur.alt} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="v-page object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-sage">Photo à venir</div>}
      </div>
    </div>
  );
}
