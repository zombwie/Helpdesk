import type { Metadata, Viewport } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Oslobygg KF · Helpdesk",
  description:
    "Internt helpdesk-verktøy for Oslobygg KF — saker, inventar med strekkode, nettverksdiagnostikk, Vercel-deploy og kunnskapsbase.",
  applicationName: "Oslobygg Helpdesk",
};

export const viewport: Viewport = {
  themeColor: "#1f57f2",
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
        <div className="flex min-h-screen flex-col lg:flex-row">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar />
            <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
            <footer className="border-t border-slate-200 px-6 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Oslobygg KF · Helpdesk · Bygget for IT-drift, nettverk og inventar
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
