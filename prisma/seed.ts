/**
 * Données de départ Verdone.
 *  - Crée (ou met à jour) le compte administrateur à partir de ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME.
 *  - Ajoute les paramètres par défaut.
 *  - Ajoute un catalogue de démonstration (9 montres, arrivages, ventes sur 12 mois)
 *    seulement si la base ne contient encore aucune montre. Pour l'éviter : SEED_DEMO=false
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type PaymentMethod } from "../src/generated/prisma/client";
import { landedCost, saleBreakdown, weightedAverage } from "../src/lib/calc";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL manquant dans .env");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

const DEFAULTS: Record<string, string> = {
  vatRate: "19.25",
  currency: "FCFA",
  targetRevenue: "6000000",
  targetSales: "30",
  targetMargin: "30",
  whatsapp: "",
  phone: "",
  email: "",
  address: "",
  city: "Douala",
  warranty: "Garantie 2 ans",
  delivery: "Livraison offerte à Douala et Yaoundé",
};

const DEMO = [
  { name: "Émeraude 38", img: "p1", gender: "MIXTE", brand: "Verdone", mvt: "Automatique", d: 38, strap: "Acier", label: "Or · Cadran vert", price: 285000, buy: 140000, featured: true, tag: "Signature" },
  { name: "Ivoire 36", img: "p2", gender: "FEMME", brand: "Verdone", mvt: "Quartz", d: 36, strap: "Cuir", label: "Acier · Cadran ivoire", price: 195000, buy: 92000, featured: true, tag: null },
  { name: "Nuit 41", img: "p3", gender: "HOMME", brand: "Arcadia", mvt: "Automatique", d: 41, strap: "Acier", label: "Acier · Cadran noir", price: 340000, buy: 168000, featured: true, tag: "Nouveau" },
  { name: "Forêt 42", img: "p4", gender: "HOMME", brand: "Arcadia", mvt: "Automatique", d: 42, strap: "Cuir", label: "Bronze · Cadran forêt", price: 315000, buy: 155000, featured: false, tag: null },
  { name: "Acier 40", img: "p5", gender: "HOMME", brand: "Lumen", mvt: "Quartz", d: 40, strap: "Acier", label: "Acier brossé", price: 225000, buy: 108000, featured: true, tag: null },
  { name: "Héritage 39", img: "p6", gender: "MIXTE", brand: "Verdone", mvt: "Manuel", d: 39, strap: "Cuir", label: "Or rose · Cadran crème", price: 365000, buy: 182000, featured: false, tag: "Édition limitée" },
  { name: "Céleste 34", img: "p7", gender: "FEMME", brand: "Lumen", mvt: "Quartz", d: 34, strap: "Maille milanaise", label: "Doré · Nacre", price: 175000, buy: 82000, featured: true, tag: null },
  { name: "Sentinelle 42", img: "p8", gender: "HOMME", brand: "Arcadia", mvt: "Automatique", d: 42, strap: "Caoutchouc", label: "Plongée · 20 ATM", price: 395000, buy: 198000, featured: false, tag: null },
  { name: "Racine 40", img: "p9", gender: "MIXTE", brand: "Lumen", mvt: "Quartz", d: 40, strap: "Cuir", label: "Acier · Cadran sable", price: 165000, buy: 76000, featured: false, tag: null },
] as const;

// Générateur pseudo-aléatoire reproductible
let s = 42;
const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
const slug = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  // 1. Administrateur
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email || password.length < 8) throw new Error("Renseignez ADMIN_EMAIL et ADMIN_PASSWORD (8 caractères minimum) dans .env");
  const admin = await prisma.user.upsert({
    where: { email },
    update: { passwordHash: await bcrypt.hash(password, 12), role: "ADMIN" },
    create: { email, name: process.env.ADMIN_NAME || "Administrateur", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) },
  });
  console.log(`✓ Administrateur : ${admin.email}`);

  // 2. Paramètres (sans écraser ceux déjà modifiés)
  for (const [key, value] of Object.entries(DEFAULTS)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log("✓ Paramètres");

  // 3. Démo
  if (process.env.SEED_DEMO === "false") return;
  if ((await prisma.watch.count()) > 0) {
    console.log("• Catalogue déjà présent : démo ignorée");
    return;
  }
  const supplier = await prisma.supplier.create({ data: { name: "Atelier Genève Import" } });
  const supplier2 = await prisma.supplier.create({ data: { name: "Dubaï Watch Trading" } });

  const now = new Date();
  const start = new Date(now.getFullYear() - 1, now.getMonth(), 1);
  let e = 0, f = 0;
  const methods: PaymentMethod[] = ["MOBILE_MONEY", "MOBILE_MONEY", "ESPECES", "CARTE", "VIREMENT"];
  const clients = ["A. Mballa", "C. Ngo Biyong", "J. Fotso", "M. Tchoua", "P. Essomba", "R. Kamga", "S. Nkoulou", null];

  for (const [i, m] of DEMO.entries()) {
    const brand = await prisma.brand.upsert({ where: { name: m.brand }, update: {}, create: { name: m.brand } });
    const w = await prisma.watch.create({
      data: {
        name: m.name, slug: slug(m.name), reference: `VRD-${String(101 + i)}`, brandId: brand.id, gender: m.gender,
        movement: m.mvt, diameterMm: m.d, caseMaterial: "Acier 316L", strap: m.strap, glass: "Saphir", waterResistance: "5 ATM",
        shortLabel: m.label, salePrice: m.price, vatRate: 19.25, published: true, featured: m.featured, tag: m.tag,
        description: `${m.name} : une montre ${m.mvt.toLowerCase()} de ${m.d} mm, pensée pour durer. Boîtier en acier, verre saphir, bracelet ${m.strap.toLowerCase()}.`,
        images: { create: [{ url: `/images/demo/${m.img}.jpg`, alt: m.name, position: 0 }] },
      },
    });

    // Événements chronologiques : arrivages tous les 4 mois, ventes réparties
    type Ev = { at: Date; kind: "in" | "out"; qty?: number };
    const evs: Ev[] = [];
    for (let k = 0; k < 4; k++) evs.push({ at: new Date(start.getTime() + (k * 4 * 30 + 2 + i) * 86400_000), kind: "in", qty: 4 + Math.floor(rnd() * 4) });
    const nSales = 6 + Math.floor(rnd() * 8);
    for (let k = 0; k < nSales; k++) evs.push({ at: new Date(start.getTime() + (10 + rnd() * (now.getTime() - start.getTime() - 11 * 86400_000) / 86400_000) * 86400_000), kind: "out" });
    evs.sort((a, b) => a.at.getTime() - b.at.getTime());

    let stock = 0, avg = 0;
    for (const ev of evs) {
      if (ev.kind === "in") {
        const buy = Math.round((m.buy * (0.95 + rnd() * 0.1)) / 1000) * 1000;
        const c = landedCost({ quantity: ev.qty!, unitPurchasePrice: buy, shippingTotal: 15000 * ev.qty!, dutyRate: 30 });
        await prisma.stockEntry.create({
          data: { number: `E-${String(++e).padStart(4, "0")}`, watchId: w.id, supplierId: (i + e) % 3 ? supplier.id : supplier2.id, receivedAt: ev.at, quantity: ev.qty!, unitPurchasePrice: buy, shippingTotal: 15000 * ev.qty!, dutyRate: 30, createdById: admin.id, ...c },
        });
        avg = weightedAverage(stock, avg, ev.qty!, c.unitLandedCost);
        stock += ev.qty!;
      } else {
        if (stock < 1) continue;
        const discount = rnd() < 0.25 ? 10000 : 0;
        const b = saleBreakdown({ unitPriceTtc: m.price, discount, vatApplied: true, vatRate: 19.25, unitCost: avg });
        const recent = now.getTime() - ev.at.getTime() < 20 * 86400_000;
        await prisma.sale.create({
          data: {
            number: `F-${String(++f).padStart(4, "0")}`, watchId: w.id, soldAt: ev.at, customerName: pick(clients), unitPriceTtc: m.price, discount,
            vatApplied: true, vatRate: 19.25, totalTtc: b.totalTtc, vatAmount: b.vatAmount, totalHt: b.totalHt, unitCost: avg, margin: b.margin,
            paymentMethod: pick(methods), paymentStatus: recent && rnd() < 0.3 ? "ACOMPTE" : "PAYE", createdById: admin.id,
          },
        });
        stock -= 1;
      }
    }
    await prisma.watch.update({ where: { id: w.id }, data: { stockQty: stock, avgCost: avg } });
  }

  // Les numéros E/F doivent suivre l'ordre chronologique : on renumérote
  const entries = await prisma.stockEntry.findMany({ orderBy: { receivedAt: "asc" }, select: { id: true } });
  const sales = await prisma.sale.findMany({ orderBy: { soldAt: "asc" }, select: { id: true } });
  await prisma.$transaction([
    ...entries.map((x, k) => prisma.stockEntry.update({ where: { id: x.id }, data: { number: `TMP-E-${k}` } })),
    ...sales.map((x, k) => prisma.sale.update({ where: { id: x.id }, data: { number: `TMP-F-${k}` } })),
  ]);
  await prisma.$transaction([
    ...entries.map((x, k) => prisma.stockEntry.update({ where: { id: x.id }, data: { number: `E-${String(k + 1).padStart(4, "0")}` } })),
    ...sales.map((x, k) => prisma.sale.update({ where: { id: x.id }, data: { number: `F-${String(k + 1).padStart(4, "0")}` } })),
  ]);

  await prisma.contactRequest.create({ data: { name: "Client démo", phone: "+237 6 90 00 00 00", message: "Bonjour, la Émeraude 38 est-elle disponible en boutique ce samedi ?", watchId: (await prisma.watch.findFirst({ where: { slug: "emeraude-38" } }))?.id } });
  console.log(`✓ Démo : ${DEMO.length} montres, ${entries.length} arrivages, ${sales.length} ventes`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
