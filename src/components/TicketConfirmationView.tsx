"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Coins,
  ExternalLink,
  Gamepad2,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { TicketWithFlight } from "@/lib/types";
import { BoardingPassCard } from "./BoardingPassCard";
import { useRobloxSession } from "./RobloxSessionProvider";

export function TicketConfirmationView({
  initialTicket,
  priceRobux,
  gamePassId,
}: {
  initialTicket: TicketWithFlight;
  priceRobux: number;
  gamePassId: number | null;
}) {
  const { health, session, openLinkModal, refreshSession } = useRobloxSession();
  const [ticket, setTicket] = useState<TicketWithFlight>(initialTicket);
  const [loadingMode, setLoadingMode] = useState<"gamepass" | "sandbox" | null>(
    null
  );
  const [seatInput, setSeatInput] = useState(initialTicket.seat_number);
  const [savingSeat, setSavingSeat] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleConfirmPayment(mode: "gamepass" | "sandbox") {
    setError(null);
    setSuccessMsg(null);
    setLoadingMode(mode);
    try {
      const res = await fetch(
        `/api/tickets/${ticket.booking_ref}/confirm-robux`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode }),
        }
      );
      const data = (await res.json()) as {
        ticket?: TicketWithFlight;
        error?: string;
      };
      if (!res.ok || !data.ticket) {
        setError(data.error || "Could not verify Robux payment.");
        return;
      }
      setTicket(data.ticket);
      await refreshSession();
      setSuccessMsg(
        "Robux payment confirmed! Your R1zz Air ticket & earned R1zz Points are now active."
      );
    } catch {
      setError("Network error while verifying Robux payment.");
    } finally {
      setLoadingMode(null);
    }
  }

  async function handleSeatUpdate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavingSeat(true);
    try {
      const res = await fetch(`/api/tickets/${ticket.booking_ref}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seatNumber: seatInput }),
      });
      const data = (await res.json()) as {
        ticket?: TicketWithFlight;
        error?: string;
      };
      if (!res.ok || !data.ticket) {
        setError(data.error || "Could not update seat.");
        return;
      }
      setTicket(data.ticket);
      setSuccessMsg(`Seat updated to ${data.ticket.seat_number}.`);
    } finally {
      setSavingSeat(false);
    }
  }

  const needsPayment = ticket.status === "pending_payment";
  const isOwnerLinked =
    session && session.robloxUserId === ticket.roblox_user_id;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 pb-24 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B0A59] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Flights
        </Link>
        <Link
          href="/my-trips"
          className="text-sm font-semibold text-[#2B0A59] hover:underline"
        >
          View All My Trips →
        </Link>
      </div>

      {needsPayment ? (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Robux Confirmation Required ({ticket.cabin_class.toUpperCase()}{" "}
                Class)
              </h1>
              <p className="mt-1 text-sm text-slate-700">
                Booking{" "}
                <span className="font-mono font-bold text-[#2B0A59]">
                  {ticket.booking_ref}
                </span>{" "}
                is reserved for <strong>@{ticket.roblox_username}</strong>.
                Complete the{" "}
                <span className="font-mono font-bold text-amber-800">
                  {priceRobux} R$
                </span>{" "}
                Robux purchase and confirm below.
              </p>
            </div>
          </div>

          {!isOwnerLinked && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-white px-4 py-3 text-xs text-slate-700">
              <span>
                Link @{ticket.roblox_username} in this browser to verify payment.
              </span>
              <button
                type="button"
                onClick={openLinkModal}
                className="rounded-full bg-[#2B0A59] px-4 py-1.5 font-bold text-white"
              >
                Link @{ticket.roblox_username}
              </button>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {gamePassId ? (
              <a
                href={`https://www.roblox.com/game-pass/${gamePassId}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-amber-600"
              >
                <ExternalLink className="h-4 w-4" />
                Pay {priceRobux} R$ Game Pass
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-xs text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                No Game Pass ID set yet — set one in Staff Portal (/admin) or
                use Sandbox Confirm.
              </span>
            )}

            <button
              type="button"
              disabled={loadingMode !== null || !isOwnerLinked}
              onClick={() => void handleConfirmPayment("gamepass")}
              className="inline-flex items-center gap-2 rounded-full bg-[#2B0A59] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#3A1173] disabled:opacity-50"
            >
              {loadingMode === "gamepass" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              Verify Robux &amp; Confirm Ticket
            </button>

            {health.allowSandboxPayment && (
              <button
                type="button"
                disabled={loadingMode !== null || !isOwnerLinked}
                onClick={() => void handleConfirmPayment("sandbox")}
                className="inline-flex items-center gap-2 rounded-full border border-[#2B0A59]/30 bg-white px-4 py-2.5 text-xs font-bold text-[#2B0A59] transition hover:bg-purple-50 disabled:opacity-50"
              >
                {loadingMode === "sandbox" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Sandbox Test Confirm ({priceRobux} R$)
              </button>
            )}
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}
        </div>
      ) : (
        <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Ticket Confirmed — Ready for In-Game Check-In
              </h1>
              <p className="mt-1 text-sm text-emerald-900/80">
                {successMsg ||
                  `Your ${ticket.cabin_class.toUpperCase()} Class ticket (${ticket.booking_ref}) is confirmed in Supabase for @${ticket.roblox_username}.`}
              </p>
            </div>
          </div>
        </div>
      )}

      <BoardingPassCard ticket={ticket} />

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="rounded-2xl border border-purple-100 bg-[#FAF7FE] p-6 md:col-span-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2B0A59] text-white">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#2B0A59]">
                In-Game Passport Check-In &amp; Inventory Delivery
              </h2>
              <ol className="mt-2 list-inside list-decimal space-y-1.5 text-sm text-slate-700">
                <li>
                  Join the R1zz Air Roblox airport on{" "}
                  <strong className="font-mono text-[#2B0A59]">
                    @{ticket.roblox_username}
                  </strong>
                  .
                </li>
                <li>
                  Hold your <strong>Passport</strong> tool and talk to the{" "}
                  <strong>Ticket Person</strong> at check-in.
                </li>
                <li>
                  The Ticket Person verifies this reservation in Supabase,
                  awards <strong>+50 R1zz Points</strong>, and places your{" "}
                  <strong>R1zzairTicket</strong> in your inventory!
                </li>
              </ol>
            </div>
          </div>
        </div>

        {/* Seat Selection Box */}
        <form
          onSubmit={handleSeatUpdate}
          className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm md:col-span-4"
        >
          <div className="text-sm font-bold text-[#2B0A59]">Change Seat</div>
          <p className="mt-0.5 text-xs text-slate-500">
            Update your preferred seat before boarding.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={seatInput}
              onChange={(e) => setSeatInput(e.target.value.toUpperCase())}
              maxLength={4}
              className="w-24 rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm font-bold text-[#2B0A59]"
              placeholder="12A"
            />
            <button
              type="submit"
              disabled={savingSeat || !isOwnerLinked}
              className="flex-1 rounded-full bg-[#2B0A59] px-4 py-2 text-xs font-bold text-white hover:bg-[#3A1173] disabled:opacity-50"
            >
              {savingSeat ? "Saving..." : "Save Seat"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
