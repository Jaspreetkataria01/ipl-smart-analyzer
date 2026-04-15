const TEAM_ALIASES = {
  "Royal Challengers Bengaluru": "Royal Challengers Bengaluru",
  "Royal Challengers Bangalore": "Royal Challengers Bengaluru",
  "RCB": "Royal Challengers Bengaluru",

  "Mumbai Indians": "Mumbai Indians",
  "MI": "Mumbai Indians",

  "Chennai Super Kings": "Chennai Super Kings",
  "CSK": "Chennai Super Kings",

  "Kolkata Knight Riders": "Kolkata Knight Riders",
  "KKR": "Kolkata Knight Riders",

  "Sunrisers Hyderabad": "Sunrisers Hyderabad",
  "SRH": "Sunrisers Hyderabad",

  "Rajasthan Royals": "Rajasthan Royals",
  "RR": "Rajasthan Royals",

  "Delhi Capitals": "Delhi Capitals",
  "Delhi Daredevils": "Delhi Capitals",
  "DC": "Delhi Capitals",

  "Punjab Kings": "Punjab Kings",
  "Kings XI Punjab": "Punjab Kings",
  "PBKS": "Punjab Kings",

  "Gujarat Titans": "Gujarat Titans",
  "GT": "Gujarat Titans",

  "Lucknow Super Giants": "Lucknow Super Giants",
  "LSG": "Lucknow Super Giants"
};

export const normalizeTeamName = (name = "") => {
  return TEAM_ALIASES[String(name).trim()] || String(name).trim();
};

const num = (value) => {
  const n = Number(value);
  return Number.isNaN(n) ? 0 : n;
};

const firstExisting = (obj, keys) => {
  for (const key of keys) {
    if (obj?.[key] !== undefined && obj?.[key] !== null && obj?.[key] !== "") {
      return obj[key];
    }
  }
  return 0;
};

/* -------------------- BATTER HELPERS -------------------- */

const getBatterName = (player) =>
  player?.batter ||
  player?.name ||
  player?.player_name ||
  player?.player ||
  "Unknown Batter";

const getBatterTeam = (player) =>
  player?.team ||
  player?.Team ||
  player?.team_name ||
  "";

const getBatterRuns = (player) =>
  num(firstExisting(player, ["total_runs", "runs"]));

const getBatterAverage = (player) =>
  num(firstExisting(player, ["average", "avg"]));

const getBatterStrikeRate = (player) =>
  num(firstExisting(player, ["strike_rate", "sr"]));

const getBatterFifties = (player) =>
  num(firstExisting(player, ["fifties", "fifty", "half_centuries"]));

const getBatterHundreds = (player) =>
  num(firstExisting(player, ["hundreds", "centuries"]));

const getBatterMatches = (player) =>
  num(firstExisting(player, ["matches", "match_played", "played"]));

const getBatterSixes = (player) =>
  num(firstExisting(player, ["sixes", "six"]));

const getBatterFours = (player) =>
  num(firstExisting(player, ["fours", "four"]));

const getBatterScore = (player) => {
  const runs = getBatterRuns(player);
  const avg = getBatterAverage(player);
  const sr = getBatterStrikeRate(player);
  const fifties = getBatterFifties(player);
  const hundreds = getBatterHundreds(player);
  const matches = getBatterMatches(player);
  const sixes = getBatterSixes(player);
  const fours = getBatterFours(player);

  return (
    runs * 0.42 +
    avg * 8 +
    sr * 3 +
    fifties * 18 +
    hundreds * 36 +
    matches * 1.5 +
    sixes * 2 +
    fours * 1
  );
};

/* -------------------- BOWLER HELPERS -------------------- */

const getBowlerName = (player) =>
  player?.PLAYER ||
  player?.bowler ||
  player?.player_name ||
  player?.name ||
  player?.player ||
  "Unknown Bowler";

const getBowlerTeam = (player) =>
  player?.Team ||
  player?.team ||
  player?.team_name ||
  "";

const getBowlerWickets = (player) =>
  num(firstExisting(player, ["WKTS", "wickets", "total_wickets", "wkts"]));

const getBowlerEconomy = (player) =>
  num(firstExisting(player, ["ECON", "economy", "econ", "economy_rate"]));

const getBowlerAverage = (player) =>
  num(firstExisting(player, ["AVG", "average", "bowling_average", "avg"]));

const getBowlerStrikeRate = (player) =>
  num(firstExisting(player, ["SR", "strike_rate", "bowling_strike_rate", "sr"]));

const getBowlerMatches = (player) =>
  num(firstExisting(player, ["MAT", "matches", "match_played", "played"]));

const getBowlerScore = (player) => {
  const wickets = getBowlerWickets(player);
  const economy = getBowlerEconomy(player);
  const average = getBowlerAverage(player);
  const strikeRate = getBowlerStrikeRate(player);
  const matches = getBowlerMatches(player);

  const economyBonus = economy > 0 ? Math.max(0, 12 - economy) * 20 : 0;
  const avgBonus = average > 0 ? Math.max(0, 35 - average) * 8 : 0;
  const srBonus = strikeRate > 0 ? Math.max(0, 30 - strikeRate) * 6 : 0;

  return (
    wickets * 28 +
    matches * 2 +
    economyBonus +
    avgBonus +
    srBonus
  );
};

/* -------------------- VENUE BONUS -------------------- */

const getVenueBonus = (teamName, venue = "") => {
  const v = String(venue).toLowerCase();
  const team = normalizeTeamName(teamName);

  if (v.includes("bengaluru") && team === "Royal Challengers Bengaluru") return 120;
  if (v.includes("mumbai") && team === "Mumbai Indians") return 120;
  if (v.includes("chennai") && team === "Chennai Super Kings") return 120;
  if (v.includes("kolkata") && team === "Kolkata Knight Riders") return 120;
  if (v.includes("hyderabad") && team === "Sunrisers Hyderabad") return 120;
  if (v.includes("jaipur") && team === "Rajasthan Royals") return 120;
  if (v.includes("delhi") && team === "Delhi Capitals") return 120;
  if (v.includes("mullanpur") && team === "Punjab Kings") return 120;
  if (v.includes("ahmedabad") && team === "Gujarat Titans") return 120;
  if (v.includes("lucknow") && team === "Lucknow Super Giants") return 120;

  return 0;
};

/* -------------------- TEAM PICKERS -------------------- */

const getTopBatters = (teamName, allBatters) => {
  return allBatters
    .filter((p) => normalizeTeamName(getBatterTeam(p)) === normalizeTeamName(teamName))
    .map((p) => ({
      ...p._doc,
      aiScore: getBatterScore(p)
    }))
    .sort((a, b) => b.aiScore - a.aiScore)
    .slice(0, 7);
};

const getTopBowlers = (teamName, allBowlers) => {
  return allBowlers
    .filter((p) => normalizeTeamName(getBowlerTeam(p)) === normalizeTeamName(teamName))
    .map((p) => ({
      ...p._doc,
      aiScore: getBowlerScore(p)
    }))
    .sort((a, b) => b.aiScore - a.aiScore)
    .slice(0, 5);
};

/* -------------------- MAIN PREDICTION -------------------- */

export const buildTeamPrediction = ({
  teamA,
  teamB,
  venue = "",
  batters = [],
  bowlers = []
}) => {
  const normalizedA = normalizeTeamName(teamA);
  const normalizedB = normalizeTeamName(teamB);

  const teamABatters = getTopBatters(normalizedA, batters);
  const teamBBatters = getTopBatters(normalizedB, batters);

  const teamABowlers = getTopBowlers(normalizedA, bowlers);
  const teamBBowlers = getTopBowlers(normalizedB, bowlers);

  const battingStrengthA = teamABatters.reduce((sum, p) => sum + p.aiScore, 0);
  const battingStrengthB = teamBBatters.reduce((sum, p) => sum + p.aiScore, 0);

  const bowlingStrengthA = teamABowlers.reduce((sum, p) => sum + p.aiScore, 0);
  const bowlingStrengthB = teamBBowlers.reduce((sum, p) => sum + p.aiScore, 0);

  const venueBonusA = getVenueBonus(normalizedA, venue);
  const venueBonusB = getVenueBonus(normalizedB, venue);

  const totalStrengthA =
    battingStrengthA * 0.62 +
    bowlingStrengthA * 0.30 +
    venueBonusA;

  const totalStrengthB =
    battingStrengthB * 0.62 +
    bowlingStrengthB * 0.30 +
    venueBonusB;

  const grandTotal = totalStrengthA + totalStrengthB || 1;

  let teamAWinPct = Math.round((totalStrengthA / grandTotal) * 100);
  let teamBWinPct = 100 - teamAWinPct;

  if (Math.abs(teamAWinPct - teamBWinPct) < 4) {
    if (totalStrengthA >= totalStrengthB) {
      teamAWinPct = 52;
      teamBWinPct = 48;
    } else {
      teamAWinPct = 48;
      teamBWinPct = 52;
    }
  }

  const winner = teamAWinPct >= teamBWinPct ? normalizedA : normalizedB;
  const confidence = Math.abs(teamAWinPct - teamBWinPct);

  const topBatterA = teamABatters[0] || null;
  const topBatterB = teamBBatters[0] || null;
  const topBowlerA = teamABowlers[0] || null;
  const topBowlerB = teamBBowlers[0] || null;

  const projectedTopScorer =
    !topBatterA ? topBatterB :
    !topBatterB ? topBatterA :
    topBatterA.aiScore >= topBatterB.aiScore ? topBatterA : topBatterB;

  const projectedTopWicketTaker =
    !topBowlerA ? topBowlerB :
    !topBowlerB ? topBowlerA :
    topBowlerA.aiScore >= topBowlerB.aiScore ? topBowlerA : topBowlerB;

  return {
    teamA: normalizedA,
    teamB: normalizedB,
    winner,
    confidence,
    teamAWinPct,
    teamBWinPct,
    battingStrengthA: Math.round(battingStrengthA),
    battingStrengthB: Math.round(battingStrengthB),
    bowlingStrengthA: Math.round(bowlingStrengthA),
    bowlingStrengthB: Math.round(bowlingStrengthB),
    totalStrengthA: Math.round(totalStrengthA),
    totalStrengthB: Math.round(totalStrengthB),
    topBatterA,
    topBatterB,
    topBowlerA,
    topBowlerB,
    projectedTopScorer,
    projectedTopWicketTaker,
    reason:
      `${normalizedA} batting ${Math.round(battingStrengthA)}, bowling ${Math.round(bowlingStrengthA)} | ` +
      `${normalizedB} batting ${Math.round(battingStrengthB)}, bowling ${Math.round(bowlingStrengthB)} | ` +
      `venue influence included`
  };
};

/* -------------------- EXPORT HELPERS -------------------- */

export const getDisplayBowlerName = (player) => getBowlerName(player);
export const getDisplayBatterName = (player) => getBatterName(player);
export const getDisplayBowlerWickets = (player) => getBowlerWickets(player);