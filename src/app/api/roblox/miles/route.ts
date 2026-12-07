import { NextRequest, NextResponse } from "next/server";
import { isRobloxServerAuthorized } from "@/lib/auth";
import { adjustMiles, getMilesOverview } from "@/lib/db";

/**
 * GET /api/roblox/miles?robloxUserId=12345&username=Player
 * Syncs the player's website R1zz Points / Miles into the Roblox game (leaderstats).
 */
export async function GET(req: NextRequest) {
  if (!isRobloxServerAuthorized(req)) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized Roblox server key." },
      { status: 401 }
    );
  }

  const robloxUserId = Number(req.nextUrl.searchParams.get("robloxUserId"));
  const username = req.nextUrl.searchParams.get("username") || undefined;

  if (!robloxUserId || Number.isNaN(robloxUserId)) {
    return NextResponse.json(
      { ok: false, error: "Valid robloxUserId query param is required." },
      { status: 400 }
    );
  }

  const overview = await getMilesOverview(robloxUserId, username);
  return NextResponse.json({
    ok: true,
    robloxUserId,
    balance: overview.account.balance,
    lifetimeEarned: overview.account.lifetime_earned,
    tier: overview.account.tier,
  });
}

/**
 * POST /api/roblox/miles
 * Awards or deducts R1zz Points / Miles from the Roblox game (e.g. flight completed, lounge reward).
 */
export async function POST(req: NextRequest) {
  if (!isRobloxServerAuthorized(req)) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized Roblox server key." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      robloxUserId?: number;
      username?: string;
      delta?: number;
      reason?: string;
      bookingRef?: string;
    };

    const robloxUserId = Number(body.robloxUserId);
    const delta = Number(body.delta);

    if (!robloxUserId || Number.isNaN(robloxUserId) || !delta || Number.isNaN(delta)) {
      return NextResponse.json(
        { ok: false, error: "Valid robloxUserId and non-zero delta are required." },
        { status: 400 }
      );
    }

    const result = await adjustMiles({
      robloxUserId,
      username: body.username,
      delta,
      reason: body.reason || "In-Game Flight Miles",
      source: "roblox_game",
      bookingRef: body.bookingRef || null,
    });

    return NextResponse.json({
      ok: true,
      balance: result.account.balance,
      lifetimeEarned: result.account.lifetime_earned,
      tier: result.account.tier,
      transaction: result.transaction,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to sync Roblox miles.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
