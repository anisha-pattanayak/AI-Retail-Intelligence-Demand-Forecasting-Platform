import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Retail Intelligence",
  description: "Enterprise retail analytics and demand forecasting platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
