import Image from "next/image";
import { deleteImage, makeCoverImage } from "@/app/admin/actions";

export function ImageManager({ images, name }: { images: { id: string; url: string }[]; name: string }) {
  if (!images.length) return <p className="rounded-[14px] border border-dashed border-white/10 p-6 text-center text-sm text-sage">Aucune photo. Ajoutez-en depuis le formulaire de modification.</p>;
  const [cover, ...rest] = images;
  return (
    <div className="grid content-start gap-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-ink-3 outline outline-1 outline-gold/30">
        <Image src={cover.url} alt={name} fill sizes="(max-width: 900px) 100vw, 420px" className="object-cover" priority />
        <span className="absolute top-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-[11px] font-semibold text-gold-light">Photo principale</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {images.map((img) => (
          <div key={img.id} className="group relative aspect-square overflow-hidden rounded-xl bg-ink-3 outline outline-1 outline-white/10">
            <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex gap-1 bg-ink/85 p-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
              {img.id !== cover.id && (
                <form action={makeCoverImage.bind(null, img.id)} className="flex-1"><button className="w-full rounded-md py-1 text-[10px] font-semibold text-gold-light hover:bg-white/10" title="Mettre en photo principale">Principale</button></form>
              )}
              <form action={deleteImage.bind(null, img.id)} className="flex-1"><button className="w-full rounded-md py-1 text-[10px] font-semibold text-coral hover:bg-white/10" title="Supprimer la photo">Supprimer</button></form>
            </div>
          </div>
        ))}
      </div>
      {rest.length === 0 && <p className="text-xs text-sage">Survolez une miniature pour la supprimer ou la mettre en avant.</p>}
    </div>
  );
}
