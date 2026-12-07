"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Coins,
  CreditCard,
  Crown,
  LayoutGrid,
  Loader2,
  MapPin,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  Plus,
  Search,
  Sparkles,
  Ticket,
  User,
  UserCheck,
} from "lucide-react";
import type { CabinClass, Flight } from "@/lib/types";
import { useRobloxSession } from "./RobloxSessionProvider";

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function BookingExperience({
  initialFlights,
}: {
  initialFlights: Flight[];
}) {
  const router = useRouter();
  const { session, milesAccount, openLinkModal, refreshSession } =
    useRobloxSession();

  const [flights] = useState<Flight[]>(initialFlights);
  const [tripType, setTripType] = useState<"One Way" | "Round Trip">("One Way");
  const [passengers, setPassengers] = useState(1);
  const [bookWithMiles, setBookWithMiles] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showStopoverInfo, setShowStopoverInfo] = useState(false);

  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");
  const [dateQuery, setDateQuery] = useState("");
  const [cabinFilter, setCabinFilter] = useState<"all" | CabinClass>("all");

  const [selectedCabinByFlight, setSelectedCabinByFlight] = useState<
    Record<string, CabinClass>
  >({});
  const [bookingFlightId, setBookingFlightId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredFlights = useMemo(() => {
    const fQ = fromQuery.trim().toLowerCase();
    const tQ = toQuery.trim().toLowerCase();
    return flights.filter((f) => {
      const matchFrom =
        !fQ ||
        f.origin_code.toLowerCase().includes(fQ) ||
        f.origin_city.toLowerCase().includes(fQ);
      const matchTo =
        !tQ ||
        f.destination_code.toLowerCase().includes(tQ) ||
        f.destination_city.toLowerCase().includes(tQ) ||
        f.flight_number.toLowerCase().includes(tQ);
      const matchDate =
        !dateQuery || f.departure_time.slice(0, 10) === dateQuery;
      return matchFrom && matchTo && matchDate;
    });
  }, [flights, fromQuery, toQuery, dateQuery]);

  function getCabin(flightId: string): CabinClass {
    if (cabinFilter !== "all") return cabinFilter;
    return selectedCabinByFlight[flightId] || "economy";
  }

  function setCabin(flightId: string, cabin: CabinClass) {
    setSelectedCabinByFlight((prev) => ({ ...prev, [flightId]: cabin }));
  }

  async function handleBook(flight: Flight) {
    setError(null);
    if (!session || !session.verified) {
      openLinkModal();
      return;
    }

    const cabinClass = getCabin(flight.id);
    setBookingFlightId(flight.id);

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flightId: flight.id,
          cabinClass,
          payWithMiles: bookWithMiles,
        }),
      });

      const data = (await res.json()) as {
        ticket?: { booking_ref: string };
        error?: string;
      };

      if (!res.ok || !data.ticket) {
        setError(data.error || "Unable to complete booking.");
        return;
      }

      await refreshSession();
      router.push(`/tickets/${data.ticket.booking_ref}`);
    } catch {
      setError("Network error while booking ticket.");
    } finally {
      setBookingFlightId(null);
    }
  }

  function scrollToFlights() {
    document.getElementById("flights")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="pb-24">
      {/* Deep Purple Hero Section matching screenshot */}
      <section className="bg-[#2B0A59] pb-24 pt-10 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Where do you want to fly?
            </h1>

            {session ? (
              <button
                type="button"
                onClick={openLinkModal}
                className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                @{session.username} ·{" "}
                <span className="font-mono text-purple-200">
                  {milesAccount?.balance ?? 250} Miles
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openLinkModal}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#2B0A59] shadow-sm transition hover:bg-purple-100"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Link Roblox Account
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Overlapping White Flight Search Card */}
      <div className="mx-auto -mt-16 max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl border border-purple-100 bg-white p-5 shadow-[0_14px_40px_rgba(33,4,74,0.12)] sm:p-6">
          {/* Top Options Bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-slate-700 sm:text-sm">
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() =>
                  setTripType((t) =>
                    t === "One Way" ? "Round Trip" : "One Way"
                  )
                }
                className="inline-flex items-center gap-1.5 font-medium text-slate-800 hover:text-[#2B0A59]"
              >
                <ArrowRight className="h-4 w-4 text-[#2B0A59]" />
                {tripType}
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => setPassengers((p) => (p >= 4 ? 1 : p + 1))}
                className="inline-flex items-center gap-1.5 font-medium text-slate-800 hover:text-[#2B0A59]"
              >
                <User className="h-4 w-4 text-[#2B0A59]" />
                {passengers} {passengers === 1 ? "Adult" : "Adults"}
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </button>

              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={bookWithMiles}
                  onChange={(e) => setBookWithMiles(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#2B0A59]"
                />
                <span>Book with miles</span>
              </label>

              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="inline-flex items-center gap-1 font-medium text-slate-800 hover:text-[#2B0A59]"
              >
                Advanced search
                <ChevronRight
                  className={`h-3.5 w-3.5 transition ${showAdvanced ? "rotate-90" : ""}`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowStopoverInfo((v) => !v)}
              className="inline-flex items-center gap-1.5 font-medium text-slate-800 hover:text-[#2B0A59]"
            >
              <MapPin className="h-4 w-4 text-[#2B0A59]" />
              Stopover
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {showAdvanced && (
            <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-[#FAF7FE] px-4 py-2.5 text-xs">
              <span className="font-semibold text-[#2B0A59]">Cabin Filter:</span>
              {(["all", "economy", "business", "first"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCabinFilter(c)}
                  className={`rounded-full px-3 py-1 font-semibold capitalize transition ${
                    cabinFilter === c
                      ? "bg-[#2B0A59] text-white"
                      : "bg-white text-slate-600 hover:bg-purple-100"
                  }`}
                >
                  {c === "all" ? "All Classes" : c}
                </button>
              ))}
            </div>
          )}

          {showStopoverInfo && (
            <div className="mb-4 rounded-xl bg-[#FAF7FE] px-4 py-2.5 text-xs text-slate-600">
              All R1zz Air hubs connect via <strong>Rizzonia International (RZX)</strong>{" "}
              and <strong>Bloxburg Skyport (BLX)</strong> with instant Passport
              check-in at every terminal.
            </div>
          )}

          {/* Input Fields + Search Flights Pill Button */}
          <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-2.5 md:col-span-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4EFFA] text-[#2B0A59]">
                <PlaneTakeoff className="h-4 w-4" />
              </div>
              <input
                type="text"
                value={fromQuery}
                onChange={(e) => setFromQuery(e.target.value)}
                placeholder="From (e.g. RZX)"
                className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 border-b border-slate-200 pb-2.5 md:col-span-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4EFFA] text-[#2B0A59]">
                <PlaneLanding className="h-4 w-4" />
              </div>
              <input
                type="text"
                value={toQuery}
                onChange={(e) => setToQuery(e.target.value)}
                placeholder="To (e.g. BLX)"
                className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 border-b border-[#2B0A59]/60 pb-2.5 md:col-span-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4EFFA] text-[#2B0A59]">
                <Calendar className="h-4 w-4" />
              </div>
              <input
                type="text"
                onFocus={(e) => {
                  e.currentTarget.type = "date";
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.value) e.currentTarget.type = "text";
                }}
                value={dateQuery}
                onChange={(e) => setDateQuery(e.target.value)}
                placeholder="Enter Flight dat..."
                aria-label="Enter Flight date"
                className="w-full bg-transparent text-sm text-slate-700 placeholder-slate-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3 md:flex md:justify-end">
              <button
                type="button"
                onClick={scrollToFlights}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2B0A59] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#3A1173] md:w-auto"
              >
                <Search className="h-4 w-4" />
                Search Flights
              </button>
            </div>
          </div>
        </div>

        {/* 4 Circular Quick Actions matching screenshot */}
        <div className="mx-auto mt-7 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
          <button
            type="button"
            onClick={scrollToFlights}
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-purple-50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4EFFA] text-[#2B0A59]">
              <LayoutGrid className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-slate-700 sm:text-sm">
              Select seats
            </span>
          </button>

          <Link
            href="/my-trips"
            className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-purple-50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4EFFA] text-[#2B0A59]">
              <Plus className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-slate-700 sm:text-sm">
              Request an upgrade
            </span>
          </Link>

          <Link
            href="/my-trips"
            className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-purple-50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4EFFA] text-[#2B0A59]">
              <Plane className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-slate-700 sm:text-sm">
              Modify itinerary
            </span>
          </Link>

          <Link
            href="/r1zz-points"
            className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-purple-50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4EFFA] text-[#2B0A59]">
              <CreditCard className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-slate-700 sm:text-sm">
              Credit Card
            </span>
          </Link>
        </div>

        {/* Promotional Cabin Banner matching bottom of screenshot */}
        <div className="mt-7 overflow-hidden rounded-2xl bg-gradient-to-r from-[#2B0A59] via-[#6B1056] to-[#B1165C] p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="inline-block rounded-xl bg-[#2B0A59]/90 px-4 py-2 text-xl font-extrabold tracking-tight sm:text-2xl">
                Fly On our Flagship Cabins
              </div>
              <p className="mt-3 text-sm leading-relaxed text-purple-100">
                Link your Roblox account, book Economy (Free), Business, or
                First Class with Robux or R1zz Points, and hand your Passport to
                the Ticket Person in-game to receive your ticket directly in
                your inventory.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!session && (
                <button
                  type="button"
                  onClick={openLinkModal}
                  className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#2B0A59] shadow transition hover:bg-purple-50"
                >
                  Link Roblox to Start
                </button>
              )}
              <Link
                href="/r1zz-points"
                className="rounded-full border border-white/40 bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
              >
                View R1zz Points ({milesAccount?.balance ?? 250} Miles)
              </Link>
            </div>
          </div>
        </div>

        {/* Live Departures & Ticket Booking Section */}
        <section id="flights" className="mt-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#2B0A59] sm:text-2xl">
                Available R1zz Air Flights
              </h2>
              <p className="text-sm text-slate-500">
                {bookWithMiles
                  ? "Showing prices in R1zz Points (Miles)."
                  : "Economy is free. Business & First Class confirm with Robux (or switch to Book with miles above)."}
              </p>
            </div>

            {(fromQuery || toQuery || dateQuery) && (
              <button
                type="button"
                onClick={() => {
                  setFromQuery("");
                  setToQuery("");
                  setDateQuery("");
                }}
                className="text-xs font-semibold text-[#2B0A59] underline"
              >
                Clear filters
              </button>
            )}
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {filteredFlights.length === 0 ? (
              <div className="rounded-2xl border border-purple-100 bg-[#FAF7FE] p-10 text-center text-sm text-slate-500">
                No flights match your search criteria.
              </div>
            ) : (
              filteredFlights.map((flight) => {
                const selectedCabin = getCabin(flight.id);
                const isUnavailable =
                  flight.status === "cancelled" || flight.status === "departed";
                const isBookingThis = bookingFlightId === flight.id;

                const cabinOptions: Array<{
                  key: CabinClass;
                  label: string;
                  robux: number;
                  miles: number;
                  earn: number;
                  icon: React.ComponentType<{ className?: string }>;
                }> = [
                  {
                    key: "economy",
                    label: "Economy",
                    robux: flight.economy_price_robux,
                    miles: flight.economy_miles_price,
                    earn: flight.miles_earned_economy,
                    icon: Ticket,
                  },
                  {
                    key: "business",
                    label: "Business",
                    robux: flight.business_price_robux,
                    miles: flight.business_miles_price,
                    earn: flight.miles_earned_business,
                    icon: Sparkles,
                  },
                  {
                    key: "first",
                    label: "First Class",
                    robux: flight.first_price_robux,
                    miles: flight.first_miles_price,
                    earn: flight.miles_earned_first,
                    icon: Crown,
                  },
                ];

                const chosen = cabinOptions.find(
                  (o) => o.key === selectedCabin
                )!;

                return (
                  <div
                    key={flight.id}
                    className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm transition hover:border-purple-300 hover:shadow-md sm:p-6"
                  >
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                      {/* Route Info */}
                      <div className="flex-1">
                        <div className="mb-3 flex flex-wrap items-center gap-2.5">
                          <span className="rounded-lg bg-[#F4EFFA] px-2.5 py-1 font-mono text-xs font-bold text-[#2B0A59]">
                            {flight.flight_number}
                          </span>
                          <span className="text-xs text-slate-500">
                            {flight.aircraft}
                          </span>
                          <span className="text-xs text-slate-300">•</span>
                          <span className="text-xs text-slate-500">
                            {flight.terminal} · Gate {flight.gate}
                          </span>
                          <span
                            className={`ml-auto rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase sm:ml-2 ${
                              flight.status === "boarding"
                                ? "bg-emerald-100 text-emerald-800"
                                : flight.status === "scheduled"
                                  ? "bg-purple-100 text-[#2B0A59]"
                                  : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {flight.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 items-center gap-3">
                          <div>
                            <div className="font-mono text-2xl font-extrabold text-[#2B0A59] sm:text-3xl">
                              {flight.origin_code}
                            </div>
                            <div className="text-xs text-slate-500">
                              {flight.origin_city}
                            </div>
                            <div className="mt-1 font-mono text-xs font-semibold text-purple-800">
                              {formatTime(flight.departure_time)} ·{" "}
                              {formatDate(flight.departure_time)}
                            </div>
                          </div>

                          <div className="flex flex-col items-center">
                            <div className="flex w-full items-center gap-2">
                              <div className="h-[1px] flex-1 bg-purple-200" />
                              <Plane className="h-4 w-4 text-[#2B0A59]" />
                              <div className="h-[1px] flex-1 bg-purple-200" />
                            </div>
                            <span className="mt-1 font-mono text-[11px] text-slate-400">
                              Non-stop
                            </span>
                          </div>

                          <div className="text-right">
                            <div className="font-mono text-2xl font-extrabold text-[#2B0A59] sm:text-3xl">
                              {flight.destination_code}
                            </div>
                            <div className="text-xs text-slate-500">
                              {flight.destination_city}
                            </div>
                            <div className="mt-1 font-mono text-xs text-slate-600">
                              {formatTime(flight.arrival_time)} ·{" "}
                              {formatDate(flight.arrival_time)}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Class Selector & Book Button */}
                      <div className="flex flex-col gap-3 lg:w-[460px]">
                        <div className="grid grid-cols-3 gap-2">
                          {cabinOptions.map((opt) => {
                            const Icon = opt.icon;
                            const isSelected = selectedCabin === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() => setCabin(flight.id, opt.key)}
                                className={`rounded-xl border p-2.5 text-left transition ${
                                  isSelected
                                    ? "border-[#2B0A59] bg-[#F4EFFA] text-[#2B0A59] ring-1 ring-[#2B0A59]"
                                    : "border-slate-200 bg-white text-slate-700 hover:border-purple-200"
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <Icon className="h-3.5 w-3.5" />
                                  <span className="font-mono text-xs font-bold">
                                    {bookWithMiles
                                      ? `${opt.miles}M`
                                      : opt.robux === 0
                                        ? "FREE"
                                        : `${opt.robux} R$`}
                                  </span>
                                </div>
                                <div className="mt-1.5 text-xs font-bold">
                                  {opt.label}
                                </div>
                                <div className="mt-0.5 text-[10px] text-slate-500">
                                  {bookWithMiles
                                    ? "Redeem R1zz Points"
                                    : `+${opt.earn} R1zz Points`}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          disabled={isUnavailable || isBookingThis}
                          onClick={() => void handleBook(flight)}
                          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2B0A59] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#3A1173] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isBookingThis ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Creating Reservation...
                            </>
                          ) : !session ? (
                            <>
                              <UserCheck className="h-4 w-4" />
                              Link Roblox to Book {chosen.label}
                            </>
                          ) : bookWithMiles ? (
                            <>
                              <Sparkles className="h-4 w-4" />
                              Book {chosen.label} ({chosen.miles} Miles)
                            </>
                          ) : chosen.robux > 0 ? (
                            <>
                              <Coins className="h-4 w-4" />
                              Book {chosen.label} ({chosen.robux} R$)
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              Confirm Free Economy Ticket
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
