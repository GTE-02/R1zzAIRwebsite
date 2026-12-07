"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { useRobloxSession } from "./RobloxSessionProvider";

interface LookupCandidate {
  robloxUserId: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  verificationCode: string;
  verified: boolean;
}

export function RobloxLinkModal() {
  const {
    linkModalOpen,
    closeLinkModal,
    setSessionDirect,
    health,
    session,
    milesAccount,
    unlinkAccount,
  } = useRobloxSession();

  const [username, setUsername] = useState("");
  const [candidate, setCandidate] = useState<LookupCandidate | null>(null);
  const [loadingLookup, setLoadingLookup] = useState(false);
  const [loadingVerify, setLoadingVerify] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!linkModalOpen) return null;

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoadingLookup(true);
    try {
      const res = await fetch("/api/roblox/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = (await res.json()) as {
        user?: LookupCandidate;
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Could not find Roblox user.");
        return;
      }
      setCandidate(data.user);
    } catch {
      setError("Network error looking up Roblox account.");
    } finally {
      setLoadingLookup(false);
    }
  }

  async function handleVerify(mode: "bio" | "quick") {
    if (!candidate) return;
    setError(null);
    setLoadingVerify(true);
    try {
      const res = await fetch("/api/roblox/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          robloxUserId: candidate.robloxUserId,
          mode,
        }),
      });
      const data = (await res.json()) as {
        session?: {
          robloxUserId: number;
          username: string;
          displayName: string;
          avatarUrl: string | null;
          verified: boolean;
        };
        error?: string;
      };
      if (!res.ok || !data.session) {
        setError(data.error || "Verification failed.");
        return;
      }
      setSessionDirect(data.session);
      setCandidate(null);
      setUsername("");
      closeLinkModal();
    } catch {
      setError("Network error verifying Roblox account.");
    } finally {
      setLoadingVerify(false);
    }
  }

  function handleCopyCode() {
    if (!candidate) return;
    void navigator.clipboard.writeText(candidate.verificationCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14032E]/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-purple-100 bg-white p-6 text-slate-900 shadow-2xl">
        <button
          type="button"
          onClick={closeLinkModal}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-purple-50 hover:text-[#2B0A59]"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4EFFA] text-[#2B0A59]">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#2B0A59]">
              Link Your Roblox Account
            </h2>
            <p className="text-sm text-slate-500">
              Syncs your tickets, in-game Passport check-in, and R1zz Points.
            </p>
          </div>
        </div>

        {session && !candidate && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
            <div className="flex items-center gap-3">
              {session.avatarUrl ? (
                <Image
                  src={session.avatarUrl}
                  alt={session.username}
                  width={44}
                  height={44}
                  unoptimized
                  className="h-11 w-11 rounded-full border border-emerald-300 bg-white object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2B0A59] text-sm font-bold text-white">
                  {session.username.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  {session.displayName}
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="font-mono text-xs text-emerald-700">
                  @{session.username} · {milesAccount?.balance ?? 250} R1zz
                  Points
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void unlinkAccount()}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Switch
            </button>
          </div>
        )}

        {!candidate ? (
          <form onSubmit={handleLookup} className="space-y-4">
            <div>
              <label
                htmlFor="roblox-username"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Roblox Username
              </label>
              <input
                id="roblox-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Builderman"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-[#2B0A59] focus:outline-none focus:ring-2 focus:ring-[#2B0A59]/15"
                required
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loadingLookup}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2B0A59] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#3A1173] disabled:opacity-60"
            >
              {loadingLookup && <Loader2 className="h-4 w-4 animate-spin" />}
              Find Roblox Account
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-purple-100 bg-[#FAF7FE] p-3.5">
              <div className="flex items-center gap-3">
                {candidate.avatarUrl ? (
                  <Image
                    src={candidate.avatarUrl}
                    alt={candidate.username}
                    width={48}
                    height={48}
                    unoptimized
                    className="h-12 w-12 rounded-full border border-purple-200 bg-white object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2B0A59] font-bold text-white">
                    {candidate.username.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="font-bold text-slate-900">
                    {candidate.displayName}
                  </div>
                  <div className="font-mono text-xs text-slate-500">
                    @{candidate.username} · ID {candidate.robloxUserId}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCandidate(null);
                  setError(null);
                }}
                className="text-xs font-semibold text-[#2B0A59] hover:underline"
              >
                Change
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Bio Verification Code
                </span>
                <a
                  href={`https://www.roblox.com/users/${candidate.robloxUserId}/profile`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B0A59] hover:underline"
                >
                  Open Roblox Profile <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
                <code className="font-mono text-base font-bold tracking-widest text-[#2B0A59]">
                  {candidate.verificationCode}
                </code>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#F4EFFA] px-2.5 py-1 text-xs font-semibold text-[#2B0A59] hover:bg-purple-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
                Paste this code into your Roblox profile{" "}
                <strong className="text-slate-700">About / Bio</strong>, save it,
                and click Verify below.
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={loadingVerify}
                onClick={() => void handleVerify("bio")}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2B0A59] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#3A1173] disabled:opacity-60"
              >
                {loadingVerify ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                Verify via Roblox Bio
              </button>

              {health.allowQuickLink && (
                <button
                  type="button"
                  disabled={loadingVerify}
                  onClick={() => void handleVerify("quick")}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-purple-200 bg-[#F4EFFA] px-4 py-2.5 text-xs font-semibold text-[#2B0A59] transition hover:bg-purple-100 disabled:opacity-60"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Quick Link without Bio Edit (Preview Mode)
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
