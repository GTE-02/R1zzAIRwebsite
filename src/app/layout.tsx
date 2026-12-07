import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CookieBanner } from "@/components/CookieBanner";
import { Navbar } from "@/components/Navbar";
import { RobloxLinkModal } from "@/components/RobloxLinkModal";
import { RobloxSessionProvider } from "@/components/RobloxSessionProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "R1zz Air | Book Flights, Link Roblox & Sync R1zz Points",
  description:
    "Book R1zz Air flights, link your Roblox account, confirm Robux Business & First Class passes, sync R1zz Points / Miles, and check in with your Passport in-game.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-[#1e1633]">
        <RobloxSessionProvider>
          <Navbar />
          <RobloxLinkModal />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-purple-100 bg-[#FAF7FE] py-6 text-center text-xs text-slate-500">
            R1zz Air Virtual Aviation · Powered by Supabase &amp; Roblox
            HttpService
          </footer>
          <CookieBanner />
        </RobloxSessionProvider>
      </body>
    </html>
  );
}
