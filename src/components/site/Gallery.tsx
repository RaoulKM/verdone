"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ images }: { images: { url: string; alt: string }[] }) {
  const [i, setI] = useState(0);
  const cur = images[i];
  return (
    <div className="flex min-w-0 flex-1 basis-[520px] gap-4">
      {images.length > 1 && (
        <div className="flex w-[88px] flex-none flex-col gap-3">
          {images.map((img, n) => (
            <button key={img.url} type="button" aria-label={`Photo ${n + 1}`} onClick={() => setI(n)}
              className={`relative h-[88px] w-[88px] overflow-hidden bg-ink-3 ${n === i ? "outline outline-1 outline-offset-[3px] outline-gold-dark" : "opacity-75 hover:opacity-100"}`}>
              <Image src={img.url} alt="" fill sizes="88px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-[4/5] min-w-0 flex-1 overflow-hidden bg-ink-3">
        {cur ? <Image src={cur.url} alt={cur.alt} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-sage">Photo à venir</div>}
      </div>
    </div>
  );
}
