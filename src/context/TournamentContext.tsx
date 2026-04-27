import { createContext, useContext, useState, useCallback, ReactNode, useEffect, useRef } from "react";
import { Tournament, createTournament, castVote } from "@/lib/tournament";
import { supabase } from "@/integrations/supabase/client";

interface TournamentContextType {
  tournament: Tournament | null;
  voterName: string;
  setVoterName: (name: string) => void;
  startTournament: (name: string, options: string[], requiredVoters: number) => void;
  vote: (matchupId: string, optionNum: 1 | 2) => void;
  resetTournament: () => void;
  loading: boolean;
}

const TournamentContext = createContext<TournamentContextType | null>(null);

const VOTER_KEY = "bracket-madness-voter";
const TOURNAMENT_ID = "active-tournament";

export function TournamentProvider({ children }: { children: ReactNode }) {
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const skipNextSync = useRef(false);

  const [voterName, setVoterName] = useState(() => {
    return localStorage.getItem(VOTER_KEY) || "";
  });

  // Load tournament from Supabase on mount
  useEffect(() => {
    const loadTournament = async () => {
      const { data, error } = await supabase
        .from("tournaments")
        .select("data")
        .eq("id", TOURNAMENT_ID)
        .maybeSingle();

      if (data?.data && !error) {
        setTournament(data.data as unknown as Tournament);
      }
      setLoading(false);
    };

    loadTournament();
  }, []);

  // Subscribe to realtime changes
  useEffect(() => {
    const channel = supabase
      .channel("tournament-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tournaments", filter: `id=eq.${TOURNAMENT_ID}` },
        (payload) => {
          if (skipNextSync.current) {
            skipNextSync.current = false;
            return;
          }
          if (payload.eventType === "DELETE") {
            setTournament(null);
          } else {
            const newData = (payload.new as any)?.data;
            if (newData) {
              setTournament(newData as Tournament);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (voterName) localStorage.setItem(VOTER_KEY, voterName);
  }, [voterName]);

  // Save tournament to Supabase
  const saveTournament = useCallback(async (t: Tournament) => {
    skipNextSync.current = true;
    await supabase
      .from("tournaments")
      .upsert({ id: TOURNAMENT_ID, data: t as any, updated_at: new Date().toISOString() });
  }, []);

  const startTournament = useCallback((name: string, options: string[], requiredVoters: number) => {
    const t = createTournament(name, options, requiredVoters, voterName);
    setTournament(t);
    saveTournament(t);
  }, [voterName, saveTournament]);

  const vote = useCallback(async (matchupId: string, optionNum: 1 | 2) => {
    if (!tournament || !voterName) return;

    // Re-fetch latest state to avoid conflicts
    const { data } = await supabase
      .from("tournaments")
      .select("data")
      .eq("id", TOURNAMENT_ID)
      .maybeSingle();

    const latestTournament = (data?.data as unknown as Tournament) || tournament;
    const updated = castVote(latestTournament, matchupId, optionNum, voterName);
    setTournament(updated);
    saveTournament(updated);
  }, [tournament, voterName, saveTournament]);

  const resetTournament = useCallback(async () => {
    setTournament(null);
    await supabase.from("tournaments").delete().eq("id", TOURNAMENT_ID);
  }, []);

  return (
    <TournamentContext.Provider value={{ tournament, voterName, setVoterName, startTournament, vote, resetTournament, loading }}>
      {children}
    </TournamentContext.Provider>
  );
}

export function useTournament() {
  const ctx = useContext(TournamentContext);
  if (!ctx) throw new Error("useTournament must be within TournamentProvider");
  return ctx;
}
