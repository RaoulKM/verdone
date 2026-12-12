import "server-only";
import { prisma } from "./prisma";

export const DEFAULT_SETTINGS = {
  vatRate: "19.25",
  currency: "FCFA",
  targetRevenue: "6000000",
  targetSales: "30",
  targetMargin: "30",
  whatsapp: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  warranty: "",
  delivery: "",
} as const;

export type SettingKey = keyof typeof DEFAULT_SETTINGS;
export type Settings = Record<SettingKey, string>;

export async function getSettings(): Promise<Settings> {
  const rows = await prisma.setting.findMany();
  const out: Settings = { ...DEFAULT_SETTINGS };
  for (const r of rows) if (r.key in out) out[r.key as SettingKey] = r.value;
  return out;
}

export const num = (s: string, fallback = 0) => {
  const n = Number(String(s).replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
};
