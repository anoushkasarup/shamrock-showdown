import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTournament } from "@/context/TournamentContext";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Trophy } from "lucide-react";
import ShamrockBg from "@/components/ShamrockBg";

export default function SetupPage() {
  const { startTournament, setVoterName, voterName } = useTournament();
  const navigate = useNavigate();

  const [tournamentName, setTournamentName] = useState("");
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [requiredVoters, setRequiredVoters] = useState(3);
  const [name, setName] = useState(voterName);

  const addOption = () => setOptions([...options, ""]);
  const removeOption = (i: number) => setOptions(options.filter((_, idx) => idx !== i));
  const updateOption = (i: number, val: string) => {
    const updated = [...options];
    updated[i] = val;
    setOptions(updated);
  };

  const validOptions = options.filter((o) => o.trim());
  const canStart = tournamentName.trim() && validOptions.length >= 2 && name.trim() && requiredVoters >= 1;

  const handleStart = () => {
    if (!canStart) return;
    setVoterName(name.trim());
    startTournament(tournamentName.trim(), validOptions, requiredVoters);
    navigate("/");
  };

  return (
    <div className="min-h-screen relative">
      <ShamrockBg />
      <div className="relative z-10 max-w-lg mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <p className="text-shamrock text-lg mb-2">☘️ ☘️ ☘️</p>
          <h1 className="font-display text-5xl md:text-6xl text-primary leading-tight">
            BRACKET
            <br />
            <span className="text-foreground">MADNESS</span>
          </h1>
          <p className="text-muted-foreground mt-3 font-body">
            St. Patrick's Day Tournament Voting
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6 bg-card border border-border rounded-xl p-6 shadow-[var(--shadow-card)]"
        >
          {/* Your name */}
          <div>
            <label className="text-sm font-display uppercase tracking-wider text-muted-foreground mb-2 block">
              Your Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name to vote"
              className="bg-muted border-border"
            />
          </div>

          {/* Tournament name */}
          <div>
            <label className="text-sm font-display uppercase tracking-wider text-muted-foreground mb-2 block">
              Tournament Name
            </label>
            <Input
              value={tournamentName}
              onChange={(e) => setTournamentName(e.target.value)}
              placeholder="e.g. Best Irish Pub, Best Beer..."
              className="bg-muted border-border"
            />
          </div>

          {/* Required voters */}
          <div>
            <label className="text-sm font-display uppercase tracking-wider text-muted-foreground mb-2 block">
              Required Voters
            </label>
            <Input
              type="number"
              min={1}
              value={requiredVoters}
              onChange={(e) => setRequiredVoters(parseInt(e.target.value) || 1)}
              className="bg-muted border-border w-24"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Matchup advances after this many people vote
            </p>
          </div>

          {/* Options */}
          <div>
            <label className="text-sm font-display uppercase tracking-wider text-muted-foreground mb-2 block">
              Bracket Options ({validOptions.length})
            </label>
            <div className="space-y-2">
              {options.map((opt, i) => (
                <div key={i} className="flex gap-2">
                  <span className="flex items-center justify-center w-8 text-xs font-display text-muted-foreground">
                    {i + 1}
                  </span>
                  <Input
                    value={opt}
                    onChange={(e) => updateOption(i, e.target.value)}
                    placeholder={`Option ${i + 1}`}
                    className="bg-muted border-border flex-1"
                  />
                  {options.length > 2 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeOption(i)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={addOption}
              className="mt-2 text-accent"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Option
            </Button>
          </div>

          <Button
            onClick={handleStart}
            disabled={!canStart}
            className="w-full font-display text-lg uppercase tracking-wider bg-primary text-primary-foreground hover:bg-primary/90 h-12"
          >
            <Trophy className="w-5 h-5 mr-2" />
            Start Tournament
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
