import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getSession } from "./session";
import { prisma } from "./prisma";

/** À appeler dans chaque page/action admin : vérifie la session ET l'utilisateur en base. */
export const requireUser = cache(async () => {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!user) redirect("/admin/login");
  return user;
});
