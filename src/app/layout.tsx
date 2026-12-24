import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Campus Quest — 3D Tech-Campus RPG Studio",
  description:
    "Interactive 3D tech-campus office RPG & Prompt-Driven JSON Studio for mastering Cybersecurity, Applied Math, and Science through hands-on investigations.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#14261f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="campus-paper">
      <body className="antialiased">{children}</body>
    </html>
  );
}
