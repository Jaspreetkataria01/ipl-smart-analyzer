import Player from "../models/Player.js";
import Bowler from "../models/Bowler.js";
import Favorite from "../models/Favorite.js";

export const getPlayersPage = async (req, res) => {
  try {
    const q = req.query.q || "";
    const team = req.query.team || "";
    const type = req.query.type || "all";
    const sort = req.query.sort || "-total_runs";

    let players = [];
    let teams = [];

    // ---------- BATSMEN ----------
    if (type === "batsmen") {
      let batsmenData = await Player.find({}).lean();

      batsmenData = batsmenData.map((p) => ({
        _id: p._id,
        name: p.batter || p.name || "Unknown",
        team: p.team || "Unknown",
        role: "Batter",
        matches: p.matches || 0,
        totalRuns: p.total_runs || 0,
        strikeRate: p.strike_rate || 0,
        average: p.average || 0,
        fifties: p.fifties || 0,
        hundreds: p.hundreds || 0,
        playerType: "batsman"
      }));

      players = batsmenData;
    }

    // ---------- BOWLERS ----------
    else if (type === "bowlers") {
      let bowlersData = await Bowler.find({}).lean();

      bowlersData = bowlersData.map((p) => ({
        _id: p._id,
        name: p.PLAYER || p.name || "Unknown",
        team: p.Team || p.team || "Unknown",
        role: "Bowler",
        matches: p.MAT || p.matches || 0,
        wickets: p.WKTS || p.wickets || 0,
        economy: p.ECON || p.economy || 0,
        average: p.AVG || p.average || 0,
        strikeRate: p.SR || p.strike_rate || 0,
        playerType: "bowler"
      }));

      players = bowlersData;
    }

    // ---------- ALL ----------
    else {
      let batsmenData = await Player.find({}).lean();
      let bowlersData = await Bowler.find({}).lean();

      batsmenData = batsmenData.map((p) => ({
        _id: p._id,
        name: p.batter || p.name || "Unknown",
        team: p.team || "Unknown",
        role: "Batter",
        matches: p.matches || 0,
        totalRuns: p.total_runs || 0,
        strikeRate: p.strike_rate || 0,
        average: p.average || 0,
        fifties: p.fifties || 0,
        hundreds: p.hundreds || 0,
        playerType: "batsman"
      }));

      bowlersData = bowlersData.map((p) => ({
        _id: p._id,
        name: p.PLAYER || p.name || "Unknown",
        team: p.Team || p.team || "Unknown",
        role: "Bowler",
        matches: p.MAT || p.matches || 0,
        wickets: p.WKTS || p.wickets || 0,
        economy: p.ECON || p.economy || 0,
        average: p.AVG || p.average || 0,
        strikeRate: p.SR || p.strike_rate || 0,
        playerType: "bowler"
      }));

      players = [...batsmenData, ...bowlersData];
    }

    // ---------- SEARCH ----------
    if (q) {
      players = players.filter((p) =>
        p.name.toLowerCase().includes(q.toLowerCase())
      );
    }

    // ---------- TEAM FILTER ----------
    if (team) {
      players = players.filter((p) => p.team === team);
    }

    // ---------- TEAM LIST ----------
    teams = [...new Set(players.map((p) => p.team))].sort();

    // ---------- SORT ----------
    if (sort === "-total_runs") {
      players.sort((a, b) => (b.totalRuns || 0) - (a.totalRuns || 0));
    } else if (sort === "-strike_rate") {
      players.sort((a, b) => (b.strikeRate || 0) - (a.strikeRate || 0));
    } else if (sort === "-average") {
      players.sort((a, b) => (b.average || 0) - (a.average || 0));
    } else if (sort === "-fifties") {
      players.sort((a, b) => (b.fifties || 0) - (a.fifties || 0));
    } else if (sort === "-hundreds") {
      players.sort((a, b) => (b.hundreds || 0) - (a.hundreds || 0));
    } else if (sort === "-wickets") {
      players.sort((a, b) => (b.wickets || 0) - (a.wickets || 0));
    } else if (sort === "economy") {
      players.sort((a, b) => (a.economy || 999) - (b.economy || 999));
    } else if (sort === "name") {
      players.sort((a, b) => a.name.localeCompare(b.name));
    }

    res.render("pages/players", {
      title: "Players",
      players,
      teams,
      query: req.query,
      message: ""
    });
  } catch (error) {
    console.log("Players page error:", error.message);

    res.render("pages/players", {
      title: "Players",
      players: [],
      teams: [],
      query: {},
      message: "Could not load players"
    });
  }
};

export const getPlayerDetailsPage = async (req, res) => {
  try {
    const type = req.query.type || "batsman";
    let player = null;

    if (type === "bowler") {
      const bowler = await Bowler.findById(req.params.id).lean();

      if (bowler) {
        player = {
          name: bowler.PLAYER || "Unknown",
          team: bowler.Team || "Unknown",
          role: "Bowler",
          wickets: bowler.WKTS || 0,
          economy: bowler.ECON || 0,
          average: bowler.AVG || 0,
          strikeRate: bowler.SR || 0,
          matches: bowler.MAT || 0,
          playerType: "bowler",
        };
      }
    } else {
      const batsman = await Player.findById(req.params.id).lean();

      if (batsman) {
        player = {
          name: batsman.batter || "Unknown",
          team: batsman.team || "Unknown",
          role: "Batter",
          totalRuns: batsman.total_runs || 0,
          strikeRate: batsman.strike_rate || 0,
          average: batsman.average || 0,
          fifties: batsman.fifties || 0,
          hundreds: batsman.hundreds || 0,
          matches: batsman.matches || 0,
          balls: batsman.balls || 0,
          fours: batsman.fours || 0,
          sixes: batsman.sixes || 0,
          playerType: "batsman"
        };
      }
    }

   if (!player) {
  return res.redirect("/players");
}

let isFavorite = false;

if (req.session.user) {
  const existingFavorite = await Favorite.findOne({
    userId: req.session.user._id,
    playerId: req.params.id,
    playerType: player.playerType
  }).lean();

  isFavorite = !!existingFavorite;
}

res.render("pages/playerDetails", {
  title: "Player Details",
  player,
  playerId: req.params.id,
  isFavorite,
  message: ""
});
  } catch (error) {
    console.log("Player details error:", error.message);
    res.redirect("/players");
  }
};