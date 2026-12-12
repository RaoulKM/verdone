import { SiteFooter } from "@/components/site/Footer";

export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink font-light text-ivory">
      {children}
      <SiteFooter />
    </div>
  );
}
