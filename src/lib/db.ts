import crypto from "crypto";
import fs from "fs";
import path from "path";
import {
  getSupabasePublicClient,
  getSupabaseServerClient,
  isSupabaseConfigured,
} from "./supabase";
import type {
  CabinClass,
  CheckInLog,
  CheckInResult,
  Flight,
  FlightStatus,
  LoyaltyTier,
  MilesAccount,
  MilesTransaction,
  PaymentMethod,
  RobloxLink,
  Ticket,
  TicketStatus,
  TicketWithFlight,
} from "./types";

interface LocalStoreData {
  roblox_links: RobloxLink[];
  miles_accounts: MilesAccount[];
  miles_transactions: MilesTransaction[];
  flights: Flight[];
  tickets: Ticket[];
  checkin_logs: CheckInLog[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), ".r1zzair-local-db.json");

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

function createSeedFlights(): Flight[] {
  const now = new Date().toISOString();
  const defaultBizPass = Number(
    process.env.NEXT_PUBLIC_DEFAULT_BUSINESS_GAMEPASS_ID || 0
  );
  const defaultFirstPass = Number(
    process.env.NEXT_PUBLIC_DEFAULT_FIRST_GAMEPASS_ID || 0
  );

  return [
    {
      id: "11111111-1111-4111-8111-111111111101",
      flight_number: "RZ101",
      origin_code: "RZX",
      origin_city: "Rizzonia International",
      destination_code: "BLX",
      destination_city: "Bloxburg Skyport",
      departure_time: hoursFromNow(2),
      arrival_time: hoursFromNow(4.5),
      aircraft: "Airbus A350-900",
      gate: "G04",
      terminal: "Terminal 1",
      economy_price_robux: 0,
      business_price_robux: 250,
      first_price_robux: 650,
      economy_miles_price: 400,
      business_miles_price: 1200,
      first_miles_price: 2800,
      miles_earned_economy: 150,
      miles_earned_business: 400,
      miles_earned_first: 900,
      business_gamepass_id: defaultBizPass > 0 ? defaultBizPass : null,
      first_gamepass_id: defaultFirstPass > 0 ? defaultFirstPass : null,
      business_devproduct_id: null,
      first_devproduct_id: null,
      status: "boarding",
      total_seats: 180,
      created_at: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111102",
      flight_number: "RZ204",
      origin_code: "RZX",
      origin_city: "Rizzonia International",
      destination_code: "KRM",
      destination_city: "Korblox Metro Hub",
      departure_time: hoursFromNow(5),
      arrival_time: hoursFromNow(8.25),
      aircraft: "Boeing 787-9 Dreamliner",
      gate: "B12",
      terminal: "Terminal 2",
      economy_price_robux: 0,
      business_price_robux: 300,
      first_price_robux: 750,
      economy_miles_price: 450,
      business_miles_price: 1400,
      first_miles_price: 3200,
      miles_earned_economy: 200,
      miles_earned_business: 500,
      miles_earned_first: 1100,
      business_gamepass_id: defaultBizPass > 0 ? defaultBizPass : null,
      first_gamepass_id: defaultFirstPass > 0 ? defaultFirstPass : null,
      business_devproduct_id: null,
      first_devproduct_id: null,
      status: "scheduled",
      total_seats: 160,
      created_at: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111103",
      flight_number: "RZ309",
      origin_code: "BLX",
      origin_city: "Bloxburg Skyport",
      destination_code: "DMN",
      destination_city: "Dominus Bay Resort",
      departure_time: hoursFromNow(24),
      arrival_time: hoursFromNow(27),
      aircraft: "Airbus A321neo",
      gate: "A02",
      terminal: "Terminal 1",
      economy_price_robux: 0,
      business_price_robux: 200,
      first_price_robux: 500,
      economy_miles_price: 350,
      business_miles_price: 1000,
      first_miles_price: 2400,
      miles_earned_economy: 120,
      miles_earned_business: 350,
      miles_earned_first: 800,
      business_gamepass_id: defaultBizPass > 0 ? defaultBizPass : null,
      first_gamepass_id: defaultFirstPass > 0 ? defaultFirstPass : null,
      business_devproduct_id: null,
      first_devproduct_id: null,
      status: "scheduled",
      total_seats: 140,
      created_at: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111104",
      flight_number: "RZ777",
      origin_code: "RZX",
      origin_city: "Rizzonia International",
      destination_code: "VKL",
      destination_city: "Valkyrie Isles",
      departure_time: hoursFromNow(48),
      arrival_time: hoursFromNow(54),
      aircraft: "Boeing 777-300ER",
      gate: "F01",
      terminal: "VIP Concourse",
      economy_price_robux: 0,
      business_price_robux: 400,
      first_price_robux: 950,
      economy_miles_price: 600,
      business_miles_price: 1800,
      first_miles_price: 4000,
      miles_earned_economy: 250,
      miles_earned_business: 650,
      miles_earned_first: 1400,
      business_gamepass_id: defaultBizPass > 0 ? defaultBizPass : null,
      first_gamepass_id: defaultFirstPass > 0 ? defaultFirstPass : null,
      business_devproduct_id: null,
      first_devproduct_id: null,
      status: "scheduled",
      total_seats: 220,
      created_at: now,
    },
  ];
}

function readLocalStore(): LocalStoreData {
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const raw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
      const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
      if (parsed && Array.isArray(parsed.flights)) {
        return {
          roblox_links: parsed.roblox_links ?? [],
          miles_accounts: parsed.miles_accounts ?? [],
          miles_transactions: parsed.miles_transactions ?? [],
          flights: parsed.flights,
          tickets: parsed.tickets ?? [],
          checkin_logs: parsed.checkin_logs ?? [],
        };
      }
    }
  } catch {
    // Re-seed if corrupted
  }
  const initial: LocalStoreData = {
    roblox_links: [],
    miles_accounts: [],
    miles_transactions: [],
    flights: createSeedFlights(),
    tickets: [],
    checkin_logs: [],
  };
  writeLocalStore(initial);
  return initial;
}

function writeLocalStore(data: LocalStoreData): void {
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

export function computeTier(lifetimeEarned: number): LoyaltyTier {
  if (lifetimeEarned >= 7500) return "Diamond";
  if (lifetimeEarned >= 3000) return "Platinum";
  if (lifetimeEarned >= 1000) return "Gold";
  return "Silver";
}

export function generateBookingRef(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  const bytes = crypto.randomBytes(5);
  for (let i = 0; i < 5; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `R1Z-${suffix}`;
}

export function generateSeatNumber(
  cabinClass: CabinClass,
  existingSeats: string[]
): string {
  const rowRange =
    cabinClass === "first"
      ? [1, 4]
      : cabinClass === "business"
        ? [5, 12]
        : [14, 36];
  const letters =
    cabinClass === "first"
      ? ["A", "K"]
      : cabinClass === "business"
        ? ["A", "C", "D", "F"]
        : ["A", "B", "C", "D", "E", "F"];

  const taken = new Set(existingSeats);
  for (let row = rowRange[0]; row <= rowRange[1]; row++) {
    for (const letter of letters) {
      const seat = `${row}${letter}`;
      if (!taken.has(seat)) return seat;
    }
  }
  return `${rowRange[1]}A`;
}

export function getCabinPriceRobux(
  flight: Flight,
  cabinClass: CabinClass
): number {
  if (cabinClass === "first") return flight.first_price_robux;
  if (cabinClass === "business") return flight.business_price_robux;
  return flight.economy_price_robux;
}

export function getCabinMilesPrice(
  flight: Flight,
  cabinClass: CabinClass
): number {
  if (cabinClass === "first") return flight.first_miles_price;
  if (cabinClass === "business") return flight.business_miles_price;
  return flight.economy_miles_price;
}

export function getCabinMilesEarned(
  flight: Flight,
  cabinClass: CabinClass
): number {
  if (cabinClass === "first") return flight.miles_earned_first;
  if (cabinClass === "business") return flight.miles_earned_business;
  return flight.miles_earned_economy;
}

export function getCabinGamePassId(
  flight: Flight,
  cabinClass: CabinClass
): number | null {
  if (cabinClass === "first") {
    return (
      flight.first_gamepass_id ||
      Number(process.env.NEXT_PUBLIC_DEFAULT_FIRST_GAMEPASS_ID || 0) ||
      null
    );
  }
  if (cabinClass === "business") {
    return (
      flight.business_gamepass_id ||
      Number(process.env.NEXT_PUBLIC_DEFAULT_BUSINESS_GAMEPASS_ID || 0) ||
      null
    );
  }
  return null;
}

export async function listFlights(): Promise<Flight[]> {
  const sb = getSupabaseServerClient() || getSupabasePublicClient();
  if (sb) {
    const { data, error } = await sb
      .from("flights")
      .select("*")
      .order("departure_time", { ascending: true });
    if (!error && data) return data as Flight[];
  }
  const store = readLocalStore();
  return [...store.flights].sort((a, b) =>
    a.departure_time.localeCompare(b.departure_time)
  );
}

export async function getFlightById(flightId: string): Promise<Flight | null> {
  const sb = getSupabaseServerClient() || getSupabasePublicClient();
  if (sb) {
    const { data, error } = await sb
      .from("flights")
      .select("*")
      .eq("id", flightId)
      .maybeSingle();
    if (!error && data) return data as Flight;
  }
  const store = readLocalStore();
  return store.flights.find((f) => f.id === flightId) ?? null;
}

export async function createFlight(
  input: Omit<Flight, "id" | "created_at">
): Promise<Flight> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("flights")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Flight;
  }
  const store = readLocalStore();
  const created: Flight = {
    ...input,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  store.flights.push(created);
  writeLocalStore(store);
  return created;
}

export async function updateFlightStatus(
  flightId: string,
  status: FlightStatus
): Promise<Flight | null> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("flights")
      .update({ status })
      .eq("id", flightId)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Flight) ?? null;
  }
  const store = readLocalStore();
  const flight = store.flights.find((f) => f.id === flightId);
  if (!flight) return null;
  flight.status = status;
  writeLocalStore(store);
  return flight;
}

export async function ensureMilesAccount(
  robloxUserId: number,
  username: string
): Promise<MilesAccount> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data: existing } = await sb
      .from("miles_accounts")
      .select("*")
      .eq("roblox_user_id", robloxUserId)
      .maybeSingle();
    if (existing) return existing as MilesAccount;

    const { data: created, error } = await sb
      .from("miles_accounts")
      .insert({
        roblox_user_id: robloxUserId,
        username,
        balance: 250,
        lifetime_earned: 250,
        tier: "Silver",
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);

    await sb.from("miles_transactions").insert({
      roblox_user_id: robloxUserId,
      delta: 250,
      reason: "R1zz Points Welcome Bonus",
      source: "website",
      booking_ref: null,
    });
    return created as MilesAccount;
  }

  const store = readLocalStore();
  const existing = store.miles_accounts.find(
    (m) => m.roblox_user_id === robloxUserId
  );
  if (existing) return existing;

  const now = new Date().toISOString();
  const created: MilesAccount = {
    id: crypto.randomUUID(),
    roblox_user_id: robloxUserId,
    username,
    balance: 250,
    lifetime_earned: 250,
    tier: "Silver",
    created_at: now,
    updated_at: now,
  };
  store.miles_accounts.push(created);
  store.miles_transactions.unshift({
    id: crypto.randomUUID(),
    roblox_user_id: robloxUserId,
    delta: 250,
    reason: "R1zz Points Welcome Bonus",
    source: "website",
    booking_ref: null,
    created_at: now,
  });
  writeLocalStore(store);
  return created;
}

export async function adjustMiles(params: {
  robloxUserId: number;
  username?: string;
  delta: number;
  reason: string;
  source: "website" | "roblox_game" | "admin";
  bookingRef?: string | null;
}): Promise<{ account: MilesAccount; transaction: MilesTransaction }> {
  const current = await ensureMilesAccount(
    params.robloxUserId,
    params.username || `User${params.robloxUserId}`
  );
  const nextBalance = current.balance + params.delta;
  if (nextBalance < 0) {
    throw new Error(
      `Insufficient R1zz Points. Need ${Math.abs(params.delta)} miles, you have ${current.balance}.`
    );
  }
  const nextLifetime =
    params.delta > 0
      ? current.lifetime_earned + params.delta
      : current.lifetime_earned;
  const nextTier = computeTier(nextLifetime);
  const now = new Date().toISOString();

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data: updatedAccount, error: accErr } = await sb
      .from("miles_accounts")
      .update({
        username: params.username || current.username,
        balance: nextBalance,
        lifetime_earned: nextLifetime,
        tier: nextTier,
        updated_at: now,
      })
      .eq("roblox_user_id", params.robloxUserId)
      .select("*")
      .single();
    if (accErr) throw new Error(accErr.message);

    const { data: tx, error: txErr } = await sb
      .from("miles_transactions")
      .insert({
        roblox_user_id: params.robloxUserId,
        delta: params.delta,
        reason: params.reason,
        source: params.source,
        booking_ref: params.bookingRef ?? null,
      })
      .select("*")
      .single();
    if (txErr) throw new Error(txErr.message);

    return {
      account: updatedAccount as MilesAccount,
      transaction: tx as MilesTransaction,
    };
  }

  const store = readLocalStore();
  const acc = store.miles_accounts.find(
    (m) => m.roblox_user_id === params.robloxUserId
  )!;
  acc.username = params.username || acc.username;
  acc.balance = nextBalance;
  acc.lifetime_earned = nextLifetime;
  acc.tier = nextTier;
  acc.updated_at = now;

  const tx: MilesTransaction = {
    id: crypto.randomUUID(),
    roblox_user_id: params.robloxUserId,
    delta: params.delta,
    reason: params.reason,
    source: params.source,
    booking_ref: params.bookingRef ?? null,
    created_at: now,
  };
  store.miles_transactions.unshift(tx);
  store.miles_transactions = store.miles_transactions.slice(0, 200);
  writeLocalStore(store);
  return { account: acc, transaction: tx };
}

export async function getMilesOverview(
  robloxUserId: number,
  username?: string
): Promise<{ account: MilesAccount; transactions: MilesTransaction[] }> {
  const account = await ensureMilesAccount(
    robloxUserId,
    username || `User${robloxUserId}`
  );
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data } = await sb
      .from("miles_transactions")
      .select("*")
      .eq("roblox_user_id", robloxUserId)
      .order("created_at", { ascending: false })
      .limit(30);
    return { account, transactions: (data ?? []) as MilesTransaction[] };
  }
  const store = readLocalStore();
  return {
    account,
    transactions: store.miles_transactions
      .filter((t) => t.roblox_user_id === robloxUserId)
      .slice(0, 30),
  };
}

export async function upsertRobloxLink(params: {
  roblox_user_id: number;
  username: string;
  display_name: string;
  avatar_url: string | null;
  verification_code: string;
  verified?: boolean;
}): Promise<RobloxLink> {
  const now = new Date().toISOString();
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("roblox_links")
      .upsert(
        {
          roblox_user_id: params.roblox_user_id,
          username: params.username,
          display_name: params.display_name,
          avatar_url: params.avatar_url,
          verification_code: params.verification_code,
          verified: params.verified ?? false,
          verified_at: params.verified ? now : null,
          updated_at: now,
        },
        { onConflict: "roblox_user_id" }
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as RobloxLink;
  }

  const store = readLocalStore();
  const existing = store.roblox_links.find(
    (l) => l.roblox_user_id === params.roblox_user_id
  );
  if (existing) {
    existing.username = params.username;
    existing.display_name = params.display_name;
    existing.avatar_url = params.avatar_url;
    existing.verification_code = params.verification_code;
    existing.verified = params.verified ?? existing.verified;
    existing.verified_at = params.verified ? now : existing.verified_at;
    existing.updated_at = now;
    writeLocalStore(store);
    return existing;
  }

  const created: RobloxLink = {
    id: crypto.randomUUID(),
    roblox_user_id: params.roblox_user_id,
    username: params.username,
    display_name: params.display_name,
    avatar_url: params.avatar_url,
    verification_code: params.verification_code,
    verified: params.verified ?? false,
    verified_at: params.verified ? now : null,
    created_at: now,
    updated_at: now,
  };
  store.roblox_links.push(created);
  writeLocalStore(store);
  return created;
}

export async function getRobloxLinkByUserId(
  robloxUserId: number
): Promise<RobloxLink | null> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("roblox_links")
      .select("*")
      .eq("roblox_user_id", robloxUserId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as RobloxLink) ?? null;
  }
  const store = readLocalStore();
  return (
    store.roblox_links.find((l) => l.roblox_user_id === robloxUserId) ?? null
  );
}

export async function markRobloxLinkVerified(
  robloxUserId: number
): Promise<RobloxLink | null> {
  const now = new Date().toISOString();
  const sb = getSupabaseServerClient();
  let updated: RobloxLink | null = null;
  if (sb) {
    const { data, error } = await sb
      .from("roblox_links")
      .update({ verified: true, verified_at: now, updated_at: now })
      .eq("roblox_user_id", robloxUserId)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    updated = (data as RobloxLink) ?? null;
  } else {
    const store = readLocalStore();
    const link = store.roblox_links.find(
      (l) => l.roblox_user_id === robloxUserId
    );
    if (!link) return null;
    link.verified = true;
    link.verified_at = now;
    link.updated_at = now;
    writeLocalStore(store);
    updated = link;
  }

  if (updated) {
    await ensureMilesAccount(updated.roblox_user_id, updated.username);
  }
  return updated;
}

export async function createTicket(params: {
  flight: Flight;
  roblox_user_id: number;
  roblox_username: string;
  cabin_class: CabinClass;
  payWithMiles?: boolean;
}): Promise<TicketWithFlight> {
  const booking_ref = generateBookingRef();
  const robuxPrice = getCabinPriceRobux(params.flight, params.cabin_class);
  const milesPrice = getCabinMilesPrice(params.flight, params.cabin_class);
  const milesEarned = getCabinMilesEarned(params.flight, params.cabin_class);

  let status: TicketStatus = "confirmed";
  let payment_method: PaymentMethod = "free";
  let payment_reference: string | null = null;
  let miles_used = 0;
  let miles_awarded = 0;

  if (params.payWithMiles) {
    await adjustMiles({
      robloxUserId: params.roblox_user_id,
      username: params.roblox_username,
      delta: -milesPrice,
      reason: `Redeemed ${milesPrice} R1zz Points for ${params.flight.flight_number} (${params.cabin_class.toUpperCase()})`,
      source: "website",
      bookingRef: booking_ref,
    });
    status = "confirmed";
    payment_method = "miles";
    payment_reference = `MILES-${milesPrice}`;
    miles_used = milesPrice;
  } else if (robuxPrice > 0) {
    status = "pending_payment";
    payment_method = "gamepass";
  } else {
    status = "confirmed";
    payment_method = "free";
    await adjustMiles({
      robloxUserId: params.roblox_user_id,
      username: params.roblox_username,
      delta: milesEarned,
      reason: `Earned miles for ${params.flight.flight_number} (${params.cabin_class.toUpperCase()})`,
      source: "website",
      bookingRef: booking_ref,
    });
    miles_awarded = milesEarned;
  }

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data: existingRows } = await sb
      .from("tickets")
      .select("seat_number")
      .eq("flight_id", params.flight.id)
      .neq("status", "cancelled");

    const seat_number = generateSeatNumber(
      params.cabin_class,
      (existingRows ?? []).map((r) => r.seat_number as string)
    );

    const { data, error } = await sb
      .from("tickets")
      .insert({
        booking_ref,
        flight_id: params.flight.id,
        roblox_user_id: params.roblox_user_id,
        roblox_username: params.roblox_username,
        cabin_class: params.cabin_class,
        seat_number,
        status,
        robux_paid: 0,
        miles_used,
        miles_awarded,
        payment_method,
        payment_reference,
        checked_in: false,
        passport_verified: false,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return { ...(data as Ticket), flight: params.flight };
  }

  const store = readLocalStore();
  const takenSeats = store.tickets
    .filter((t) => t.flight_id === params.flight.id && t.status !== "cancelled")
    .map((t) => t.seat_number);

  const created: Ticket = {
    id: crypto.randomUUID(),
    booking_ref,
    flight_id: params.flight.id,
    roblox_user_id: params.roblox_user_id,
    roblox_username: params.roblox_username,
    cabin_class: params.cabin_class,
    seat_number: generateSeatNumber(params.cabin_class, takenSeats),
    status,
    robux_paid: 0,
    miles_used,
    miles_awarded,
    payment_method,
    payment_reference,
    checked_in: false,
    passport_verified: false,
    checked_in_at: null,
    created_at: new Date().toISOString(),
  };
  store.tickets.push(created);
  writeLocalStore(store);
  return { ...created, flight: params.flight };
}

export async function getTicketByBookingRef(
  bookingRef: string
): Promise<TicketWithFlight | null> {
  const cleanRef = bookingRef.trim().toUpperCase();
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("tickets")
      .select("*, flight:flights(*)")
      .eq("booking_ref", cleanRef)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as TicketWithFlight) ?? null;
  }

  const store = readLocalStore();
  const ticket = store.tickets.find((t) => t.booking_ref === cleanRef);
  if (!ticket) return null;
  const flight = store.flights.find((f) => f.id === ticket.flight_id);
  if (!flight) return null;
  return { ...ticket, flight };
}

export async function listTicketsByRobloxUser(
  robloxUserId: number
): Promise<TicketWithFlight[]> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("tickets")
      .select("*, flight:flights(*)")
      .eq("roblox_user_id", robloxUserId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as TicketWithFlight[];
  }

  const store = readLocalStore();
  return store.tickets
    .filter((t) => t.roblox_user_id === robloxUserId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((t) => {
      const flight = store.flights.find((f) => f.id === t.flight_id);
      return flight ? { ...t, flight } : null;
    })
    .filter((x): x is TicketWithFlight => x !== null);
}

export async function listAllTickets(): Promise<TicketWithFlight[]> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("tickets")
      .select("*, flight:flights(*)")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    return (data ?? []) as TicketWithFlight[];
  }

  const store = readLocalStore();
  return [...store.tickets]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((t) => {
      const flight = store.flights.find((f) => f.id === t.flight_id);
      return flight ? { ...t, flight } : null;
    })
    .filter((x): x is TicketWithFlight => x !== null);
}

export async function updateTicketSeat(
  bookingRef: string,
  seatNumber: string
): Promise<TicketWithFlight | null> {
  const cleanRef = bookingRef.trim().toUpperCase();
  const cleanSeat = seatNumber.trim().toUpperCase();
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("tickets")
      .update({ seat_number: cleanSeat })
      .eq("booking_ref", cleanRef)
      .select("*, flight:flights(*)")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as TicketWithFlight) ?? null;
  }

  const store = readLocalStore();
  const ticket = store.tickets.find((t) => t.booking_ref === cleanRef);
  if (!ticket) return null;
  ticket.seat_number = cleanSeat;
  writeLocalStore(store);
  const flight = store.flights.find((f) => f.id === ticket.flight_id);
  return flight ? { ...ticket, flight } : null;
}

export async function confirmTicketPayment(params: {
  bookingRef: string;
  robuxPaid: number;
  paymentMethod: PaymentMethod;
  paymentReference: string;
}): Promise<TicketWithFlight | null> {
  const existing = await getTicketByBookingRef(params.bookingRef);
  if (!existing) return null;

  const milesEarned =
    existing.miles_awarded > 0
      ? 0
      : getCabinMilesEarned(existing.flight, existing.cabin_class);

  if (milesEarned > 0) {
    await adjustMiles({
      robloxUserId: existing.roblox_user_id,
      username: existing.roblox_username,
      delta: milesEarned,
      reason: `Earned miles for ${existing.flight.flight_number} (${existing.cabin_class.toUpperCase()})`,
      source: "website",
      bookingRef: existing.booking_ref,
    });
  }

  const totalAwarded = existing.miles_awarded + milesEarned;
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("tickets")
      .update({
        status: "confirmed",
        robux_paid: params.robuxPaid,
        miles_awarded: totalAwarded,
        payment_method: params.paymentMethod,
        payment_reference: params.paymentReference,
      })
      .eq("booking_ref", existing.booking_ref)
      .select("*, flight:flights(*)")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as TicketWithFlight) ?? null;
  }

  const store = readLocalStore();
  const ticket = store.tickets.find(
    (t) => t.booking_ref === existing.booking_ref
  );
  if (!ticket) return null;
  ticket.status = "confirmed";
  ticket.robux_paid = params.robuxPaid;
  ticket.miles_awarded = totalAwarded;
  ticket.payment_method = params.paymentMethod;
  ticket.payment_reference = params.paymentReference;
  writeLocalStore(store);

  return { ...ticket, flight: existing.flight };
}

export async function recordCheckInLog(params: {
  ticket_id: string | null;
  booking_ref: string | null;
  roblox_user_id: number;
  roblox_username: string | null;
  agent_name: string;
  result: CheckInResult;
  notes: string;
}): Promise<CheckInLog> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("checkin_logs")
      .insert(params)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as CheckInLog;
  }

  const store = readLocalStore();
  const log: CheckInLog = {
    id: crypto.randomUUID(),
    ...params,
    created_at: new Date().toISOString(),
  };
  store.checkin_logs.unshift(log);
  store.checkin_logs = store.checkin_logs.slice(0, 100);
  writeLocalStore(store);
  return log;
}

export async function listCheckInLogs(): Promise<CheckInLog[]> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("checkin_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return (data ?? []) as CheckInLog[];
  }
  const store = readLocalStore();
  return store.checkin_logs.slice(0, 50);
}

export async function performRobloxCheckIn(params: {
  robloxUserId: number;
  username?: string;
  flightNumber?: string;
  agentName?: string;
}): Promise<{
  ok: boolean;
  code:
    | "CHECKED_IN"
    | "REISSUED"
    | "NO_TICKET"
    | "PAYMENT_REQUIRED"
    | "CANCELLED";
  message: string;
  ticket?: TicketWithFlight;
  miles?: { balance: number; tier: LoyaltyTier; bonusAwarded: number };
}> {
  const agentName = params.agentName || "Ticket Person";
  const allUserTickets = await listTicketsByRobloxUser(params.robloxUserId);

  const matching = params.flightNumber
    ? allUserTickets.filter(
        (t) =>
          t.flight.flight_number.toUpperCase() ===
          params.flightNumber!.trim().toUpperCase()
      )
    : allUserTickets;

  const active = matching.find((t) => t.status !== "cancelled");

  if (!active) {
    await recordCheckInLog({
      ticket_id: null,
      booking_ref: null,
      roblox_user_id: params.robloxUserId,
      roblox_username: params.username ?? null,
      agent_name: agentName,
      result: "denied_no_ticket",
      notes: params.flightNumber
        ? `No booking found for flight ${params.flightNumber}`
        : "No R1zz Air booking found for Roblox user",
    });
    return {
      ok: false,
      code: "NO_TICKET",
      message:
        "No R1zz Air reservation found for your Roblox account. Book a ticket on the R1zz Air website first!",
    };
  }

  if (active.status === "pending_payment") {
    await recordCheckInLog({
      ticket_id: active.id,
      booking_ref: active.booking_ref,
      roblox_user_id: params.robloxUserId,
      roblox_username: active.roblox_username,
      agent_name: agentName,
      result: "denied_unpaid",
      notes: `${active.cabin_class.toUpperCase()} ticket awaiting Robux confirmation`,
    });
    return {
      ok: false,
      code: "PAYMENT_REQUIRED",
      message: `Booking ${active.booking_ref} (${active.cabin_class.toUpperCase()}) requires Robux payment confirmation on the R1zz Air website.`,
      ticket: active,
    };
  }

  const wasAlreadyCheckedIn = active.checked_in;
  const now = new Date().toISOString();

  // Award +50 R1zz Points In-Game Check-In bonus on first check-in
  const bonusAwarded = wasAlreadyCheckedIn ? 0 : 50;
  let milesInfo: { balance: number; tier: LoyaltyTier; bonusAwarded: number };

  if (bonusAwarded > 0) {
    const adjusted = await adjustMiles({
      robloxUserId: params.robloxUserId,
      username: active.roblox_username,
      delta: bonusAwarded,
      reason: `In-Game Passport Check-In Bonus (${active.flight.flight_number})`,
      source: "roblox_game",
      bookingRef: active.booking_ref,
    });
    milesInfo = {
      balance: adjusted.account.balance,
      tier: adjusted.account.tier,
      bonusAwarded,
    };
  } else {
    const existingMiles = await ensureMilesAccount(
      params.robloxUserId,
      active.roblox_username
    );
    milesInfo = {
      balance: existingMiles.balance,
      tier: existingMiles.tier,
      bonusAwarded: 0,
    };
  }

  const sb = getSupabaseServerClient();
  let updatedTicket: TicketWithFlight = {
    ...active,
    status: "checked_in",
    checked_in: true,
    passport_verified: true,
    checked_in_at: active.checked_in_at || now,
    miles_awarded: active.miles_awarded + bonusAwarded,
  };

  if (sb) {
    const { data, error } = await sb
      .from("tickets")
      .update({
        status: "checked_in",
        checked_in: true,
        passport_verified: true,
        checked_in_at: active.checked_in_at || now,
        miles_awarded: active.miles_awarded + bonusAwarded,
      })
      .eq("id", active.id)
      .select("*, flight:flights(*)")
      .single();
    if (error) throw new Error(error.message);
    updatedTicket = data as TicketWithFlight;
  } else {
    const store = readLocalStore();
    const t = store.tickets.find((item) => item.id === active.id);
    if (t) {
      t.status = "checked_in";
      t.checked_in = true;
      t.passport_verified = true;
      t.checked_in_at = t.checked_in_at || now;
      t.miles_awarded = t.miles_awarded + bonusAwarded;
      writeLocalStore(store);
    }
  }

  await recordCheckInLog({
    ticket_id: updatedTicket.id,
    booking_ref: updatedTicket.booking_ref,
    roblox_user_id: params.robloxUserId,
    roblox_username: updatedTicket.roblox_username,
    agent_name: agentName,
    result: wasAlreadyCheckedIn ? "already_checked_in" : "granted",
    notes: wasAlreadyCheckedIn
      ? `Re-issued boarding pass (${updatedTicket.cabin_class.toUpperCase()}) for ${updatedTicket.flight.flight_number}`
      : `Passport verified & ${updatedTicket.cabin_class.toUpperCase()} ticket granted (+50 R1zz Points) for ${updatedTicket.flight.flight_number}`,
  });

  return {
    ok: true,
    code: wasAlreadyCheckedIn ? "REISSUED" : "CHECKED_IN",
    message: wasAlreadyCheckedIn
      ? `Welcome back ${updatedTicket.roblox_username}! Your ${updatedTicket.cabin_class.toUpperCase()} ticket (${updatedTicket.booking_ref}) is in your inventory.`
      : `Passport verified! Welcome aboard ${updatedTicket.flight.flight_number}. Ticket added to your inventory (+50 R1zz Points)!`,
    ticket: updatedTicket,
    miles: milesInfo,
  };
}

export function getStorageMode(): "supabase" | "local_preview" {
  return isSupabaseConfigured() ? "supabase" : "local_preview";
}
