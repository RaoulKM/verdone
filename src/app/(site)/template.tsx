/** Transition douce à chaque changement de page du site. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="v-page">{children}</div>;
}
