"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";

export type PublicState = { error?: string; ok?: string } | undefined;

const contactSchema = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom").max(100),
  phone: z.string().trim().max(40).optional(),
  email: z.union([z.email("E-mail invalide"), z.literal("")]).optional(),
  watchId: z.string().optional(),
  message: z.string().trim().min(5, "Votre message est trop court").max(3000),
});

export async function sendContact(_: PublicState, form: FormData): Promise<PublicState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues.map((i) => i.message).join(" · ") };
  const d = parsed.data;
  if (!d.phone && !d.email) return { error: "Laissez au moins un téléphone ou un e-mail" };
  const watchId = d.watchId ? (await prisma.watch.findUnique({ where: { id: d.watchId }, select: { id: true } }))?.id : undefined;
  await prisma.contactRequest.create({
    data: { name: d.name, phone: d.phone || null, email: d.email || null, watchId: watchId ?? null, message: d.message },
  });
  return { ok: "Merci, votre demande est bien envoyée. Nous vous répondons rapidement." };
}

export async function subscribe(_: PublicState, form: FormData): Promise<PublicState> {
  const parsed = z.email().safeParse(String(form.get("email") ?? "").trim().toLowerCase());
  if (!parsed.success) return { error: "Adresse e-mail invalide" };
  await prisma.subscriber.upsert({ where: { email: parsed.data }, update: {}, create: { email: parsed.data } });
  return { ok: "Bienvenue dans le cercle Verdone." };
}
