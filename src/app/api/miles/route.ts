import { NextResponse } from "next/server";
import { getMilesOverview } from "@/lib/db";
import { getLinkedSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getLinkedSession();
    if (!session) {
      return NextResponse.json({ account: null, transactions: [] });
    }
    const data = await getMilesOverview(
      session.robloxUserId,
      session.username
    );
    return NextResponse.json(data);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load R1zz Points.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
