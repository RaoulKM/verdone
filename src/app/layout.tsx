import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { IntroSplash } from "@/components/IntroSplash";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});
const manrope = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: { default: "Verdone · Montres d'exception", template: "%s · Verdone" },
  description: "Des garde-temps d'exception, choisis un à un.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>
        <IntroSplash />
        {children}
      </body>
    </html>
  );
}
