const nf = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 225000 -> "225 000" (espaces fines remplacées par des espaces normales) */
export const money = (n: number | null | undefined) => nf.format(Math.round(n ?? 0)).replace(/ | /g, " ");
export const fcfa = (n: number | null | undefined) => `${money(n)} FCFA`;
export const pct = (n: number, digits = 1) => `${n.toFixed(digits).replace(".", ",")} %`;
export const millions = (n: number) => `${(n / 1_000_000).toFixed(2).replace(".", ",")} M`;

const df = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Africa/Douala" });
const dfShort = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", timeZone: "Africa/Douala" });
export const date = (d: Date) => df.format(d);
export const dateShort = (d: Date) => dfShort.format(d);

export const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];

export const GENDER_LABEL = { HOMME: "Homme", FEMME: "Femme", MIXTE: "Mixte" } as const;
export const PAYMENT_LABEL = { ESPECES: "Espèces", MOBILE_MONEY: "Mobile Money", CARTE: "Carte", VIREMENT: "Virement" } as const;
export const STATUS_LABEL = { PAYE: "Payé", ACOMPTE: "Acompte" } as const;

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
