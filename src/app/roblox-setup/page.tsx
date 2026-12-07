import React from "react";
import {
  CheckCircle2,
  Code2,
  Database,
  FileCode,
  Gamepad2,
  KeyRound,
  ShieldCheck,
} from "lucide-react";

export default function RobloxSetupPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 pb-24 sm:px-6">
      <div className="mb-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#F4EFFA] px-3.5 py-1 text-xs font-bold text-[#2B0A59]">
          <Gamepad2 className="h-3.5 w-3.5" />
          Roblox Studio &amp; Supabase Integration
        </div>
        <h1 className="text-3xl font-extrabold text-[#2B0A59]">
          Connect Your Roblox Game to R1zz Air
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Copy the Luau scripts from the{" "}
          <code className="rounded bg-[#F4EFFA] px-1.5 py-0.5 font-mono text-[#2B0A59]">
            roblox/
          </code>{" "}
          folder into Roblox Studio to enable Passport check-in, inventory ticket
          delivery, and synced R1zz Points / Miles.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center gap-2.5 text-[#2B0A59]">
            <Database className="h-5 w-5" />
            <h2 className="font-bold">1. Supabase Database Connected</h2>
          </div>
          <ol className="list-inside list-decimal space-y-2 text-sm text-slate-600">
            <li>
              Schema{" "}
              <code className="rounded bg-[#FAF7FE] px-1.5 py-0.5 font-mono text-xs text-[#2B0A59]">
                supabase/migrations/001_init.sql
              </code>{" "}
              includes flights, tickets, check-in logs, and synced miles.
            </li>
            <li>
              Set <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,
              and <code className="font-mono text-xs">SUPABASE_SERVICE_ROLE_KEY</code> in{" "}
              <code className="font-mono text-xs">.env.local</code> / Vercel.
            </li>
          </ol>
        </div>

        <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center gap-2.5 text-[#2B0A59]">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="font-bold">2. Roblox Studio Requirements</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Enable <strong>Allow HTTP Requests</strong> in Game Settings →
                Security.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Put a Tool named <code className="font-mono text-[#2B0A59]">Passport</code>{" "}
                in <code className="font-mono">StarterPack</code>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Name your check-in NPC <code className="font-mono text-[#2B0A59]">TicketPerson</code>{" "}
                with a <code className="font-mono">ProximityPrompt</code>.
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-purple-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2.5 text-[#2B0A59]">
          <FileCode className="h-5 w-5" />
          <h2 className="font-bold">3. Included Luau Scripts &amp; Endpoints</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-purple-100 bg-[#FAF7FE] p-4">
            <div className="font-mono text-xs font-bold text-[#2B0A59]">
              R1zzairCheckIn.server.lua
            </div>
            <p className="mt-1.5 text-xs text-slate-600">
              Checks Passport tool, calls <code>/api/roblox/checkin</code>,
              awards +50 Miles, and puts <code>R1zzairTicket</code> into{" "}
              <code>Backpack</code>.
            </p>
          </div>

          <div className="rounded-xl border border-purple-100 bg-[#FAF7FE] p-4">
            <div className="font-mono text-xs font-bold text-[#2B0A59]">
              R1zzairMilesSync.server.lua
            </div>
            <p className="mt-1.5 text-xs text-slate-600">
              Syncs <code>leaderstats.R1zzMiles</code> with{" "}
              <code>/api/roblox/miles</code> on join &amp; flight completion.
            </p>
          </div>

          <div className="rounded-xl border border-purple-100 bg-[#FAF7FE] p-4">
            <div className="font-mono text-xs font-bold text-[#2B0A59]">
              R1zzairDevProduct.server.lua
            </div>
            <p className="mt-1.5 text-xs text-slate-600">
              Optional <code>ProcessReceipt</code> webhook for in-game Business
              &amp; First Class Robux purchases.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-950 p-4 text-slate-200">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300">
            <Code2 className="h-4 w-4" />
            Check-In &amp; Miles Sync Endpoints
          </div>
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed">
{`POST /api/roblox/checkin    (x-api-key: <ROBLOX_API_SECRET>)
GET  /api/roblox/miles?robloxUserId=12345
POST /api/roblox/miles      ({ robloxUserId, delta: 250, reason: "Flight Completed" })`}
          </pre>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <KeyRound className="h-4 w-4 text-[#2B0A59]" />
          Match <code className="font-mono text-[#2B0A59]">ROBLOX_API_SECRET</code>{" "}
          in your website env and Roblox Server scripts.
        </div>
      </div>
    </div>
  );
}
