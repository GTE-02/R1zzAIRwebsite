import React from "react";
import {
  CheckCircle2,
  Clock,
  Crown,
  Plane,
  ShieldCheck,
  Sparkles,
  Ticket as TicketIcon,
} from "lucide-react";
import type { TicketWithFlight } from "@/lib/types";

function formatDateTime(iso: string) {
  const date = new Date(iso);
  return {
    time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    day: date.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };
}

export function BoardingPassCard({ ticket }: { ticket: TicketWithFlight }) {
  const dep = formatDateTime(ticket.flight.departure_time);
  const arr = formatDateTime(ticket.flight.arrival_time);

  const cabinTheme =
    ticket.cabin_class === "first"
      ? {
          badge: "bg-amber-100 text-amber-900 border-amber-300",
          accent: "from-amber-400 via-amber-500 to-yellow-600",
          label: "First Class Suite",
          icon: Crown,
        }
      : ticket.cabin_class === "business"
        ? {
            badge: "bg-indigo-100 text-indigo-900 border-indigo-300",
            accent: "from-indigo-500 via-purple-600 to-[#2B0A59]",
            label: "Business Class",
            icon: Sparkles,
          }
        : {
            badge: "bg-purple-100 text-[#2B0A59] border-purple-200",
            accent: "from-[#2B0A59] via-purple-700 to-fuchsia-700",
            label: "Economy Class",
            icon: TicketIcon,
          };

  const CabinIcon = cabinTheme.icon;

  return (
    <div className="overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-xl shadow-purple-950/10">
      <div className={`h-2.5 w-full bg-gradient-to-r ${cabinTheme.accent}`} />

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Main Pass */}
        <div className="p-6 sm:p-8 lg:col-span-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4EFFA] text-[#2B0A59]">
                <Plane className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  R1zz Air Boarding Pass
                </div>
                <div className="font-mono text-base font-bold text-[#2B0A59]">
                  {ticket.flight.flight_number} · {ticket.flight.aircraft}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${cabinTheme.badge}`}
              >
                <CabinIcon className="h-3.5 w-3.5" />
                {cabinTheme.label}
              </span>

              {ticket.status === "checked_in" ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Checked In (In Inventory)
                </span>
              ) : ticket.status === "confirmed" ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Confirmed
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  <Clock className="h-3.5 w-3.5" />
                  Awaiting Robux Confirmation
                </span>
              )}
            </div>
          </div>

          <div className="mb-6 grid grid-cols-3 items-center gap-4 rounded-2xl border border-purple-100 bg-[#FAF7FE] p-5">
            <div>
              <div className="font-mono text-3xl font-extrabold tracking-tight text-[#2B0A59] sm:text-4xl">
                {ticket.flight.origin_code}
              </div>
              <div className="mt-0.5 text-xs text-slate-500">
                {ticket.flight.origin_city}
              </div>
              <div className="mt-2 font-mono text-sm font-semibold text-purple-800">
                {dep.time} · {dep.day}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="mb-1 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Direct
              </div>
              <div className="flex w-full items-center gap-2">
                <div className="h-[1px] flex-1 bg-purple-200" />
                <Plane className="h-4 w-4 text-[#2B0A59]" />
                <div className="h-[1px] flex-1 bg-purple-200" />
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-500">
                {ticket.flight.terminal}
              </div>
            </div>

            <div className="text-right">
              <div className="font-mono text-3xl font-extrabold tracking-tight text-[#2B0A59] sm:text-4xl">
                {ticket.flight.destination_code}
              </div>
              <div className="mt-0.5 text-xs text-slate-500">
                {ticket.flight.destination_city}
              </div>
              <div className="mt-2 font-mono text-sm font-semibold text-slate-600">
                {arr.time} · {arr.day}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Passenger (Roblox)
              </div>
              <div className="mt-1 font-bold text-slate-900">
                @{ticket.roblox_username}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Seat
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#2B0A59]">
                {ticket.seat_number}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Gate
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#2B0A59]">
                {ticket.flight.gate}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Booking Ref
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-purple-800">
                {ticket.booking_ref}
              </div>
            </div>
          </div>
        </div>

        {/* Right Stub */}
        <div className="flex flex-col justify-between border-t border-dashed border-purple-200 bg-[#FAF7FE] p-6 sm:p-8 lg:col-span-4 lg:border-l lg:border-t-0">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
              In-Game Check-In Stub
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tracking-wider text-[#2B0A59]">
              {ticket.booking_ref}
            </div>
            <div className="mt-1 font-mono text-xs text-slate-500">
              Roblox ID: {ticket.roblox_user_id}
            </div>
          </div>

          <div className="my-6 rounded-xl border border-purple-100 bg-white p-3">
            <div className="flex h-12 items-stretch justify-between gap-[3px]">
              {Array.from({ length: 28 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-[#2B0A59]"
                  style={{
                    width: idx % 4 === 0 ? "4px" : idx % 2 === 0 ? "2px" : "1px",
                    opacity: idx % 5 === 0 ? 0.35 : 0.9,
                  }}
                />
              ))}
            </div>
            <div className="mt-2 text-center font-mono text-[10px] tracking-[0.25em] text-slate-500">
              {ticket.booking_ref}·{ticket.flight.flight_number}·{ticket.seat_number}
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Passport Verified:</span>
              <span
                className={
                  ticket.passport_verified
                    ? "font-bold text-emerald-700"
                    : "text-slate-700"
                }
              >
                {ticket.passport_verified ? "Yes (Issued)" : "Pending In-Game"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Robux Paid:</span>
              <span className="font-mono font-semibold text-slate-800">
                {ticket.robux_paid} R$
              </span>
            </div>
            <div className="flex justify-between">
              <span>R1zz Points:</span>
              <span className="font-mono font-semibold text-[#2B0A59]">
                {ticket.miles_used > 0
                  ? `-${ticket.miles_used} redeemed`
                  : `+${ticket.miles_awarded} earned`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
