import Player from "../models/Player.js";
import Bowler from "../models/Bowler.js";
import FantasyTeam from "../models/FantasyTeam.js";

const num = (v) => {
  const n = Number(v);
  return Number.isNaN(n) ? 0 : n;
};

const batterScore = (p) => {
  return (
    num(p.total_runs) * 0.45 +
    num(p.average) * 8 +
    num(p.strike_rate) * 3 +
    num(p.fifties) * 18 +
    num(p.hundreds) * 35
  );
};

const bowlerScore = (p) => {
  return (
    num(p.WKTS || p.wickets) * 30 +
    Math.max(0, 10 - num(p.ECON || p.economy)) * 18 +
    Math.max(0, 30 - num(p.SR || p.strike_rate)) * 5
  );
};

const playerImpact = (player, bowlers) => {
  let score = 0;

  if (player.role === "Bowler") {
    const bowler = bowlers.find(
      (b) => (b.PLAYER || "").toLowerCase() === (player.name || "").toLowerCase()
    );
    if (bowler) score += bowlerScore(bowler);
  } else {
    score += batterScore(player);
    const bowler = bowlers.find(
      (b) => (b.PLAYER || "").toLowerCase() === (player.name || "").toLowerCase()
    );
    if (bowler) score += bowlerScore(bowler) * 0.35;
  }

  if (player.isCaptain) score *= 2;
  if (player.isViceCaptain) score *= 1.5;
  if (player.isWicketKeeper) score += 20;

  return score;
};

export const getFantasyPage = async (req, res) => {
  try {
    const batsmenRaw = await Player.find({}).sort({ total_runs: -1 }).limit(80);
    const bowlersRaw = await Bowler.find({}).sort({ WKTS: -1 }).limit(80);

    const batsmen = batsmenRaw.map((p) => ({
      name: p.batter || p.name || "Unknown",
      team: p.team || "Unknown",
      role: "Batsman",
      runs: p.total_runs || 0,
      average: p.average || 0,
      strikeRate: p.strike_rate || 0
    }));

    const bowlers = bowlersRaw.map((p) => ({
      name: p.PLAYER || p.name || "Unknown",
      team: p.Team || p.team || "Unknown",
      role: "Bowler",
      wickets: p.WKTS || 0,
      economy: p.ECON || 0,
      average: p.AVG || 0
    }));

    res.render("pages/fantasy", {
      title: "Fantasy Team Builder",
      batsmen,
      bowlers,
      query: req.query,
      message: ""
    });
  } catch (error) {
    console.log("FANTASY PAGE ERROR:", error.message);

    res.render("pages/fantasy", {
      title: "Fantasy Team Builder",
      batsmen: [],
      bowlers: [],
      query: {},
      message: "Could not load fantasy builder"
    });
  }
};

export const saveFantasyTeam = async (req, res) => {
  try {
    const { teamName, opponentTeamName, myPlayers, opponentPlayers } = req.body;

    const allBowlers = await Bowler.find({});

    const parsedMyPlayers = JSON.parse(myPlayers);
    const parsedOpponentPlayers = JSON.parse(opponentPlayers);

    const myScore = parsedMyPlayers.reduce(
      (sum, p) => sum + playerImpact(p, allBowlers),
      0
    );

    const opponentScore = parsedOpponentPlayers.reduce(
      (sum, p) => sum + playerImpact(p, allBowlers),
      0
    );

    const total = myScore + opponentScore || 1;
    const myWinChance = Math.round((myScore / total) * 100);
    const opponentWinChance = 100 - myWinChance;

    const predictedWinner =
      myWinChance >= opponentWinChance ? teamName : opponentTeamName;

    const allSelected = [...parsedMyPlayers, ...parsedOpponentPlayers];

    const topScorer = allSelected
      .filter((p) => p.role !== "Bowler")
      .slice()
      .sort((a, b) => playerImpact(b, allBowlers) - playerImpact(a, allBowlers))[0];

    const selectedBowlerNames = allSelected
      .filter((p) => p.role === "Bowler")
      .map((p) => p.name.toLowerCase());

    const topBowler = allBowlers
      .filter((b) => selectedBowlerNames.includes((b.PLAYER || "").toLowerCase()))
      .slice()
      .sort((a, b) => Number(b.WKTS || 0) - Number(a.WKTS || 0))[0];

    await FantasyTeam.create({
      userId: req.session.user._id,
      teamName,
      opponentTeamName,
      myPlayers: parsedMyPlayers,
      opponentPlayers: parsedOpponentPlayers,
      prediction: {
        myWinChance,
        opponentWinChance,
        predictedWinner,
        topScorer: topScorer?.name || "N/A",
        topBowler: topBowler?.PLAYER || "N/A",
        reason:
          `${teamName} impact ${Math.round(myScore)} vs ${opponentTeamName} impact ${Math.round(opponentScore)}`
      }
    });

    res.redirect("/my-fantasy-teams");
  } catch (error) {
    console.log("SAVE FANTASY ERROR:", error.message);
    res.send("Error saving fantasy team");
  }
};

export const getMyFantasyTeams = async (req, res) => {
  try {
    const teams = await FantasyTeam.find({
      userId: req.session.user._id
    }).sort({ createdAt: -1 });

    res.render("pages/myFantasyTeams", {
      title: "My Fantasy Teams",
      teams,
      message: ""
    });
  } catch (error) {
    res.render("pages/myFantasyTeams", {
      title: "My Fantasy Teams",
      teams: [],
      message: "Could not load saved fantasy teams"
    });
  }
};
export const deleteFantasyTeam = async (req, res) => {
  try {
    await FantasyTeam.findOneAndDelete({
      _id: req.params.id,
      userId: req.session.user._id
    });

    res.redirect("/my-fantasy-teams");
  } catch (error) {
    console.log("DELETE FANTASY ERROR:", error.message);
    res.redirect("/my-fantasy-teams");
  }
};