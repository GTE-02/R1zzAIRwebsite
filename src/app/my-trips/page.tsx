"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Loader2,
  Plane,
  Ticket as TicketIcon,
  UserCheck,
} from "lucide-react";
import { BoardingPassCard } from "@/components/BoardingPassCard";
import { useRobloxSession } from "@/components/RobloxSessionProvider";
import type { TicketWithFlight } from "@/lib/types";

export default function MyTripsPage() {
  const { session, loading: sessionLoading, openLinkModal } = useRobloxSession();
  const [tickets, setTickets] = useState<TicketWithFlight[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<number | null>(null);

  useEffect(() => {
    if (!session) return;
    let active = true;
    const currentId = session.robloxUserId;

    fetch("/api/tickets", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { tickets?: TicketWithFlight[] }) => {
        if (!active) return;
        setTickets(data.tickets ?? []);
        setLoadedUserId(currentId);
      })
      .catch(() => {
        if (active) setLoadedUserId(currentId);
      });

    return () => {
      active = false;
    };
  }, [session]);

  const loading = Boolean(session && loadedUserId !== session.robloxUserId);

  if (sessionLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#2B0A59]" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4EFFA] text-[#2B0A59]">
          <UserCheck className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold text-[#2B0A59]">
          Link Your Roblox Account
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Connect your Roblox username to view all your R1zz Air boarding passes,
          Robux payment statuses, and seat selections.
        </p>
        <button
          type="button"
          onClick={openLinkModal}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2B0A59] px-6 py-3 text-sm font-bold text-white hover:bg-[#3A1173]"
        >
          Link Roblox Account
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-24 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2B0A59]">
            My Trips (@{session.username})
          </h1>
          <p className="text-sm text-slate-500">
            Reservations linked to Roblox User ID {session.robloxUserId}.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-[#2B0A59] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#3A1173]"
        >
          <Plane className="h-4 w-4" />
          Book Another Flight
        </Link>
      </div>

      {tickets.length === 0 ? (
        <div className="rounded-3xl border border-purple-100 bg-[#FAF7FE] p-12 text-center">
          <TicketIcon className="mx-auto h-10 w-10 text-purple-300" />
          <h2 className="mt-3 text-lg font-bold text-[#2B0A59]">
            No Bookings Yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Book your first flight to receive your digital boarding pass.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#2B0A59] px-6 py-2.5 text-sm font-bold text-white"
          >
            Search Flights <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="space-y-3">
              <BoardingPassCard ticket={ticket} />
              <div className="flex justify-end">
                <Link
                  href={`/tickets/${ticket.booking_ref}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#2B0A59]/25 bg-[#F4EFFA] px-4 py-2 text-xs font-bold text-[#2B0A59] hover:bg-purple-100"
                >
                  {ticket.status === "pending_payment"
                    ? "Complete Robux Confirmation"
                    : "Manage Seat & Check-In"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
