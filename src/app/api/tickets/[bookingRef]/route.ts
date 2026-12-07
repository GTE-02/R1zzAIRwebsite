import { NextRequest, NextResponse } from "next/server";
import {
  getCabinGamePassId,
  getCabinPriceRobux,
  getTicketByBookingRef,
  updateTicketSeat,
} from "@/lib/db";
import { getLinkedSession } from "@/lib/session";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ bookingRef: string }> }
) {
  try {
    const { bookingRef } = await context.params;
    const ticket = await getTicketByBookingRef(bookingRef);
    if (!ticket) {
      return NextResponse.json(
        { error: "Booking reference not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ticket,
      priceRobux: getCabinPriceRobux(ticket.flight, ticket.cabin_class),
      gamePassId: getCabinGamePassId(ticket.flight, ticket.cabin_class),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch booking.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ bookingRef: string }> }
) {
  try {
    const { bookingRef } = await context.params;
    const session = await getLinkedSession();
    const existing = await getTicketByBookingRef(bookingRef);
    if (!existing) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    if (!session || session.robloxUserId !== existing.roblox_user_id) {
      return NextResponse.json(
        { error: "Link the owning Roblox account to modify your seat." },
        { status: 403 }
      );
    }

    const body = (await req.json()) as { seatNumber?: string };
    if (!body.seatNumber || !/^[0-9]{1,2}[A-K]$/i.test(body.seatNumber.trim())) {
      return NextResponse.json(
        { error: "Enter a valid seat like 12A or 4K." },
        { status: 400 }
      );
    }

    const updated = await updateTicketSeat(bookingRef, body.seatNumber);
    return NextResponse.json({ ticket: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update seat.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
