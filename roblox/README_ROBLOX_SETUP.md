# R1zz Air — Roblox Studio Setup Guide

Connect your Roblox airport game to **R1zzAIRwebsite** + **Supabase** for Passport check-in, inventory ticket delivery, and synced **R1zz Points / Miles**.

## 1. Enable HTTP Requests
1. In **Roblox Studio**, open **Home → Game Settings → Security**.
2. Enable **Allow HTTP Requests** and save.

## 2. Add `Passport` Tool & `TicketPerson` NPC
1. Put a `Tool` named **`Passport`** inside **`StarterPack`**.
2. Place an NPC/Desk named **`TicketPerson`** in **`Workspace`** with a **`ProximityPrompt`** (`ActionText`: `Give Passport & Check In`).

## 3. Install the Luau Scripts
1. `ServerScriptService/R1zzairCheckIn.server.lua` → checks Passport, calls `/api/roblox/checkin`, awards `+50` R1zz Miles, and places `R1zzairTicket` into `player.Backpack`.
2. `ServerScriptService/R1zzairMilesSync.server.lua` → creates `leaderstats.R1zzMiles` synced with your website & Supabase, and exposes `_G.AwardR1zzMiles(player, delta, reason)` for flight completions.
3. `StarterPlayer/StarterPlayerScripts/R1zzairCheckInClient.client.lua` → displays the check-in UI banner.
4. *(Optional)* `ServerScriptService/R1zzairDevProduct.server.lua` → confirms Business/First Class Robux Developer Products in-game.

Update `API_BASE_URL` and `ROBLOX_API_SECRET` in the server scripts to match your deployment.
