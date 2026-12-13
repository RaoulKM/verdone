/**
 * Import du catalogue réel (montres Curren) : 26 variantes, 3 photos chacune (studio, inclinée, coffret).
 *
 *   npm run db:import                 → ajoute ou met à jour les montres
 *   npm run db:import -- --masquer-demo → en plus, retire du site les 9 montres de démonstration (VRD-xxx)
 *
 * Les 2 variantes sans photo (9079 Marron foncé, 9052 Argent) sont créées mais pas publiées.
 *
 * Relançable sans risque : une montre déjà importée (même référence) voit sa fiche et ses photos
 * mises à jour, mais son stock et son coût de revient ne sont jamais modifiés.
 * Les photos sont dans public/images/catalogue/ (servies telles quelles par Next.js et Vercel).
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Gender } from "../src/generated/prisma/client";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL manquant dans .env");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

type Item = {
  reference: string;
  slug: string;
  name: string;
  shortLabel: string;
  gender: Gender;
  strap: string;
  description: string;
  salePrice: number;
  stock: number;
  featured: boolean;
  tag: string | null;
  published: boolean;
  images: { url: string; alt: string }[];
};

const items: Item[] = JSON.parse(readFileSync(join(__dirname, "catalogue-curren.json"), "utf8"));

async function main() {
  const brand = await prisma.brand.upsert({ where: { name: "Curren" }, update: {}, create: { name: "Curren" } });
  const vat = Number((await prisma.setting.findUnique({ where: { key: "vatRate" } }))?.value ?? 19.25);
  let created = 0, updated = 0;

  // Ordre inverse : avec le tri « Nouveautés », le site affiche les montres dans l'ordre du catalogue
  for (const it of [...items].reverse()) {
    const fiche = {
      slug: it.slug,
      name: it.name,
      brandId: brand.id,
      gender: it.gender,
      movement: "Quartz",
      strap: it.strap,
      waterResistance: "Résistante à l'eau",
      shortLabel: it.shortLabel,
      description: it.description,
      salePrice: it.salePrice,
      published: it.published,
      featured: it.featured,
      tag: it.tag,
    };
    const existing = await prisma.watch.findUnique({ where: { reference: it.reference }, select: { id: true } });
    if (existing) {
      await prisma.$transaction([
        prisma.watch.update({ where: { id: existing.id }, data: fiche }),
        prisma.watchImage.deleteMany({ where: { watchId: existing.id } }),
        prisma.watchImage.createMany({ data: it.images.map((im, position) => ({ watchId: existing.id, url: im.url, alt: im.alt, position })) }),
      ]);
      updated++;
    } else {
      await prisma.watch.create({
        data: {
          ...fiche,
          reference: it.reference,
          vatRate: vat,
          stockQty: it.stock,
          images: { create: it.images.map((im, position) => ({ url: im.url, alt: im.alt, position })) },
        },
      });
      created++;
    }
  }
  console.log(`✓ Catalogue Curren : ${created} montres ajoutées, ${updated} mises à jour`);

  if (process.argv.includes("--masquer-demo")) {
    const r = await prisma.watch.updateMany({ where: { reference: { startsWith: "VRD-" } }, data: { published: false, featured: false } });
    console.log(`✓ ${r.count} montres de démonstration retirées du site (toujours visibles dans le dashboard)`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
