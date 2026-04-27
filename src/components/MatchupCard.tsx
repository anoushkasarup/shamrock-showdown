import { Matchup } from "@/lib/tournament";
import { useTournament } from "@/context/TournamentContext";
import { motion } from "framer-motion";

interface MatchupCardProps {
  matchup: Matchup;
  isActive: boolean;
  compact?: boolean;
}

export default function MatchupCard({ matchup, isActive, compact }: MatchupCardProps) {
  const { vote, voterName, tournament } = useTournament();

  if (!tournament) return null;

  const isCreator = tournament.creator === voterName;
  const hasVoted = matchup.votes1.includes(voterName) || matchup.votes2.includes(voterName);
  const totalVotes = matchup.votes1.length + matchup.votes2.length;
  const canVote = isActive && !hasVoted && !matchup.winner && !!voterName && matchup.option1 && matchup.option2;

  const Option = ({ option, votes, optionNum, isWinner }: {
    option: typeof matchup.option1;
    votes: string[];
    optionNum: 1 | 2;
    isWinner: boolean;
  }) => {
    if (!option) return (
      <div className="px-4 py-3 text-muted-foreground italic text-sm">TBD</div>
    );

    const isBye = option.name === "BYE";
    if (isBye) return null;

    return (
      <motion.button
        whileHover={canVote ? { scale: 1.02 } : {}}
        whileTap={canVote ? { scale: 0.98 } : {}}
        onClick={() => canVote && vote(matchup.id, optionNum)}
        disabled={!canVote}
        className={`
          w-full flex items-center justify-between px-4 py-3 text-left transition-all
          ${isWinner ? "bg-accent/20 border-l-4 border-l-primary" : ""}
          ${canVote ? "hover:bg-muted cursor-pointer" : "cursor-default"}
          ${!isWinner && matchup.winner ? "opacity-40" : ""}
        `}
      >
        <div className="flex items-center gap-3">
          <span className="text-xs font-display text-muted-foreground w-5">
            {option.seed}
          </span>
          <span className={`font-semibold text-sm ${isWinner ? "text-primary" : "text-foreground"}`}>
            {option.name}
          </span>
        </div>
      </motion.button>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        rounded-lg overflow-hidden border bg-card
        ${isActive && !matchup.winner ? "border-primary/50 shadow-[var(--shadow-gold)]" : "border-border"}
        ${matchup.winner ? "border-accent/30" : ""}
      `}
      style={{ minWidth: compact ? 160 : 200 }}
    >
      <Option option={matchup.option1} votes={matchup.votes1} optionNum={1} isWinner={matchup.winner?.id === matchup.option1?.id} />
      <div className="h-px bg-border" />
      <Option option={matchup.option2} votes={matchup.votes2} optionNum={2} isWinner={matchup.winner?.id === matchup.option2?.id} />

      {matchup.winner && matchup.option1 && matchup.option2 && (
        <div className="px-4 py-1.5 bg-muted/50 text-center">
          <span className="text-xs text-muted-foreground font-body">
            {matchup.votes1.length}–{matchup.votes2.length}
          </span>
        </div>
      )}
      {hasVoted && !matchup.winner && (
        <div className="px-4 py-1 bg-accent/10 text-center">
          <span className="text-xs text-accent">✓ Voted</span>
        </div>
      )}
    </motion.div>
  );
}
