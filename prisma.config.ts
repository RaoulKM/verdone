import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Neon : utiliser l'URL "direct" (sans -pooler) pour les migrations si disponible.
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
