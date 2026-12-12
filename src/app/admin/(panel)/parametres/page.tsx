import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { date } from "@/lib/format";
import { PageTitle } from "@/components/admin/PageTitle";
import { SettingsForm, UserForm } from "@/components/admin/SettingsForms";

export default async function Parametres() {
  const me = await requireUser();
  const [settings, users] = await Promise.all([
    getSettings(),
    prisma.user.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, role: true, createdAt: true } }),
  ]);
  const isAdmin = me.role === "ADMIN";
  return (
    <>
      <div className="flex min-w-0 flex-[999_1_560px] w-full flex-col gap-5">
        <PageTitle title="Paramètres" sub="Boutique, objectifs et coordonnées affichées sur le site" />
        <section className="card p-5">
          <h2 className="mb-4 text-base font-bold">Boutique</h2>
          {!isAdmin && <p className="mb-3 text-xs text-sage">Seul un administrateur peut modifier ces paramètres.</p>}
          <SettingsForm values={settings} disabled={!isAdmin} />
        </section>
        <section className="card px-3.5 py-3">
          <h2 className="px-3 pt-1 pb-2 text-base font-bold">Accès au tableau de bord</h2>
          <div className="overflow-x-auto">
            <table className="t">
              <thead><tr><th scope="col">Nom</th><th scope="col">E-mail</th><th scope="col">Rôle</th><th scope="col">Depuis</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}><td className="font-semibold">{u.name}{u.id === me.id && <span className="ml-2 text-xs text-sage">(vous)</span>}</td><td>{u.email}</td><td>{u.role === "ADMIN" ? <span className="chip-warn">Administrateur</span> : <span className="chip-mute">Vendeur</span>}</td><td>{date(u.createdAt)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      {isAdmin && (
        <aside className="card w-full flex-1 basis-[300px] lg:max-w-[360px] 2xl:max-w-[400px] self-start p-5">
          <h2 className="font-serif text-[30px] leading-none font-semibold">Nouvel accès</h2>
          <p className="mt-1.5 mb-5 text-[13px] text-sage">Un vendeur peut saisir ventes et stock, pas les paramètres.</p>
          <UserForm />
        </aside>
      )}
    </>
  );
}
