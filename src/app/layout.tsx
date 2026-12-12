import type { Metadata, Viewport } from "next";
import { DM_Sans, Lora } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fígado Magro app",
  description:
    "Pequenos hábitos para uma rotina mais leve. Organize sua alimentação, seus exercícios e seus hábitos em um só lugar.",
  manifest: "/manifest.json",
  openGraph: {
    title: "Fígado Magro app",
    description: "Pequenos hábitos para uma rotina mais leve.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#647541",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${dmSans.variable} ${lora.variable}`}>
      <body>{children}</body>
    </html>
  );
}
