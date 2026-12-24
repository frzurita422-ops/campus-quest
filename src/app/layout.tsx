import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Campus Quest — 3D Tech-Campus RPG Studio",
  description:
    "Interactive 3D tech-campus office RPG & Prompt-Driven JSON Studio for mastering Math+AI, Red Team Cyber, Botany, Physics, Biology, and Linux.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Campus Quest",
  },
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
