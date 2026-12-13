/**
 * Import du catalogue réel (montres Curren) : 26 variantes, 3 photos chacune (studio, inclinée, coffret).
 *
 *   npm run db:import                 → ajoute ou met à jour les montres
 *   npm run db:import -- --masquer-demo → en plus, retire du site les 9 montres de démonstration (VRD-xxx)
 *
 * Les 2 variantes sans photo (9079 Marron foncé, 9052 Argent) sont créées mais pas publiées.
 *
 * Le stock de départ est enregistré comme un arrivage (E-xxxx) au prix d'achat indiqué dans le JSON,
 * pour que le coût de revient et les marges soient justes.
 *
 * Relançable sans risque : une montre déjà importée (même référence) voit sa fiche et ses photos
 * mises à jour. Son stock n'est jamais modifié, et l'arrivage de départ n'est créé qu'une fois.
 * Les photos sont dans public/images/catalogue/ (servies telles quelles par Next.js et Vercel).
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Gender } from "../src/generated/prisma/client";
import { landedCost } from "../src/lib/calc";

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
  /** Prix d'achat unitaire (FCFA) : sert au coût de revient et aux marges */
  purchasePrice: number;
  featured: boolean;
  tag: string | null;
  published: boolean;
  images: { url: string; alt: string }[];
};

const STOCK_NOTE = "Stock initial (import catalogue Curren)";
const items: Item[] = JSON.parse(readFileSync(join(__dirname, "catalogue-curren.json"), "utf8"));

async function main() {
  const brand = await prisma.brand.upsert({ where: { name: "Curren" }, update: {}, create: { name: "Curren" } });
  const vat = Number((await prisma.setting.findUnique({ where: { key: "vatRate" } }))?.value ?? 19.25);
  const supplier = await prisma.supplier.upsert({ where: { name: "NJ Global Trade" }, update: {}, create: { name: "NJ Global Trade" } });
  let created = 0, updated = 0, entries = 0;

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
    let watchId: string;
    if (existing) {
      watchId = existing.id;
      await prisma.$transaction([
        prisma.watch.update({ where: { id: watchId }, data: fiche }),
        prisma.watchImage.deleteMany({ where: { watchId } }),
        prisma.watchImage.createMany({ data: it.images.map((im, position) => ({ watchId, url: im.url, alt: im.alt, position })) }),
      ]);
      updated++;
    } else {
      const w = await prisma.watch.create({
        data: {
          ...fiche,
          reference: it.reference,
          vatRate: vat,
          images: { create: it.images.map((im, position) => ({ url: im.url, alt: im.alt, position })) },
        },
      });
      watchId = w.id;
      created++;
    }

    // Arrivage de départ (une seule fois par montre)
    const hasEntry = await prisma.stockEntry.count({ where: { watchId, note: STOCK_NOTE } });
    if (!hasEntry && it.stock > 0) {
      const c = landedCost({ quantity: it.stock, unitPurchasePrice: it.purchasePrice, shippingTotal: 0, dutyRate: 0 });
      await prisma.$transaction(async (tx) => {
        const last = await tx.stockEntry.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
        const n = last ? Number(last.number.split("-")[1]) + 1 : 1;
        await tx.stockEntry.create({
          data: {
            number: `E-${String(n).padStart(4, "0")}`, watchId, supplierId: supplier.id, quantity: it.stock,
            unitPurchasePrice: it.purchasePrice, shippingTotal: 0, dutyRate: 0, note: STOCK_NOTE, ...c,
          },
        });
        const w = await tx.watch.findUniqueOrThrow({ where: { id: watchId }, select: { stockQty: true, avgCost: true } });
        // Si la montre avait déjà du stock (import précédent sans arrivage), on ne fait que fixer le coût de revient
        await tx.watch.update({
          where: { id: watchId },
          data: w.stockQty > 0 ? { avgCost: c.unitLandedCost } : { stockQty: it.stock, avgCost: c.unitLandedCost },
        });
      });
      entries++;
    }
  }
  console.log(`✓ Catalogue Curren : ${created} montres ajoutées, ${updated} mises à jour, ${entries} arrivages de stock`);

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
