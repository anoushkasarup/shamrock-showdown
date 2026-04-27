import { useTournament } from "@/context/TournamentContext";
import { getRegionRoundName } from "@/lib/tournament";
import MatchupCard from "./MatchupCard";
import ChampionBanner from "./ChampionBanner";
import RegionBracket from "./RegionBracket";

export default function BracketView() {
  const { tournament } = useTournament();

  if (!tournament) return null;

  const regionRounds = tournament.totalRounds - 2;
  const ffRound = regionRounds + 1;
  const champRound = regionRounds + 2;

  const ffMatchups = tournament.matchups
    .filter((m) => m.region === "FINAL_FOUR")
    .sort((a, b) => a.position - b.position);

  const champMatchup = tournament.matchups.find((m) => m.region === "CHAMPIONSHIP");

  const isFFActive = tournament.currentRound === ffRound;
  const isChampActive = tournament.currentRound === champRound;

  return (
    <div className="w-full overflow-x-auto pb-8">
      {tournament.champion && <ChampionBanner champion={tournament.champion} />}

      <div className="flex flex-col gap-8 min-w-max">
        {/* Main bracket layout: 2 left regions | Final Four + Champ | 2 right regions */}
        <div className="flex items-stretch gap-0">
          {/* LEFT SIDE: East (top) + South (bottom) - flows left to right */}
          <div className="flex flex-col gap-12 flex-1">
            <RegionBracket
              regionName="EAST"
              matchups={tournament.matchups.filter((m) => m.region === "EAST")}
              regionRounds={regionRounds}
              currentRound={tournament.currentRound}
              direction="ltr"
            />
            <RegionBracket
              regionName="SOUTH"
              matchups={tournament.matchups.filter((m) => m.region === "SOUTH")}
              regionRounds={regionRounds}
              currentRound={tournament.currentRound}
              direction="ltr"
            />
          </div>

          {/* CENTER: Final Four + Championship */}
          <div className="flex flex-col items-center justify-center px-6 gap-6 min-w-[240px]">
            <h3 className="font-display text-sm uppercase tracking-widest text-primary mb-2">
              Final Four
            </h3>
            <div className="flex flex-col gap-8">
              {ffMatchups.map((m) => (
                <MatchupCard key={m.id} matchup={m} isActive={isFFActive} />
              ))}
            </div>

            <h3 className="font-display text-sm uppercase tracking-widest text-primary mt-4 mb-2">
              🏆 Championship
            </h3>
            {champMatchup && (
              <MatchupCard matchup={champMatchup} isActive={isChampActive} />
            )}
          </div>

          {/* RIGHT SIDE: West (top) + Midwest (bottom) - flows right to left */}
          <div className="flex flex-col gap-12 flex-1">
            <RegionBracket
              regionName="WEST"
              matchups={tournament.matchups.filter((m) => m.region === "WEST")}
              regionRounds={regionRounds}
              currentRound={tournament.currentRound}
              direction="rtl"
            />
            <RegionBracket
              regionName="MIDWEST"
              matchups={tournament.matchups.filter((m) => m.region === "MIDWEST")}
              regionRounds={regionRounds}
              currentRound={tournament.currentRound}
              direction="rtl"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
