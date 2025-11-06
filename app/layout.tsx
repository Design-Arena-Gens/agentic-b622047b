import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bulk Video Builder",
  description:
    "Plan, brand, and publish video campaigns at scale with a collaborative dashboard."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-100 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
