import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/sites/zeyraglow/CartProvider";
import { CartDrawer } from "@/components/sites/zeyraglow/CartDrawer";

export const metadata: Metadata = {
  title: "Zeyra Glow | Moroccan Body Care & Skincare Essentials",
  description:
    "Inspired by Moroccan beauty rituals and crafted with natural ingredients for soft, radiant skin.",
  icons: {
    icon: [
      { url: "/sites/zeyraglow/media/cropped-site-logo-black-32x32.jpg", sizes: "32x32" },
      { url: "/sites/zeyraglow/media/cropped-site-logo-black-192x192.jpg", sizes: "192x192" },
    ],
    apple: "/sites/zeyraglow/media/cropped-site-logo-black-180x180.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-US">
      <body>
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
