"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Gamepad2, Search } from "lucide-react";
import { useRobloxSession } from "@/components/RobloxSessionProvider";

export default function CheckInPage() {
  const router = useRouter();
  const { session, openLinkModal } = useRobloxSession();
  const [bookingRef, setBookingRef] = useState("");

  function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const clean = bookingRef.trim().toUpperCase();
    if (!clean) return;
    router.push(`/tickets/${clean}`);
  }

  return (
    <div className="pb-24">
      <div className="bg-[#2B0A59] py-12 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h1 className="text-3xl font-bold">R1zz Air Check-In</h1>
          <p className="mt-2 text-sm text-purple-100">
            Verify your booking confirmation before presenting your Passport to
            the Ticket Person inside Roblox.
          </p>
        </div>
      </div>

      <div className="mx-auto -mt-8 max-w-4xl px-4 sm:px-6">
        <form
          onSubmit={handleLookup}
          className="rounded-2xl border border-purple-100 bg-white p-6 shadow-xl"
        >
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#2B0A59]">
            Find Reservation by Booking Reference
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value.toUpperCase())}
              placeholder="e.g. R1Z-AB12C"
              className="flex-1 rounded-xl border border-slate-300 px-4 py-3 font-mono text-sm uppercase text-slate-900 placeholder-slate-400 focus:border-[#2B0A59] focus:outline-none"
              required
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2B0A59] px-7 py-3 text-sm font-bold text-white hover:bg-[#3A1173]"
            >
              <Search className="h-4 w-4" />
              Retrieve Boarding Pass
            </button>
          </div>
        </form>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-purple-100 bg-[#FAF7FE] p-6">
            <div className="mb-2 flex items-center gap-2 font-bold text-[#2B0A59]">
              <Gamepad2 className="h-5 w-5" />
              In-Game Ticket Person Flow
            </div>
            <ol className="list-inside list-decimal space-y-2 text-sm text-slate-700">
              <li>Link your Roblox account &amp; confirm your ticket online.</li>
              <li>
                Join the Roblox airport and hold your <strong>Passport</strong>{" "}
                tool.
              </li>
              <li>
                Interact with the <strong>Ticket Person</strong> desk — your
                ticket is placed straight into your inventory!
              </li>
            </ol>
          </div>

          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
            <div className="mb-2 flex items-center gap-2 font-bold text-[#2B0A59]">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Linked Roblox Status
            </div>
            {session ? (
              <div>
                <p className="text-sm text-slate-600">
                  Linked as <strong>@{session.username}</strong>. View all your
                  active reservations &amp; boarding passes in My Trips.
                </p>
                <Link
                  href="/my-trips"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#2B0A59] px-5 py-2 text-xs font-bold text-white"
                >
                  Open My Trips <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div>
                <p className="text-sm text-slate-600">
                  Link your Roblox account first to manage check-in and trips.
                </p>
                <button
                  type="button"
                  onClick={openLinkModal}
                  className="mt-4 rounded-full bg-[#2B0A59] px-5 py-2 text-xs font-bold text-white"
                >
                  Link Roblox Account
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
