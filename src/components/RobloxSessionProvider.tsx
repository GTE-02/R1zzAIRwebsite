"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { LinkedSession, MilesAccount } from "@/lib/types";

interface HealthInfo {
  storageMode: "supabase" | "local_preview";
  allowQuickLink: boolean;
  allowSandboxPayment: boolean;
}

interface RobloxSessionContextValue {
  session: LinkedSession | null;
  milesAccount: MilesAccount | null;
  loading: boolean;
  health: HealthInfo;
  linkModalOpen: boolean;
  openLinkModal: () => void;
  closeLinkModal: () => void;
  refreshSession: () => Promise<void>;
  setSessionDirect: (session: LinkedSession | null) => void;
  unlinkAccount: () => Promise<void>;
}

const RobloxSessionContext = createContext<RobloxSessionContextValue | null>(
  null
);

export function RobloxSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, setSession] = useState<LinkedSession | null>(null);
  const [milesAccount, setMilesAccount] = useState<MilesAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [health, setHealth] = useState<HealthInfo>({
    storageMode: "local_preview",
    allowQuickLink: true,
    allowSandboxPayment: true,
  });

  const refreshSession = useCallback(async () => {
    try {
      const [sessionRes, healthRes, milesRes] = await Promise.all([
        fetch("/api/roblox/session", { cache: "no-store" }),
        fetch("/api/health", { cache: "no-store" }),
        fetch("/api/miles", { cache: "no-store" }),
      ]);
      if (sessionRes.ok) {
        const data = (await sessionRes.json()) as {
          session: LinkedSession | null;
        };
        setSession(data.session ?? null);
      }
      if (healthRes.ok) {
        const h = (await healthRes.json()) as HealthInfo;
        setHealth(h);
      }
      if (milesRes.ok) {
        const m = (await milesRes.json()) as { account: MilesAccount | null };
        setMilesAccount(m.account ?? null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const setSessionDirect = useCallback(
    (next: LinkedSession | null) => {
      setSession(next);
      if (next) {
        void fetch("/api/miles", { cache: "no-store" })
          .then((r) => r.json())
          .then((m: { account?: MilesAccount | null }) => {
            setMilesAccount(m.account ?? null);
          });
      } else {
        setMilesAccount(null);
      }
    },
    []
  );

  const unlinkAccount = useCallback(async () => {
    await fetch("/api/roblox/session", { method: "DELETE" });
    setSession(null);
    setMilesAccount(null);
  }, []);

  return (
    <RobloxSessionContext.Provider
      value={{
        session,
        milesAccount,
        loading,
        health,
        linkModalOpen,
        openLinkModal: () => setLinkModalOpen(true),
        closeLinkModal: () => setLinkModalOpen(false),
        refreshSession,
        setSessionDirect,
        unlinkAccount,
      }}
    >
      {children}
    </RobloxSessionContext.Provider>
  );
}

export function useRobloxSession() {
  const ctx = useContext(RobloxSessionContext);
  if (!ctx) {
    throw new Error(
      "useRobloxSession must be used inside RobloxSessionProvider"
    );
  }
  return ctx;
}
