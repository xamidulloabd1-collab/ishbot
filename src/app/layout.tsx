import type { Metadata } from "next";
import { Space_Grotesk, DM_Sans, Noto_Sans } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/layout/Shell";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
});
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});
const notoSans = Noto_Sans({
  subsets: ["latin", "cyrillic"],
  variable: "--font-doc",
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "IshBot — Career Discovery Marketplace",
  description: "Yangi imkoniyatlar. Yangi ish. Yangi kelajak.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${dmSans.variable} ${notoSans.variable}`}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
