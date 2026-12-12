import { Suspense } from "react";
import { SiteFooter } from "@/components/site/Footer";
import { RevealObserver } from "@/components/site/RevealObserver";

export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink font-light text-ivory">
      {children}
      <Suspense fallback={null}><RevealObserver /></Suspense>
      <SiteFooter />
    </div>
  );
}
