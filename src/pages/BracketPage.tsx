import { useState } from "react";
import { useTournament } from "@/context/TournamentContext";
import { getRoundName } from "@/lib/tournament";
import BracketView from "@/components/BracketView";
import ShamrockBg from "@/components/ShamrockBg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RotateCcw, User } from "lucide-react";
import { motion } from "framer-motion";

export default function BracketPage() {
  const { tournament, voterName, setVoterName, resetTournament, loading } = useTournament();
  
  const [nameInput, setNameInput] = useState("");
  const [showNamePrompt, setShowNamePrompt] = useState(true);

  if (loading) {
    return (
      <div className="min-h-screen relative flex items-center justify-center">
        <ShamrockBg />
        <div className="relative z-10 text-center">
          <h2 className="font-display text-2xl text-primary mb-2">Loading...</h2>
        </div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-screen relative flex items-center justify-center">
        <ShamrockBg />
        <div className="relative z-10 text-center">
          <h2 className="font-display text-2xl text-primary mb-2">No Tournament Yet</h2>
          <p className="text-muted-foreground text-sm">Waiting for the tournament to be created...</p>
        </div>
      </div>
    );
  }

  if (showNamePrompt) {
    return (
      <div className="min-h-screen relative flex items-center justify-center">
        <ShamrockBg />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 bg-card border border-border rounded-xl p-8 max-w-sm w-full mx-4 shadow-[var(--shadow-card)]"
        >
          <h2 className="font-display text-2xl text-primary text-center mb-4">WHO ARE YOU?</h2>
          <p className="text-muted-foreground text-sm text-center mb-6">
            Enter your name to vote in the bracket
          </p>
          <Input
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Your name"
            className="bg-muted border-border mb-4"
            onKeyDown={(e) => {
              if (e.key === "Enter" && nameInput.trim()) {
                setVoterName(nameInput.trim());
                setShowNamePrompt(false);
              }
            }}
          />
          <Button
            onClick={() => {
              if (nameInput.trim()) {
                setVoterName(nameInput.trim());
                setShowNamePrompt(false);
              }
            }}
            disabled={!nameInput.trim()}
            className="w-full bg-primary text-primary-foreground font-display uppercase"
          >
            Enter Bracket
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <ShamrockBg />
      <div className="relative z-10">
        {/* Header */}
        <div className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <div>
              <h1 className="font-display text-xl md:text-2xl text-primary">
                {tournament.name}
              </h1>
              <p className="text-xs text-muted-foreground">
                {getRoundName(tournament.currentRound, tournament.totalRounds)}
                {" · "}{tournament.requiredVoters} voters per matchup
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="w-4 h-4" />
                <span>{voterName}</span>
              </div>
              {tournament.creator === voterName && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    if (confirm("Reset the entire tournament?")) resetTournament();
                  }}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Bracket */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          <BracketView />
        </div>
      </div>
    </div>
  );
}
