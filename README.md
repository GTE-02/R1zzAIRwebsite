# R1zzAIRwebsite — R1zz Air Booking, Check-In & Linked Miles

Official **R1zz Air** web portal (**Next.js + TypeScript + Tailwind CSS + Supabase**) with Roblox account linking, Robux & R1zz Points (Miles) booking, Passport in-game check-in, and Roblox Studio Luau integration.

## Features
- **Exact R1zz Air Portal Layout**: Royal purple header & search hero, white search card with `One Way` / `Book with miles` / `From` / `To` / `Date` / `Search Flights`, quick-action strip (`Select seats`, `Request an upgrade`, `Modify itinerary`, `Credit Card`), and cabin promo banner.
- **Roblox Account Linking (`/api/roblox/lookup`, `/api/roblox/verify`)**: Real Roblox username lookup, headshot avatar, and profile bio verification.
- **Class Booking & Robux Confirmation (`/api/tickets`, `/api/tickets/[bookingRef]/confirm-robux`)**:
  - **Economy (Free)** → Instant confirmation + earns R1zz Points.
  - **Business & First Class (Robux)** → Verifies Roblox Game Pass ownership or in-game `ProcessReceipt` webhook before confirmation.
  - **Book with Miles** → Redeem synced R1zz Points directly for tickets.
- **Synced Miles Between Website & Game (`/api/miles`, `/api/roblox/miles`)**:
  - `miles_accounts` + `miles_transactions` stored in **Supabase** (`R1zzAir`).
  - `R1zzairMilesSync.server.lua` syncs `leaderstats.R1zzMiles` in Roblox Studio and awards flight completion miles.
- **In-Game Ticket Person + Passport Check-In (`roblox/ServerScriptService/R1zzairCheckIn.server.lua`)**:
  - Checks player's `Passport` tool, calls `/api/roblox/checkin`, awards `+50` check-in bonus miles, and places the customized `R1zzairTicket` tool into `player.Backpack`.

## Setup
1. Copy `.env.example` to `.env.local` and paste your `SUPABASE_SERVICE_ROLE_KEY` from Supabase Dashboard (`R1zzAir` project `hueuidimnfykraqzgvnr`).
2. `npm install && npm run dev`
3. Follow [`roblox/README_ROBLOX_SETUP.md`](./roblox/README_ROBLOX_SETUP.md) for Roblox Studio.
