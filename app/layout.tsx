import type { Metadata, Viewport } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Scenara — interaktiv kursforfatting",
  description:
    "Scenara er en AI-drevet plattform for å lage interaktive læringshistorier med karakterer, scener, forgrenede dialoger og stemme.",
  applicationName: "Scenara",
};

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nb">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
