"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  Gamepad2,
  Loader2,
  Plane,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useRobloxSession } from "@/components/RobloxSessionProvider";
import type { MilesAccount, MilesTransaction } from "@/lib/types";

export default function R1zzPointsPage() {
  const { session, loading: sessionLoading, openLinkModal } = useRobloxSession();
  const [account, setAccount] = useState<MilesAccount | null>(null);
  const [transactions, setTransactions] = useState<MilesTransaction[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<number | null>(null);

  useEffect(() => {
    if (!session) return;
    let active = true;
    const currentId = session.robloxUserId;

    fetch("/api/miles", { cache: "no-store" })
      .then((res) => res.json())
      .then(
        (data: {
          account?: MilesAccount | null;
          transactions?: MilesTransaction[];
        }) => {
          if (!active) return;
          setAccount(data.account ?? null);
          setTransactions(data.transactions ?? []);
          setLoadedUserId(currentId);
        }
      )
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
          <Award className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold text-[#2B0A59]">
          R1zz Points &amp; Linked Miles
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Link your Roblox account to sync your R1zz Points balance between this
          website and the Roblox airport game (<code>leaderstats.R1zzMiles</code>
          ).
        </p>
        <button
          type="button"
          onClick={openLinkModal}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2B0A59] px-6 py-3 text-sm font-bold text-white"
        >
          <UserCheck className="h-4 w-4" />
          Link Roblox Account
        </button>
      </div>
    );
  }

  return (
    <div className="pb-24">
      <div className="bg-[#2B0A59] py-12 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-purple-200">
                R1zz Points Loyalty Program
              </div>
              <h1 className="mt-1 text-3xl font-extrabold">
                @{session.username}&apos;s Miles Wallet
              </h1>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#2B0A59]"
            >
              <Plane className="h-4 w-4" />
              Book with Miles
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto -mt-8 max-w-5xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-lg">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Available Balance
            </div>
            <div className="mt-2 font-mono text-4xl font-extrabold text-[#2B0A59]">
              {account?.balance ?? 250}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              R1zz Points (Usable for free flights &amp; upgrades)
            </div>
          </div>

          <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-lg">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Loyalty Tier
            </div>
            <div className="mt-2 flex items-center gap-2 text-2xl font-extrabold text-[#2B0A59]">
              <Sparkles className="h-6 w-6 text-amber-500" />
              {account?.tier ?? "Silver"}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Lifetime Earned: {account?.lifetime_earned ?? 250} miles
            </div>
          </div>

          <div className="rounded-2xl border border-purple-100 bg-[#FAF7FE] p-6 shadow-lg">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2B0A59]">
              <Gamepad2 className="h-4 w-4" />
              In-Game Sync Active
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Synced automatically to{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[#2B0A59]">
                leaderstats.R1zzMiles
              </code>{" "}
              when you join Roblox, check in with the Ticket Person (+50), or
              complete flights!
            </p>
          </div>
        </div>

        {/* Transaction History */}
        <div className="mt-8 rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-[#2B0A59]">
            Miles Activity History
          </h2>
          {transactions.length === 0 ? (
            <p className="text-sm text-slate-500">
              No miles transactions yet. Book a flight or check in in-game to
              earn R1zz Points!
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        tx.delta >= 0
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-purple-50 text-[#2B0A59]"
                      }`}
                    >
                      {tx.delta >= 0 ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <div className="font-semibold text-slate-900">
                        {tx.reason}
                      </div>
                      <div className="text-xs text-slate-400">
                        Source:{" "}
                        <span className="font-mono uppercase">{tx.source}</span>{" "}
                        {tx.booking_ref ? `· Ref ${tx.booking_ref}` : ""}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`font-mono font-bold ${
                        tx.delta >= 0 ? "text-emerald-600" : "text-[#2B0A59]"
                      }`}
                    >
                      {tx.delta >= 0 ? `+${tx.delta}` : tx.delta} Miles
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {new Date(tx.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
