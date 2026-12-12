/** Fondu doux entre les pages du dashboard. */
export default function PanelTemplate({ children }: { children: React.ReactNode }) {
  return <div className="v-page contents">{children}</div>;
}
