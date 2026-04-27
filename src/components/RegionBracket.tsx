import { Matchup, REGION_DISPLAY_NAMES } from "@/lib/tournament";
import MatchupCard from "./MatchupCard";

interface RegionBracketProps {
  regionName: string;
  matchups: Matchup[];
  regionRounds: number;
  currentRound: number;
  direction: "ltr" | "rtl";
}

export default function RegionBracket({
  regionName,
  matchups,
  regionRounds,
  currentRound,
  direction,
}: RegionBracketProps) {
  const rounds: number[] = [];
  for (let i = 1; i <= regionRounds; i++) rounds.push(i);

  const displayName = REGION_DISPLAY_NAMES[regionName] || regionName;

  return (
    <div className="flex flex-col">
      <h3 className="font-display text-lg uppercase tracking-widest text-accent text-center mb-4">
        ☘️ {displayName}
      </h3>
      <div className={`flex gap-4 items-center ${direction === "rtl" ? "flex-row-reverse" : "flex-row"}`}>
        {rounds.map((round) => {
          const roundMatchups = matchups
            .filter((m) => m.round === round)
            .sort((a, b) => a.position - b.position)
            .filter((m) => !(m.option1?.name === "BYE" && m.option2?.name === "BYE"));

          const isActiveRound = round === currentRound;
          const spacingRound = round;

          return (
            <div key={round} className="flex flex-col gap-2">
              <div
                className="flex flex-col justify-around flex-1"
                style={{ gap: `${Math.pow(2, spacingRound - 1) * 12}px` }}
              >
                {roundMatchups.map((matchup) => (
                  <MatchupCard
                    key={matchup.id}
                    matchup={matchup}
                    isActive={isActiveRound}
                    compact
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
