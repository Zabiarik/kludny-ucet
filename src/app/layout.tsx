import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kľudný Účet – Prehľad a rušenie predplatných",
  description: "Majte pod kontrolou všetky digitálne predplatné a skúšobné verzie v domácnosti.",
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sk" className="dark">
      <body className="antialiased min-h-screen bg-zinc-950 text-zinc-50 selection:bg-emerald-500/30">
        {children}
      </body>
    </html>
  );
}
