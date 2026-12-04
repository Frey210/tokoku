import type { Metadata } from "next";
import { Inter, Calistoga, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const calistoga = Calistoga({ variable: "--font-calistoga", weight: "400", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = { title: "Tokoku | Madu Murni Nusantara", description: "Madu murni langsung dari panen pilihan." };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="id" className={`${inter.variable} ${calistoga.variable} ${mono.variable}`}><body>{children}</body></html>;
}
