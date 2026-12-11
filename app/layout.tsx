import type { Metadata, Viewport } from "next";
import { Fraunces, Great_Vibes, Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
});
const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Para ti, amor",
  description: "Una sorpresa para la nueva Licenciada en Enfermería",
  appleWebApp: { capable: true, title: "Nuestro rincón", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#05061a",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${nunito.variable} ${fraunces.variable} ${greatVibes.variable} h-full`}>
      <body className="h-full font-sans">{children}</body>
    </html>
  );
}
