import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ConditionalWrapper from "@/components/layout/ConditionalWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "NkapLoop | La Première Marketplace d'Économie Circulaire en Afrique",
    template: "%s | NkapLoop"
  },
  description: "NkapLoop connecte entreprises et recycleurs pour transformer les déchets en ressources. Achetez et vendez des matières recyclables, produits reconditionnés et services écologiques.",
  keywords: ["économie circulaire", "recyclage Afrique", "matières premières secondaires", "valorisation déchets", "marché B2B recyclage", "Cameroun", "Afrique centrale"],
  authors: [{ name: "NkapLoop Team" }],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "https://nkaploop.com",
    title: "NkapLoop | Économie Circulaire & Marketplace Durable en Afrique",
    description: "La plateforme de référence pour l'achat et la vente de ressources recyclables en Afrique.",
    siteName: "NkapLoop",
  },
  twitter: {
    card: "summary_large_image",
    title: "NkapLoop | Économie Circulaire en Afrique",
    description: "Transformez vos déchets en opportunités économiques.",
  },
  robots: {
    index: true,
    follow: true,
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground selection:bg-primary/20 selection:text-primary`}
      >
          <ConditionalWrapper>
            {children}
          </ConditionalWrapper>
        </body>
      </html>
    );
  }
  