export type CabinClass = "economy" | "business" | "first";

export type FlightStatus = "scheduled" | "boarding" | "departed" | "cancelled";

export type TicketStatus =
  | "pending_payment"
  | "confirmed"
  | "checked_in"
  | "cancelled";

export type PaymentMethod =
  | "free"
  | "gamepass"
  | "devproduct"
  | "miles"
  | "sandbox";

export type CheckInResult =
  | "granted"
  | "denied_no_ticket"
  | "denied_unpaid"
  | "already_checked_in";

export type LoyaltyTier = "Silver" | "Gold" | "Platinum" | "Diamond";

export interface RobloxLink {
  id: string;
  roblox_user_id: number;
  username: string;
  display_name: string;
  avatar_url: string | null;
  verification_code: string;
  verified: boolean;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MilesAccount {
  id: string;
  roblox_user_id: number;
  username: string;
  balance: number;
  lifetime_earned: number;
  tier: LoyaltyTier;
  created_at: string;
  updated_at: string;
}

export interface MilesTransaction {
  id: string;
  roblox_user_id: number;
  delta: number;
  reason: string;
  source: "website" | "roblox_game" | "admin";
  booking_ref: string | null;
  created_at: string;
}

export interface Flight {
  id: string;
  flight_number: string;
  origin_code: string;
  origin_city: string;
  destination_code: string;
  destination_city: string;
  departure_time: string;
  arrival_time: string;
  aircraft: string;
  gate: string;
  terminal: string;
  economy_price_robux: number;
  business_price_robux: number;
  first_price_robux: number;
  economy_miles_price: number;
  business_miles_price: number;
  first_miles_price: number;
  miles_earned_economy: number;
  miles_earned_business: number;
  miles_earned_first: number;
  business_gamepass_id: number | null;
  first_gamepass_id: number | null;
  business_devproduct_id: number | null;
  first_devproduct_id: number | null;
  status: FlightStatus;
  total_seats: number;
  created_at: string;
}

export interface Ticket {
  id: string;
  booking_ref: string;
  flight_id: string;
  roblox_user_id: number;
  roblox_username: string;
  cabin_class: CabinClass;
  seat_number: string;
  status: TicketStatus;
  robux_paid: number;
  miles_used: number;
  miles_awarded: number;
  payment_method: PaymentMethod;
  payment_reference: string | null;
  checked_in: boolean;
  passport_verified: boolean;
  checked_in_at: string | null;
  created_at: string;
}

export interface TicketWithFlight extends Ticket {
  flight: Flight;
}

export interface CheckInLog {
  id: string;
  ticket_id: string | null;
  booking_ref: string | null;
  roblox_user_id: number;
  roblox_username: string | null;
  agent_name: string;
  result: CheckInResult;
  notes: string | null;
  created_at: string;
}

export interface LinkedSession {
  robloxUserId: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  verified: boolean;
}
