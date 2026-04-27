export interface BracketOption {
  id: string;
  name: string;
  seed: number;
}

export interface Matchup {
  id: string;
  round: number;
  position: number;
  region: string; // "EAST", "WEST", "SOUTH", "MIDWEST", "FINAL_FOUR", "CHAMPIONSHIP"
  option1: BracketOption | null;
  option2: BracketOption | null;
  votes1: string[]; // voter names
  votes2: string[]; // voter names
  winner: BracketOption | null;
}

export interface Tournament {
  id: string;
  name: string;
  creator: string;
  options: BracketOption[];
  matchups: Matchup[];
  requiredVoters: number;
  currentRound: number;
  totalRounds: number;
  champion: BracketOption | null;
  regions: string[];
}

const REGION_NAMES = ["EAST", "WEST", "SOUTH", "MIDWEST"];

export const REGION_DISPLAY_NAMES: Record<string, string> = {
  EAST: "Pasadena",
  WEST: "Santa Monica",
  SOUTH: "Long Beach",
  MIDWEST: "The Valley",
};

function nextPow2(n: number): number {
  let s = 1;
  while (s < n) s *= 2;
  return s;
}

// Standard NCAA 1v16, 8v9, 5v12, 4v13, 6v11, 3v14, 7v10, 2v15 seeding order
function ncaaSeeding(seeds: BracketOption[]): [BracketOption, BracketOption][] {
  const size = seeds.length;
  if (size < 2) return [];
  
  // Generate matchup order for standard bracket seeding (1vN, 2v(N-1), etc.)
  const pairs: [BracketOption, BracketOption][] = [];
  for (let i = 0; i < size / 2; i++) {
    pairs.push([seeds[i], seeds[size - 1 - i]]);
  }
  return pairs;
}

export function createTournament(
  name: string,
  optionNames: string[],
  requiredVoters: number,
  creator: string
): Tournament {
  // We need at least 4 options for a 4-region bracket
  // Pad total to be divisible by 4, and each region to power of 2
  const regionCount = 4;
  const perRegionMin = Math.ceil(optionNames.length / regionCount);
  const perRegionSize = nextPow2(Math.max(perRegionMin, 1));
  const totalSize = perRegionSize * regionCount;

  const options: BracketOption[] = optionNames.map((n, i) => ({
    id: `opt-${i}`,
    name: n,
    seed: i + 1,
  }));

  // Fill with byes
  while (options.length < totalSize) {
    options.push({ id: `bye-${options.length}`, name: "BYE", seed: options.length + 1 });
  }

  // Split into 4 regions via snake draft for fairness
  const regionOptions: BracketOption[][] = [[], [], [], []];
  options.forEach((opt, i) => {
    const row = Math.floor(i / regionCount);
    const col = row % 2 === 0 ? i % regionCount : regionCount - 1 - (i % regionCount);
    regionOptions[col].push(opt);
  });

  const regionRounds = Math.log2(perRegionSize);
  // Total rounds = region rounds + 1 (Final Four) + 1 (Championship) = regionRounds + 2
  // But if perRegionSize is 1 (only 1 per region), regionRounds = 0, total = 2
  const totalRounds = regionRounds + 2;

  const matchups: Matchup[] = [];

  // Create region brackets
  REGION_NAMES.forEach((region, ri) => {
    const regOpts = regionOptions[ri];
    // Re-seed within region
    regOpts.forEach((o, i) => (o.seed = i + 1));

    const pairs = ncaaSeeding(regOpts);

    // Round 1
    pairs.forEach((pair, pi) => {
      matchups.push({
        id: `${region}-r1-m${pi}`,
        round: 1,
        position: pi,
        region,
        option1: pair[0],
        option2: pair[1],
        votes1: [],
        votes2: [],
        winner: null,
      });
    });

    // Subsequent region rounds
    for (let round = 2; round <= regionRounds; round++) {
      const count = perRegionSize / Math.pow(2, round);
      for (let i = 0; i < count; i++) {
        matchups.push({
          id: `${region}-r${round}-m${i}`,
          round,
          position: i,
          region,
          option1: null,
          option2: null,
          votes1: [],
          votes2: [],
          winner: null,
        });
      }
    }
  });

  // Final Four (2 matchups): EAST winner vs WEST winner, SOUTH winner vs MIDWEST winner
  const ffRound = regionRounds + 1;
  matchups.push({
    id: `FF-m0`,
    round: ffRound,
    position: 0,
    region: "FINAL_FOUR",
    option1: null,
    option2: null,
    votes1: [],
    votes2: [],
    winner: null,
  });
  matchups.push({
    id: `FF-m1`,
    round: ffRound,
    position: 1,
    region: "FINAL_FOUR",
    option1: null,
    option2: null,
    votes1: [],
    votes2: [],
    winner: null,
  });

  // Championship
  matchups.push({
    id: `CHAMP-m0`,
    round: ffRound + 1,
    position: 0,
    region: "CHAMPIONSHIP",
    option1: null,
    option2: null,
    votes1: [],
    votes2: [],
    winner: null,
  });

  const tournament: Tournament = {
    id: `tourney-${Date.now()}`,
    name,
    creator,
    options,
    matchups,
    requiredVoters,
    currentRound: 1,
    totalRounds,
    champion: null,
    regions: [...REGION_NAMES],
  };

  return autoAdvanceByes(tournament);
}

function autoAdvanceByes(tournament: Tournament): Tournament {
  const updated = { ...tournament, matchups: [...tournament.matchups] };

  updated.matchups = updated.matchups.map((m) => {
    if (m.round === 1 && !m.winner) {
      if (m.option1?.name === "BYE" && m.option2?.name !== "BYE") {
        return { ...m, winner: m.option2 };
      }
      if (m.option2?.name === "BYE" && m.option1?.name !== "BYE") {
        return { ...m, winner: m.option1 };
      }
      if (m.option1?.name === "BYE" && m.option2?.name === "BYE") {
        return { ...m, winner: m.option1 };
      }
    }
    return m;
  });

  return propagateWinners(updated);
}

export function castVote(
  tournament: Tournament,
  matchupId: string,
  optionNum: 1 | 2,
  voterName: string
): Tournament {
  const updated = { ...tournament, matchups: tournament.matchups.map((m) => {
    if (m.id !== matchupId) return m;
    if (m.votes1.includes(voterName) || m.votes2.includes(voterName)) return m;

    const newM = { ...m };
    if (optionNum === 1) {
      newM.votes1 = [...m.votes1, voterName];
    } else {
      newM.votes2 = [...m.votes2, voterName];
    }

    const totalVotes = newM.votes1.length + newM.votes2.length;
    if (totalVotes >= tournament.requiredVoters) {
      if (newM.votes1.length > newM.votes2.length) {
        newM.winner = newM.option1;
      } else if (newM.votes2.length > newM.votes1.length) {
        newM.winner = newM.option2;
      } else {
        newM.winner = Math.random() > 0.5 ? newM.option1 : newM.option2;
      }
    }

    return newM;
  })};

  return propagateWinners(updated);
}

function propagateWinners(tournament: Tournament): Tournament {
  const updated = { ...tournament, matchups: [...tournament.matchups] };
  const regionRounds = tournament.totalRounds - 2;

  // Propagate within each region
  for (const region of REGION_NAMES) {
    const regionMatchups = updated.matchups.filter((m) => m.region === region);

    for (let round = 2; round <= regionRounds; round++) {
      const prevRound = regionMatchups
        .filter((m) => m.round === round - 1)
        .sort((a, b) => a.position - b.position);
      const currRound = regionMatchups
        .filter((m) => m.round === round)
        .sort((a, b) => a.position - b.position);

      currRound.forEach((m, i) => {
        const feeder1 = prevRound[i * 2];
        const feeder2 = prevRound[i * 2 + 1];
        const idx = updated.matchups.findIndex((x) => x.id === m.id);
        updated.matchups[idx] = {
          ...m,
          option1: feeder1?.winner || null,
          option2: feeder2?.winner || null,
        };
      });
    }
  }

  // Propagate to Final Four
  const ffRound = regionRounds + 1;
  const ffMatchups = updated.matchups.filter((m) => m.region === "FINAL_FOUR").sort((a, b) => a.position - b.position);

  // FF match 0: EAST winner vs WEST winner
  const eastWinner = getRegionWinner(updated.matchups, "EAST", regionRounds);
  const westWinner = getRegionWinner(updated.matchups, "WEST", regionRounds);
  const southWinner = getRegionWinner(updated.matchups, "SOUTH", regionRounds);
  const midwestWinner = getRegionWinner(updated.matchups, "MIDWEST", regionRounds);

  if (ffMatchups[0]) {
    const idx = updated.matchups.findIndex((x) => x.id === ffMatchups[0].id);
    updated.matchups[idx] = { ...ffMatchups[0], option1: eastWinner, option2: westWinner };
  }
  if (ffMatchups[1]) {
    const idx = updated.matchups.findIndex((x) => x.id === ffMatchups[1].id);
    updated.matchups[idx] = { ...ffMatchups[1], option1: southWinner, option2: midwestWinner };
  }

  // Propagate to Championship
  const champMatchup = updated.matchups.find((m) => m.region === "CHAMPIONSHIP");
  if (champMatchup) {
    const ff0 = updated.matchups.find((m) => m.id === "FF-m0");
    const ff1 = updated.matchups.find((m) => m.id === "FF-m1");
    const idx = updated.matchups.findIndex((x) => x.id === champMatchup.id);
    updated.matchups[idx] = {
      ...champMatchup,
      option1: ff0?.winner || null,
      option2: ff1?.winner || null,
    };
  }

  // Check for champion
  const finalMatch = updated.matchups.find((m) => m.region === "CHAMPIONSHIP");
  if (finalMatch?.winner) {
    updated.champion = finalMatch.winner;
  }

  // Update current round
  let currentRound = 1;
  for (let r = 1; r <= tournament.totalRounds; r++) {
    const matches = updated.matchups.filter((m) => m.round === r);
    if (matches.some((m) => !m.winner && m.option1 && m.option2 && m.option1.name !== "BYE" && m.option2.name !== "BYE")) {
      currentRound = r;
      break;
    }
    currentRound = r + 1;
  }
  updated.currentRound = Math.min(currentRound, tournament.totalRounds);

  return updated;
}

function getRegionWinner(matchups: Matchup[], region: string, regionRounds: number): BracketOption | null {
  if (regionRounds === 0) {
    // Only 1 option per region, it's in round 1
    const m = matchups.find((x) => x.region === region && x.round === 1);
    return m?.winner || m?.option1 || null;
  }
  const finalRegionMatch = matchups
    .filter((m) => m.region === region && m.round === regionRounds)
    .sort((a, b) => a.position - b.position)[0];
  return finalRegionMatch?.winner || null;
}

export function getRoundName(round: number, totalRounds: number): string {
  if (round === totalRounds) return "🏆 Championship";
  if (round === totalRounds - 1) return "Final Four";
  const regionRound = round;
  const regionTotalRounds = totalRounds - 2;
  const remaining = regionTotalRounds - regionRound;
  if (remaining === 0) return "Elite Eight";
  if (remaining === 1) return "Sweet Sixteen";
  return `Round ${regionRound}`;
}

export function getRegionRoundName(round: number, regionTotalRounds: number): string {
  const remaining = regionTotalRounds - round;
  if (remaining === 0) return "Region Final";
  if (remaining === 1) return "Region Semi";
  return `Round ${round}`;
}
