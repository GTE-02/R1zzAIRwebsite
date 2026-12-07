"use client";

import React, { useCallback, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Database,
  Gamepad2,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Shield,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { CheckInLog, Flight, FlightStatus, TicketWithFlight } from "@/lib/types";

interface OverviewResponse {
  storageMode: "supabase" | "local_preview";
  flights: Flight[];
  tickets: TicketWithFlight[];
  logs: CheckInLog[];
}

export default function AdminPortalPage() {
  const [passcode, setPasscode] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [overview, setOverview] = useState<OverviewResponse | null>(null);

  const [simUserId, setSimUserId] = useState("");
  const [simUsername, setSimUsername] = useState("");
  const [simFlightNumber, setSimFlightNumber] = useState("");
  const [simLoading, setSimLoading] = useState(false);
  const [simResult, setSimResult] = useState<{
    ok: boolean;
    code?: string;
    message?: string;
    ticket?: Record<string, unknown> | null;
    miles?: Record<string, unknown> | null;
  } | null>(null);

  const [milesDelta, setMilesDelta] = useState("250");
  const [milesStatus, setMilesStatus] = useState<string | null>(null);

  const [flightForm, setFlightForm] = useState({
    flight_number: "",
    origin_code: "RZX",
    origin_city: "Rizzonia International",
    destination_code: "",
    destination_city: "",
    departure_time: "",
    arrival_time: "",
    aircraft: "Airbus A350-900",
    gate: "G08",
    terminal: "Terminal 1",
    business_price_robux: 250,
    first_price_robux: 650,
    business_gamepass_id: "",
    first_gamepass_id: "",
  });
  const [creatingFlight, setCreatingFlight] = useState(false);

  const loadOverview = useCallback(async (codeToUse: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/overview", {
        headers: { "x-admin-passcode": codeToUse },
        cache: "no-store",
      });
      const data = (await res.json()) as OverviewResponse & {
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Invalid staff passcode.");
        setAuthorized(false);
        return;
      }
      setOverview(data);
      setAuthorized(true);
    } catch {
      setError("Failed to connect to staff overview API.");
    } finally {
      setLoading(false);
    }
  }, []);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    await loadOverview(passcode);
  }

  async function handleSimulateCheckIn(e: React.FormEvent) {
    e.preventDefault();
    setSimLoading(true);
    setSimResult(null);
    try {
      const res = await fetch("/api/roblox/checkin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-passcode": passcode,
        },
        body: JSON.stringify({
          robloxUserId: Number(simUserId),
          username: simUsername || undefined,
          flightNumber: simFlightNumber || undefined,
          agentName: "TicketPerson (Admin Simulator)",
        }),
      });
      const data = await res.json();
      setSimResult(data);
      await loadOverview(passcode);
    } finally {
      setSimLoading(false);
    }
  }

  async function handleSimulateGameMiles() {
    if (!simUserId) return;
    setMilesStatus(null);
    const res = await fetch("/api/roblox/miles", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": passcode,
      },
      body: JSON.stringify({
        robloxUserId: Number(simUserId),
        username: simUsername || undefined,
        delta: Number(milesDelta),
        reason: "In-Game Flight Completion Reward",
      }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      balance?: number;
      tier?: string;
      error?: string;
    };
    if (res.ok && data.ok) {
      setMilesStatus(
        `Synced! User ${simUserId} now has ${data.balance} R1zz Points (${data.tier} Tier).`
      );
    } else {
      setMilesStatus(data.error || "Failed to award miles.");
    }
  }

  async function handleStatusChange(flightId: string, status: FlightStatus) {
    await fetch(`/api/flights/${flightId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": passcode,
      },
      body: JSON.stringify({ status }),
    });
    await loadOverview(passcode);
  }

  async function handleCreateFlight(e: React.FormEvent) {
    e.preventDefault();
    setCreatingFlight(true);
    try {
      const res = await fetch("/api/flights", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-passcode": passcode,
        },
        body: JSON.stringify({
          ...flightForm,
          business_gamepass_id: flightForm.business_gamepass_id
            ? Number(flightForm.business_gamepass_id)
            : null,
          first_gamepass_id: flightForm.first_gamepass_id
            ? Number(flightForm.first_gamepass_id)
            : null,
        }),
      });
      if (res.ok) {
        setFlightForm((prev) => ({
          ...prev,
          flight_number: "",
          destination_code: "",
          destination_city: "",
        }));
        await loadOverview(passcode);
      }
    } finally {
      setCreatingFlight(false);
    }
  }

  if (!authorized) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-purple-100 bg-white p-7 shadow-xl">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4EFFA] text-[#2B0A59]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#2B0A59]">
                R1zz Air Staff Portal
              </h1>
              <p className="text-xs text-slate-500">
                Manage flights, Game Passes &amp; test in-game Passport &amp;
                Miles sync.
              </p>
            </div>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Staff Passcode
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Default: r1zzair-staff-2026"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#2B0A59] focus:outline-none"
                required
              />
            </div>
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2B0A59] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#3A1173]"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Unlock Operations Portal
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 pb-24 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2B0A59] text-white">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#2B0A59]">
              R1zz Air Operations &amp; Check-In Desk
            </h1>
            <p className="text-xs text-slate-500">
              Storage Engine:{" "}
              <span className="font-mono font-bold text-[#2B0A59]">
                {overview?.storageMode}
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadOverview(passcode)}
          className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-[#F4EFFA] px-4 py-2 text-xs font-bold text-[#2B0A59] hover:bg-purple-100"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Data
        </button>
      </div>

      {/* Simulator */}
      <section className="rounded-2xl border border-purple-200 bg-[#FAF7FE] p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <Gamepad2 className="h-5 w-5 text-[#2B0A59]" />
          <div>
            <h2 className="text-base font-bold text-[#2B0A59]">
              In-Game Ticket Person, Passport &amp; Miles Simulator
            </h2>
            <p className="text-xs text-slate-600">
              Simulates handing a Passport to the Ticket Person (
              <code>/api/roblox/checkin</code>) or awarding in-game flight miles
              (<code>/api/roblox/miles</code>).
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSimulateCheckIn}
          className="grid grid-cols-1 gap-3 sm:grid-cols-4"
        >
          <input
            type="number"
            value={simUserId}
            onChange={(e) => setSimUserId(e.target.value)}
            placeholder="Roblox User ID (e.g. 1)"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            required
          />
          <input
            type="text"
            value={simUsername}
            onChange={(e) => setSimUsername(e.target.value)}
            placeholder="Username (optional)"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
          />
          <input
            type="text"
            value={simFlightNumber}
            onChange={(e) => setSimFlightNumber(e.target.value)}
            placeholder="Flight # (optional)"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
          />
          <button
            type="submit"
            disabled={simLoading}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2B0A59] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#3A1173]"
          >
            {simLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ClipboardCheck className="h-4 w-4" />
            )}
            Hand Passport &amp; Check In
          </button>
        </form>

        {/* Award In-Game Miles */}
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-purple-200/70 pt-4 text-xs">
          <span className="font-bold text-[#2B0A59]">
            Test In-Game Miles Sync:
          </span>
          <input
            type="number"
            value={milesDelta}
            onChange={(e) => setMilesDelta(e.target.value)}
            className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono"
          />
          <button
            type="button"
            onClick={() => void handleSimulateGameMiles()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2B0A59] bg-white px-4 py-1.5 font-bold text-[#2B0A59] hover:bg-purple-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Award Flight Miles to User ID
          </button>
          {milesStatus && (
            <span className="font-semibold text-emerald-700">{milesStatus}</span>
          )}
        </div>

        {simResult && (
          <div
            className={`mt-4 rounded-xl border p-4 text-sm ${
              simResult.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {simResult.ok ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <XCircle className="h-4 w-4 text-rose-600" />
              )}
              <span>
                {simResult.code}: {simResult.message}
              </span>
            </div>
            {(simResult.ticket || simResult.miles) && (
              <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-xs text-purple-200">
                {JSON.stringify(
                  { ticket: simResult.ticket, miles: simResult.miles },
                  null,
                  2
                )}
              </pre>
            )}
          </div>
        )}
      </section>

      {/* Bookings Table */}
      <section className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#2B0A59]">
            Passenger Bookings ({overview?.tickets.length ?? 0})
          </h2>
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Database className="h-3.5 w-3.5" /> Click a row to autofill Check-In
            Simulator
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400">
                <th className="py-2.5 pr-4">Ref</th>
                <th className="py-2.5 pr-4">Roblox Player</th>
                <th className="py-2.5 pr-4">Flight</th>
                <th className="py-2.5 pr-4">Class / Seat</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Payment</th>
                <th className="py-2.5">In-Game Inventory</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {overview?.tickets.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => {
                    setSimUserId(String(t.roblox_user_id));
                    setSimUsername(t.roblox_username);
                    setSimFlightNumber(t.flight.flight_number);
                  }}
                  className="cursor-pointer transition hover:bg-[#FAF7FE]"
                >
                  <td className="py-3 pr-4 font-mono font-bold text-[#2B0A59]">
                    {t.booking_ref}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="font-bold text-slate-900">
                      @{t.roblox_username}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400">
                      ID {t.roblox_user_id}
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-slate-700">
                    {t.flight.flight_number} ({t.flight.origin_code}→
                    {t.flight.destination_code})
                  </td>
                  <td className="py-3 pr-4 uppercase text-slate-700">
                    {t.cabin_class} · {t.seat_number}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        t.status === "checked_in"
                          ? "bg-emerald-100 text-emerald-800"
                          : t.status === "confirmed"
                            ? "bg-purple-100 text-[#2B0A59]"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-slate-600">
                    {t.miles_used > 0
                      ? `${t.miles_used} Miles`
                      : `${t.robux_paid} R$`}
                  </td>
                  <td className="py-3 text-slate-600">
                    {t.checked_in ? "Issued to Backpack" : "Pending Desk"}
                  </td>
                </tr>
              ))}
              {overview?.tickets.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    No bookings yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Flight Management + Add Flight */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="mb-4 text-lg font-bold text-[#2B0A59]">
            Manage Flights ({overview?.flights.length ?? 0})
          </h2>
          <div className="space-y-3">
            {overview?.flights.map((f) => (
              <div
                key={f.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-100 bg-[#FAF7FE] p-3.5"
              >
                <div>
                  <div className="font-mono text-sm font-bold text-[#2B0A59]">
                    {f.flight_number} · {f.origin_code} → {f.destination_code}
                  </div>
                  <div className="text-xs text-slate-500">
                    Gate {f.gate} · Biz: {f.business_price_robux} R$ /{" "}
                    {f.business_miles_price}M · First: {f.first_price_robux} R$
                    / {f.first_miles_price}M
                  </div>
                </div>
                <select
                  value={f.status}
                  onChange={(e) =>
                    void handleStatusChange(
                      f.id,
                      e.target.value as FlightStatus
                    )
                  }
                  className="rounded-lg border border-purple-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2B0A59]"
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="boarding">Boarding</option>
                  <option value="departed">Departed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#2B0A59]">
            <Plus className="h-4 w-4" />
            Schedule New Flight
          </h2>
          <form onSubmit={handleCreateFlight} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Flight # (RZ555)"
                value={flightForm.flight_number}
                onChange={(e) =>
                  setFlightForm({ ...flightForm, flight_number: e.target.value })
                }
                className="rounded-xl border border-slate-300 px-3 py-2"
                required
              />
              <input
                type="text"
                placeholder="Gate (e.g. C03)"
                value={flightForm.gate}
                onChange={(e) =>
                  setFlightForm({ ...flightForm, gate: e.target.value })
                }
                className="rounded-xl border border-slate-300 px-3 py-2"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Origin Code (RZX)"
                value={flightForm.origin_code}
                onChange={(e) =>
                  setFlightForm({ ...flightForm, origin_code: e.target.value })
                }
                className="rounded-xl border border-slate-300 px-3 py-2"
                required
              />
              <input
                type="text"
                placeholder="Origin City"
                value={flightForm.origin_city}
                onChange={(e) =>
                  setFlightForm({ ...flightForm, origin_city: e.target.value })
                }
                className="rounded-xl border border-slate-300 px-3 py-2"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Dest Code (ROX)"
                value={flightForm.destination_code}
                onChange={(e) =>
                  setFlightForm({
                    ...flightForm,
                    destination_code: e.target.value,
                  })
                }
                className="rounded-xl border border-slate-300 px-3 py-2"
                required
              />
              <input
                type="text"
                placeholder="Dest City"
                value={flightForm.destination_city}
                onChange={(e) =>
                  setFlightForm({
                    ...flightForm,
                    destination_city: e.target.value,
                  })
                }
                className="rounded-xl border border-slate-300 px-3 py-2"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">
                  Departure
                </label>
                <input
                  type="datetime-local"
                  value={flightForm.departure_time}
                  onChange={(e) =>
                    setFlightForm({
                      ...flightForm,
                      departure_time: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-500">
                  Arrival
                </label>
                <input
                  type="datetime-local"
                  value={flightForm.arrival_time}
                  onChange={(e) =>
                    setFlightForm({
                      ...flightForm,
                      arrival_time: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                placeholder="Business Price (R$)"
                value={flightForm.business_price_robux}
                onChange={(e) =>
                  setFlightForm({
                    ...flightForm,
                    business_price_robux: Number(e.target.value),
                  })
                }
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <input
                type="number"
                placeholder="First Class Price (R$)"
                value={flightForm.first_price_robux}
                onChange={(e) =>
                  setFlightForm({
                    ...flightForm,
                    first_price_robux: Number(e.target.value),
                  })
                }
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                placeholder="Biz GamePass ID (opt)"
                value={flightForm.business_gamepass_id}
                onChange={(e) =>
                  setFlightForm({
                    ...flightForm,
                    business_gamepass_id: e.target.value,
                  })
                }
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <input
                type="number"
                placeholder="First GamePass ID (opt)"
                value={flightForm.first_gamepass_id}
                onChange={(e) =>
                  setFlightForm({
                    ...flightForm,
                    first_gamepass_id: e.target.value,
                  })
                }
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <button
              type="submit"
              disabled={creatingFlight}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2B0A59] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#3A1173]"
            >
              {creatingFlight && <Loader2 className="h-4 w-4 animate-spin" />}
              Publish Flight
            </button>
          </form>
        </section>
      </div>

      {/* Audit Logs */}
      <section className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-bold text-[#2B0A59]">
          In-Game Ticket Person Check-In Logs
        </h2>
        <div className="space-y-2 text-xs">
          {overview?.logs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-purple-100 bg-[#FAF7FE] px-4 py-2.5"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                    log.result === "granted" ||
                    log.result === "already_checked_in"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {log.result}
                </span>
                <span className="font-bold text-[#2B0A59]">
                  {log.roblox_username
                    ? `@${log.roblox_username}`
                    : `User ${log.roblox_user_id}`}
                </span>
                <span className="text-slate-600">{log.notes}</span>
              </div>
              <span className="font-mono text-slate-400">
                {new Date(log.created_at).toLocaleString()}
              </span>
            </div>
          ))}
          {overview?.logs.length === 0 && (
            <div className="py-4 text-center text-slate-400">
              No in-game check-in events recorded yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
