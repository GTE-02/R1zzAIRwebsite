import Link from "next/link";
import { TicketConfirmationView } from "@/components/TicketConfirmationView";
import {
  getCabinGamePassId,
  getCabinPriceRobux,
  getTicketByBookingRef,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ bookingRef: string }>;
}) {
  const { bookingRef } = await params;
  const ticket = await getTicketByBookingRef(bookingRef);

  if (!ticket) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#2B0A59]">Booking Not Found</h1>
        <p className="mt-2 text-sm text-slate-500">
          We couldn&apos;t find an R1zz Air ticket with reference{" "}
          <span className="font-mono font-bold text-[#2B0A59]">
            {bookingRef}
          </span>
          .
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-[#2B0A59] px-6 py-2.5 text-sm font-bold text-white"
        >
          Search Flights
        </Link>
      </div>
    );
  }

  return (
    <TicketConfirmationView
      initialTicket={ticket}
      priceRobux={getCabinPriceRobux(ticket.flight, ticket.cabin_class)}
      gamePassId={getCabinGamePassId(ticket.flight, ticket.cabin_class)}
    />
  );
}
