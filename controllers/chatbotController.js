import Player from "../models/Player.js";
import Bowler from "../models/Bowler.js";
import Squad from "../models/Squad.js";
import Match2026 from "../models/Match2026.js";

const clean = (text = "") =>
  String(text).toLowerCase().replace(/\s+/g, " ").trim();

const normalizeName = (name = "") =>
  String(name)
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/\s+/g, " ")
    .trim();

const TEAM_MAP = {
  csk: "Chennai Super Kings",
  mi: "Mumbai Indians",
  rcb: "Royal Challengers Bengaluru",
  kkr: "Kolkata Knight Riders",
  rr: "Rajasthan Royals",
  srh: "Sunrisers Hyderabad",
  dc: "Delhi Capitals",
  pbks: "Punjab Kings",
  gt: "Gujarat Titans",
  lsg: "Lucknow Super Giants",
  "chennai super kings": "Chennai Super Kings",
  "mumbai indians": "Mumbai Indians",
  "royal challengers bengaluru": "Royal Challengers Bengaluru",
  "royal challengers bangalore": "Royal Challengers Bengaluru",
  "kolkata knight riders": "Kolkata Knight Riders",
  "rajasthan royals": "Rajasthan Royals",
  "sunrisers hyderabad": "Sunrisers Hyderabad",
  "delhi capitals": "Delhi Capitals",
  "punjab kings": "Punjab Kings",
  "gujarat titans": "Gujarat Titans",
  "lucknow super giants": "Lucknow Super Giants"
};

const TEAM_CAPTAINS = {
  "Mumbai Indians": "Hardik Pandya",
  "Chennai Super Kings": "Ruturaj Gaikwad",
  "Royal Challengers Bengaluru": "Faf du Plessis",
  "Kolkata Knight Riders": "Shreyas Iyer",
  "Rajasthan Royals": "Sanju Samson",
  "Sunrisers Hyderabad": "Pat Cummins",
  "Delhi Capitals": "Rishabh Pant",
  "Punjab Kings": "Shikhar Dhawan",
  "Gujarat Titans": "Shubman Gill",
  "Lucknow Super Giants": "KL Rahul"
};

const findTeamInMessage = (message) => {
  const lower = clean(message);

  for (const key of Object.keys(TEAM_MAP)) {
    if (lower.includes(key)) {
      return TEAM_MAP[key];
    }
  }
  return null;
};

const findTeamsInMessage = (message) => {
  const lower = clean(message);
  const found = [];

  for (const key of Object.keys(TEAM_MAP)) {
    if (lower.includes(key)) {
      const team = TEAM_MAP[key];
      if (!found.includes(team)) {
        found.push(team);
      }
    }
  }

  return found.slice(0, 2);
};

const battingScore = (p) =>
  Number(p.total_runs || 0) * 0.45 +
  Number(p.average || 0) * 8 +
  Number(p.strike_rate || 0) * 2.5 +
  Number(p.fifties || 0) * 12 +
  Number(p.hundreds || 0) * 25;

const bowlingScore = (p) =>
  Number(p.WKTS || 0) * 18 +
  (10 - Number(p.ECON || 10)) * 10 +
  (25 - Number(p.AVG || 25)) * 4;

const detectIntent = (msg) => {
  if (msg.includes("captain")) return "captain";
  if (msg.includes("top batsman") || msg.includes("most runs") || msg.includes("highest runs")) return "top_batsman";
  if (msg.includes("top bowler") || msg.includes("most wickets") || msg.includes("highest wickets")) return "top_bowler";
  if (msg.includes("top 5 batsmen") || msg.includes("best 5 batsmen")) return "top5_batsmen";
  if (msg.includes("top 5 bowlers") || msg.includes("best 5 bowlers")) return "top5_bowlers";
  if (msg.includes("best batsman")) return "best_batsman_team";
  if (msg.includes("best bowler")) return "best_bowler_team";
  if (msg.includes("squad") || msg.includes("team members")) return "squad";
  if (msg.includes("next match") || msg.includes("upcoming match")) return "next_match";
  if (msg.includes("fantasy captain") || msg.includes("best fantasy captain")) return "fantasy_captain";
  if (msg.includes("vice captain") || msg.includes("best vice captain")) return "fantasy_vice_captain";
  if (msg.includes("fantasy team") || msg.includes("suggest fantasy")) return "fantasy_team";
  if (msg.includes("who will win") || msg.includes(" vs ")) return "winner_prediction";
  if (msg.includes("compare")) return "compare_players";
  if (msg.includes("player") || msg.includes("tell me about")) return "player_lookup";
  return "general";
};

const matchPlayerInBatters = (message, batters) => {
  const lower = clean(message);
  for (const p of batters) {
    const name = normalizeName(p.batter || p.name);
    if (name && lower.includes(name)) {
      return p;
    }
  }
  return null;
};

const matchPlayerInBowlers = (message, bowlers) => {
  const lower = clean(message);
  for (const p of bowlers) {
    const name = normalizeName(p.PLAYER || p.name);
    if (name && lower.includes(name)) {
      return p;
    }
  }
  return null;
};

const buildFantasyXI = (batters, bowlers) => {
  const topBatters = [...batters]
    .sort((a, b) => battingScore(b) - battingScore(a))
    .slice(0, 6);

  const topBowlers = [...bowlers]
    .sort((a, b) => bowlingScore(b) - bowlingScore(a))
    .slice(0, 5);

  return [...topBatters, ...topBowlers];
};

export const chatbotReply = async (req, res) => {
  try {
    const msg = clean(req.body.message || "");

    if (!msg) {
      return res.json({
        reply: "Ask me about IPL players, teams, squads, matches, fantasy captain, or match predictions."
      });
    }

    const batters = await Player.find({}).lean();
    const bowlers = await Bowler.find({}).lean();
    const matches = await Match2026.find({}).lean();

    const intent = detectIntent(msg);

    // captain
    if (intent === "captain") {
      const team = findTeamInMessage(msg);
      if (team && TEAM_CAPTAINS[team]) {
        return res.json({
          reply: `${TEAM_CAPTAINS[team]} is the captain of ${team}.`
        });
      }

      return res.json({
        reply: "Ask like: who is captain of Mumbai Indians or who is captain of CSK."
      });
    }

    // top batsman
    if (intent === "top_batsman") {
      const top = [...batters].sort((a, b) => Number(b.total_runs || 0) - Number(a.total_runs || 0))[0];

      return res.json({
        reply: `${top.batter} is the top batsman with ${top.total_runs} runs for ${top.team}.`
      });
    }

    // top bowler
    if (intent === "top_bowler") {
      const top = [...bowlers].sort((a, b) => Number(b.WKTS || 0) - Number(a.WKTS || 0))[0];

      return res.json({
        reply: `${top.PLAYER} is the top bowler with ${top.WKTS} wickets for ${top.Team}.`
      });
    }

    // top 5 batsmen
    if (intent === "top5_batsmen") {
      const top5 = [...batters]
        .sort((a, b) => Number(b.total_runs || 0) - Number(a.total_runs || 0))
        .slice(0, 5)
        .map((p, i) => `${i + 1}. ${p.batter} (${p.total_runs} runs)`)
        .join(" | ");

      return res.json({
        reply: `Top 5 batsmen: ${top5}`
      });
    }

    // top 5 bowlers
    if (intent === "top5_bowlers") {
      const top5 = [...bowlers]
        .sort((a, b) => Number(b.WKTS || 0) - Number(a.WKTS || 0))
        .slice(0, 5)
        .map((p, i) => `${i + 1}. ${p.PLAYER} (${p.WKTS} wickets)`)
        .join(" | ");

      return res.json({
        reply: `Top 5 bowlers: ${top5}`
      });
    }

    // best batsman in team
    if (intent === "best_batsman_team") {
      const team = findTeamInMessage(msg);

      if (team) {
        const teamBatters = batters.filter(
          (p) => clean(p.team || "") === clean(team)
        );

        if (teamBatters.length > 0) {
          const best = [...teamBatters].sort((a, b) => Number(b.total_runs || 0) - Number(a.total_runs || 0))[0];

          return res.json({
            reply: `${best.batter} looks like the best batsman in ${team} with ${best.total_runs} runs, average ${best.average}, and strike rate ${best.strike_rate}.`
          });
        }
      }

      return res.json({
        reply: "Ask like: best batsman in MI or best batsman in Chennai Super Kings."
      });
    }

    // best bowler in team
    if (intent === "best_bowler_team") {
      const team = findTeamInMessage(msg);

      if (team) {
        const teamBowlers = bowlers.filter(
          (p) => clean(p.Team || p.team || "") === clean(team)
        );

        if (teamBowlers.length > 0) {
          const best = [...teamBowlers].sort((a, b) => Number(b.WKTS || 0) - Number(a.WKTS || 0))[0];

          return res.json({
            reply: `${best.PLAYER} looks like the best bowler in ${team} with ${best.WKTS} wickets and economy ${best.ECON}.`
          });
        }
      }

      return res.json({
        reply: "Ask like: best bowler in PBKS or best bowler in Mumbai Indians."
      });
    }

    // squad
    if (intent === "squad") {
      const team = findTeamInMessage(msg);

      if (team) {
        const teamCode = Object.keys(TEAM_MAP).find(
          (k) => TEAM_MAP[k] === team && k.length <= 4
        );

        const squad = await Squad.find({
          $or: [
            { team_code: new RegExp(`^${teamCode}$`, "i") },
            { teamCode: new RegExp(`^${teamCode}$`, "i") },
            { team_name: new RegExp(team, "i") },
            { teamName: new RegExp(team, "i") }
          ]
        }).lean();

        const names = squad
          .map((p) => p.player_name || p.playerName)
          .filter(Boolean)
          .slice(0, 15)
          .join(", ");

        return res.json({
          reply: names
            ? `${team} squad includes: ${names}.`
            : `I could not find squad data for ${team}.`
        });
      }

      return res.json({
        reply: "Ask like: show CSK squad, show MI squad, or Punjab Kings team members."
      });
    }

    // next match
    if (intent === "next_match") {
      const nextMatch = [...matches].sort((a, b) => Number(a.matchNo || 0) - Number(b.matchNo || 0))[0];

      if (nextMatch) {
        return res.json({
          reply: `Next match is ${nextMatch.home || nextMatch.team1} vs ${nextMatch.away || nextMatch.team2} at ${nextMatch.venue} on ${nextMatch.date || nextMatch.matchDate}.`
        });
      }

      return res.json({
        reply: "I could not find upcoming match data right now."
      });
    }

    // fantasy captain
    if (intent === "fantasy_captain") {
      const best = [...batters].sort((a, b) => battingScore(b) - battingScore(a))[0];

      return res.json({
        reply: `${best.batter} is a strong fantasy captain choice because of excellent runs, average, and strike rate.`
      });
    }

    // fantasy vice captain
    if (intent === "fantasy_vice_captain") {
      const sorted = [...batters].sort((a, b) => battingScore(b) - battingScore(a));
      const second = sorted[1] || sorted[0];

      return res.json({
        reply: `${second.batter} is a good fantasy vice-captain option.`
      });
    }

    // fantasy team
    if (intent === "fantasy_team") {
      const xi = buildFantasyXI(batters, bowlers)
        .map((p) => p.batter || p.PLAYER || p.name)
        .filter(Boolean)
        .slice(0, 11)
        .join(", ");

      return res.json({
        reply: `Suggested fantasy XI: ${xi}. Pick captain from top-order batters and vice-captain from consistent all-round or wicket-taking players.`
      });
    }

    // winner prediction
    if (intent === "winner_prediction") {
      const teams = findTeamsInMessage(msg);

      if (teams.length === 2) {
        const teamABatters = batters.filter((p) => clean(p.team || "") === clean(teams[0]));
        const teamBBatters = batters.filter((p) => clean(p.team || "") === clean(teams[1]));

        const teamABowlers = bowlers.filter((p) => clean(p.Team || p.team || "") === clean(teams[0]));
        const teamBBowlers = bowlers.filter((p) => clean(p.Team || p.team || "") === clean(teams[1]));

        const battingA = teamABatters.reduce((sum, p) => sum + battingScore(p), 0);
        const battingB = teamBBatters.reduce((sum, p) => sum + battingScore(p), 0);

        const bowlingA = teamABowlers.reduce((sum, p) => sum + bowlingScore(p), 0);
        const bowlingB = teamBBowlers.reduce((sum, p) => sum + bowlingScore(p), 0);

        const totalA = battingA + bowlingA;
        const totalB = battingB + bowlingB;

        const winner = totalA >= totalB ? teams[0] : teams[1];
        const pctA = Math.round((totalA / (totalA + totalB)) * 100);
        const pctB = 100 - pctA;

        return res.json({
          reply: `Based on batting and bowling strength, ${winner} looks stronger. Win chances: ${teams[0]} ${pctA}% vs ${teams[1]} ${pctB}%.`
        });
      }

      return res.json({
        reply: "Ask like: who will win MI vs CSK or RCB vs KKR."
      });
    }

    // compare players
    if (intent === "compare_players") {
      const matchedBatters = batters.filter((p) => msg.includes(normalizeName(p.batter || p.name)));
      const matchedBowlers = bowlers.filter((p) => msg.includes(normalizeName(p.PLAYER || p.name)));

      const allMatched = [
        ...matchedBatters.map((p) => ({
          type: "batsman",
          name: p.batter,
          details: p
        })),
        ...matchedBowlers.map((p) => ({
          type: "bowler",
          name: p.PLAYER,
          details: p
        }))
      ].slice(0, 2);

      if (allMatched.length === 2) {
        const a = allMatched[0];
        const b = allMatched[1];

        if (a.type === "batsman" && b.type === "batsman") {
          return res.json({
            reply: `${a.name}: ${a.details.total_runs} runs, avg ${a.details.average}, SR ${a.details.strike_rate}. ${b.name}: ${b.details.total_runs} runs, avg ${b.details.average}, SR ${b.details.strike_rate}.`
          });
        }

        if (a.type === "bowler" && b.type === "bowler") {
          return res.json({
            reply: `${a.name}: ${a.details.WKTS} wickets, economy ${a.details.ECON}. ${b.name}: ${b.details.WKTS} wickets, economy ${b.details.ECON}.`
          });
        }
      }

      return res.json({
        reply: "Ask like: compare Virat Kohli and Rohit Sharma."
      });
    }

    // player lookup
    const batter = matchPlayerInBatters(msg, batters);
    if (batter) {
      return res.json({
        reply: `${batter.batter} plays for ${batter.team}. Runs: ${batter.total_runs}, Average: ${batter.average}, Strike Rate: ${batter.strike_rate}, 50s: ${batter.fifties}, 100s: ${batter.hundreds}.`
      });
    }

    const bowler = matchPlayerInBowlers(msg, bowlers);
    if (bowler) {
      return res.json({
        reply: `${bowler.PLAYER} plays for ${bowler.Team}. Wickets: ${bowler.WKTS}, Economy: ${bowler.ECON}, Average: ${bowler.AVG}, Strike Rate: ${bowler.SR}.`
      });
    }

    // general fallback
    return res.json({
      reply: "Ask me things like: top batsman, top bowler, captain of MI, show CSK squad, best fantasy captain, next match, or who will win MI vs CSK."
    });
  } catch (error) {
    console.log("CHATBOT ERROR:", error.message);
    return res.json({
      reply: "Something went wrong while reading IPL data."
    });
  }
};