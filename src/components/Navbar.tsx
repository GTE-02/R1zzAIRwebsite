"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Database, Menu, Shield, User, Wrench, X } from "lucide-react";
import { useRobloxSession } from "./RobloxSessionProvider";

export function Navbar() {
  const pathname = usePathname();
  const { session, milesAccount, openLinkModal, health } = useRobloxSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const primaryLinks = [
    { href: "/my-trips", label: "My Trips" },
    { href: "/check-in", label: "Check-In" },
    { href: "/#flights", label: "Flight Status" },
    { href: "/r1zz-points", label: "R1zz Points" },
  ];

  return (
    <header className="relative z-40 border-b border-white/15 bg-[#2B0A59] text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Left: Brand + Primary Nav Links matching screenshot */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-[11px] font-black tracking-[0.22em] text-white/95 sm:text-xs">
              R1ZZ <span className="text-purple-300">AIR</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {primaryLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition ${
                    active ? "text-white underline underline-offset-8" : "text-white/90 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Flag, Bell, Account/Roblox Link, Hamburger */}
        <div className="flex items-center gap-4 sm:gap-5">
          {/* Storage Mode Pill (subtle) */}
          <span
            title={
              health.storageMode === "supabase"
                ? "Connected to Supabase"
                : "Local Preview Mode"
            }
            className="hidden items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] text-purple-100 lg:inline-flex"
          >
            <Database className="h-3 w-3" />
            {health.storageMode === "supabase" ? "Supabase" : "Preview"}
          </span>

          {/* Region Flag Circle */}
          <span
            title="English (UK)"
            className="flex h-6 w-6 items-center justify-center rounded-full border border-white/25 bg-white/10 text-sm"
          >
            🇬🇧
          </span>

          {/* Bell Notification Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="rounded-full p-1 text-white/90 transition hover:bg-white/10 hover:text-white"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
            </button>
            {notifOpen && (
              <div className="absolute right-0 mt-3 w-72 rounded-2xl border border-purple-100 bg-white p-4 text-slate-800 shadow-xl">
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[#2B0A59]">
                  R1zz Air Alerts
                </div>
                {session ? (
                  <div className="space-y-2 text-xs">
                    <div className="rounded-xl bg-[#FAF7FE] p-2.5">
                      Linked as <strong>@{session.username}</strong>
                    </div>
                    <div className="rounded-xl bg-[#FAF7FE] p-2.5">
                      R1zz Points Balance:{" "}
                      <strong className="text-[#2B0A59]">
                        {milesAccount?.balance ?? 250} Miles
                      </strong>{" "}
                      ({milesAccount?.tier ?? "Silver"} Tier)
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Link your Roblox account to sync flights, boarding passes,
                    and R1zz Points.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Account / Link Roblox Button */}
          <button
            type="button"
            onClick={openLinkModal}
            className="flex items-center gap-2 rounded-full px-1.5 py-1 text-white/95 transition hover:bg-white/10"
            title={
              session ? `Linked: @${session.username}` : "Link Roblox Account"
            }
          >
            {session?.avatarUrl ? (
              <Image
                src={session.avatarUrl}
                alt={session.username}
                width={26}
                height={26}
                unoptimized
                className="h-6 w-6 rounded-full border border-white/40 object-cover"
              />
            ) : (
              <User className="h-5 w-5" />
            )}
            {session && (
              <span className="hidden text-xs font-semibold sm:inline">
                @{session.username}
              </span>
            )}
          </button>

          {/* Hamburger Menu */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-lg p-1 text-white/95 transition hover:bg-white/10"
            aria-label="Open menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Dropdown Drawer */}
      {menuOpen && (
        <div className="border-t border-white/15 bg-[#22064A] px-4 py-4 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-4 md:hidden">
              {primaryLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-medium text-white/90 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <Link
                href="/roblox-setup"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Wrench className="h-3.5 w-3.5" />
                Roblox Studio Setup
              </Link>
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Shield className="h-3.5 w-3.5" />
                Staff Portal &amp; Check-In Simulator
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openLinkModal();
                }}
                className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#2B0A59]"
              >
                {session ? `Roblox: @${session.username}` : "Link Roblox Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
