"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/session";
import { requireUser } from "@/lib/auth";
import { landedCost, saleBreakdown, weightedAverage } from "@/lib/calc";
import { nextNumber } from "@/lib/numbering";
import { slugify } from "@/lib/format";
import { saveImage, removeImage, isBlobUrl, toMediaPath } from "@/lib/uploads";
import { DEFAULT_SETTINGS, type SettingKey } from "@/lib/settings";

export type FormState = { error?: string; ok?: string } | undefined;

const int = (min = 0) => z.coerce.number().int().min(min);
const dec = z.coerce.number().min(0).max(100);
const optStr = z.string().trim().max(500).optional().transform((v) => (v ? v : null));

function fail(e: unknown): FormState {
  if (e instanceof z.ZodError) return { error: e.issues.map((i) => i.message).join(" · ") };
  if (e instanceof Error) return { error: e.message };
  return { error: "Une erreur est survenue" };
}

function revalidateAll() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

/* ---------------- Auth ---------------- */

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "E-mail ou mot de passe incorrect" };
  }
  await createSession({ userId: user.id, name: user.name, role: user.role });
  redirect("/admin");
}

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}

/* ---------------- Catalogue ---------------- */

const watchSchema = z.object({
  name: z.string().trim().min(2, "Nom du modèle requis").max(120),
  reference: z.string().trim().min(2, "Référence requise").max(60),
  brandName: z.string().trim().max(80).optional(),
  gender: z.enum(["HOMME", "FEMME", "MIXTE"]),
  movement: optStr,
  diameterMm: z.coerce.number().int().min(0).max(80).optional().transform((v) => (v ? v : null)),
  caseMaterial: optStr,
  strap: optStr,
  glass: optStr,
  waterResistance: optStr,
  shortLabel: optStr,
  description: z.string().trim().max(4000).optional().transform((v) => (v ? v : null)),
  salePrice: int(0),
  vatRate: dec,
  alertThreshold: int(0),
  tag: optStr,
  published: z.boolean(),
  featured: z.boolean(),
});

function readWatch(form: FormData) {
  return watchSchema.parse({
    ...Object.fromEntries(form),
    published: form.get("published") === "on",
    featured: form.get("featured") === "on",
  });
}

async function brandId(name?: string) {
  if (!name) return null;
  const b = await prisma.brand.upsert({ where: { name }, update: {}, create: { name } });
  return b.id;
}

async function uniqueSlug(base: string, exceptId?: string) {
  let slug = slugify(base) || "montre";
  for (let i = 2; ; i++) {
    const hit = await prisma.watch.findUnique({ where: { slug }, select: { id: true } });
    if (!hit || hit.id === exceptId) return slug;
    slug = `${slugify(base)}-${i}`;
  }
}

async function attachImages(watchId: string, form: FormData) {
  const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  // Photos déjà envoyées sur Vercel Blob par le navigateur
  const urls = form.getAll("imageUrls").map(String).filter(isBlobUrl);
  if (!files.length && !urls.length) return;
  let pos = await prisma.watchImage.count({ where: { watchId } });
  for (const url of urls.slice(0, 8)) {
    await prisma.watchImage.create({ data: { watchId, url: toMediaPath(url), position: pos++ } });
  }
  for (const f of files.slice(0, Math.max(0, 8 - urls.length))) {
    const url = await saveImage(f);
    await prisma.watchImage.create({ data: { watchId, url, position: pos++ } });
  }
}

export async function createWatch(_: FormState, form: FormData): Promise<FormState> {
  await requireUser();
  let id: string;
  try {
    const d = readWatch(form);
    const { brandName, ...rest } = d;
    const w = await prisma.watch.create({
      data: { ...rest, slug: await uniqueSlug(`${d.name}-${d.reference}`), brandId: await brandId(brandName) },
    });
    id = w.id;
    await attachImages(id, form);
  } catch (e) {
    if (String(e).includes("Unique constraint")) return { error: "Cette référence existe déjà" };
    return fail(e);
  }
  revalidateAll();
  redirect(`/admin/catalogue/${id}`);
}

export async function updateWatch(id: string, _: FormState, form: FormData): Promise<FormState> {
  await requireUser();
  try {
    const d = readWatch(form);
    const { brandName, ...rest } = d;
    await prisma.watch.update({ where: { id }, data: { ...rest, brandId: await brandId(brandName) } });
    await attachImages(id, form);
  } catch (e) {
    if (String(e).includes("Unique constraint")) return { error: "Cette référence existe déjà" };
    return fail(e);
  }
  revalidateAll();
  return { ok: "Fiche enregistrée" };
}

export async function deleteImage(imageId: string) {
  await requireUser();
  const img = await prisma.watchImage.delete({ where: { id: imageId } });
  await removeImage(img.url);
  revalidateAll();
}

export async function makeCoverImage(imageId: string) {
  await requireUser();
  const img = await prisma.watchImage.findUniqueOrThrow({ where: { id: imageId } });
  const all = await prisma.watchImage.findMany({ where: { watchId: img.watchId }, orderBy: { position: "asc" } });
  const ordered = [img, ...all.filter((i) => i.id !== img.id)];
  await prisma.$transaction(ordered.map((i, position) => prisma.watchImage.update({ where: { id: i.id }, data: { position } })));
  revalidateAll();
}

export async function togglePublished(id: string) {
  await requireUser();
  const w = await prisma.watch.findUniqueOrThrow({ where: { id }, select: { published: true } });
  await prisma.watch.update({ where: { id }, data: { published: !w.published } });
  revalidateAll();
}

/* ---------------- Stock ---------------- */

const entrySchema = z.object({
  watchId: z.string().min(1, "Choisissez une montre"),
  supplierName: z.string().trim().max(80).optional(),
  receivedAt: z.coerce.date(),
  quantity: int(1),
  unitPurchasePrice: int(0),
  shippingTotal: int(0),
  dutyRate: dec,
  invoiceRef: optStr,
  note: optStr,
});

export async function createStockEntry(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  try {
    const d = entrySchema.parse(Object.fromEntries(form));
    const c = landedCost(d);
    const supplierId = d.supplierName
      ? (await prisma.supplier.upsert({ where: { name: d.supplierName }, update: {}, create: { name: d.supplierName } })).id
      : null;
    await prisma.$transaction(async (tx) => {
      const w = await tx.watch.findUniqueOrThrow({ where: { id: d.watchId }, select: { stockQty: true, avgCost: true } });
      await tx.stockEntry.create({
        data: {
          number: await nextNumber(tx, "E"),
          watchId: d.watchId,
          supplierId,
          receivedAt: d.receivedAt,
          quantity: d.quantity,
          unitPurchasePrice: d.unitPurchasePrice,
          shippingTotal: d.shippingTotal,
          dutyRate: d.dutyRate,
          invoiceRef: d.invoiceRef,
          note: d.note,
          createdById: user.id,
          ...c,
        },
      });
      await tx.watch.update({
        where: { id: d.watchId },
        data: {
          stockQty: { increment: d.quantity },
          avgCost: weightedAverage(w.stockQty, w.avgCost, d.quantity, c.unitLandedCost),
        },
      });
    });
  } catch (e) {
    return fail(e);
  }
  revalidateAll();
  return { ok: "Entrée de stock enregistrée" };
}

/* ---------------- Ventes ---------------- */

const saleSchema = z.object({
  watchId: z.string().min(1, "Choisissez une montre"),
  soldAt: z.coerce.date(),
  unitPriceTtc: int(0),
  discount: int(0),
  vatApplied: z.boolean(),
  vatRate: dec,
  customerName: optStr,
  customerPhone: optStr,
  paymentMethod: z.enum(["ESPECES", "MOBILE_MONEY", "CARTE", "VIREMENT"]),
  paymentStatus: z.enum(["PAYE", "ACOMPTE"]),
  note: optStr,
});

export async function createSale(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  try {
    const d = saleSchema.parse({ ...Object.fromEntries(form), vatApplied: form.get("vatApplied") === "on" });
    await prisma.$transaction(async (tx) => {
      const w = await tx.watch.findUniqueOrThrow({ where: { id: d.watchId }, select: { stockQty: true, avgCost: true, name: true } });
      if (w.stockQty < 1) throw new Error(`${w.name} n'est plus en stock`);
      const b = saleBreakdown({ ...d, unitCost: w.avgCost });
      await tx.sale.create({
        data: {
          number: await nextNumber(tx, "F"),
          watchId: d.watchId,
          soldAt: d.soldAt,
          customerName: d.customerName,
          customerPhone: d.customerPhone,
          unitPriceTtc: d.unitPriceTtc,
          discount: d.discount,
          vatApplied: d.vatApplied,
          vatRate: d.vatRate,
          totalTtc: b.totalTtc,
          totalHt: b.totalHt,
          vatAmount: b.vatAmount,
          unitCost: w.avgCost,
          margin: b.margin,
          paymentMethod: d.paymentMethod,
          paymentStatus: d.paymentStatus,
          note: d.note,
          createdById: user.id,
        },
      });
      await tx.watch.update({ where: { id: d.watchId }, data: { stockQty: { decrement: 1 } } });
    });
  } catch (e) {
    return fail(e);
  }
  revalidateAll();
  return { ok: "Vente enregistrée" };
}

export async function markSalePaid(id: string) {
  await requireUser();
  await prisma.sale.update({ where: { id }, data: { paymentStatus: "PAYE" } });
  revalidateAll();
}

/* ---------------- Paramètres ---------------- */

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  if (user.role !== "ADMIN") return { error: "Réservé aux administrateurs" };
  const keys = Object.keys(DEFAULT_SETTINGS) as SettingKey[];
  await prisma.$transaction(
    keys
      .filter((k) => form.has(k))
      .map((k) => {
        const value = String(form.get(k) ?? "").trim().slice(0, 300);
        return prisma.setting.upsert({ where: { key: k }, update: { value }, create: { key: k, value } });
      }),
  );
  revalidateAll();
  return { ok: "Paramètres enregistrés" };
}

const userSchema = z.object({
  name: z.string().trim().min(2, "Nom requis"),
  email: z.email("E-mail invalide").transform((s) => s.toLowerCase()),
  password: z.string().min(8, "Mot de passe : 8 caractères minimum"),
  role: z.enum(["ADMIN", "STAFF"]),
});

export async function createUser(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser();
  if (me.role !== "ADMIN") return { error: "Réservé aux administrateurs" };
  try {
    const d = userSchema.parse(Object.fromEntries(form));
    await prisma.user.create({ data: { name: d.name, email: d.email, role: d.role, passwordHash: await bcrypt.hash(d.password, 12) } });
  } catch (e) {
    if (String(e).includes("Unique constraint")) return { error: "Cet e-mail est déjà utilisé" };
    return fail(e);
  }
  revalidatePath("/admin/parametres");
  return { ok: "Utilisateur créé" };
}

/* ---------------- Demandes ---------------- */

export async function toggleRequestHandled(id: string) {
  await requireUser();
  const r = await prisma.contactRequest.findUniqueOrThrow({ where: { id }, select: { handled: true } });
  await prisma.contactRequest.update({ where: { id }, data: { handled: !r.handled } });
  revalidatePath("/admin", "layout");
}
