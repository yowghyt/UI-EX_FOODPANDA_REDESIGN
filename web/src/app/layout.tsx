import type { Metadata, Viewport } from "next";
import { Inter, Open_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const openSans = Open_Sans({ variable: "--font-open-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Budget Finder", template: "%s · Budget Finder" },
  description: "Type a budget and see the meals and restaurants you can afford, delivery fee included.",
};

export const viewport: Viewport = {
  themeColor: "#e21b70",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${openSans.variable} antialiased`}>
      <body className="font-sans">
        {/* Mobile-first: the app is a phone-width column, centered on desktop. */}
        <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-white shadow-sm">{children}</div>
      </body>
    </html>
  );
}
