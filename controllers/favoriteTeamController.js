import FavoriteTeam from "../models/FavoriteTeam.js";
import Squad from "../models/Squad.js";
import Player from "../models/Player.js";
import Bowler from "../models/Bowler.js";

const normalizeName = (name = "") =>
  String(name)
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/\s+/g, " ")
    .trim();

export const addFavoriteTeam = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const { teamName, teamCode, teamLogo, redirectTo } = req.body;

    await FavoriteTeam.findOneAndUpdate(
      { userId, teamCode },
      {
        userId,
        teamName,
        teamCode,
        teamLogo: teamLogo || "/images/ipl-logo.png"
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );

    res.redirect(redirectTo || "/squads");
  } catch (error) {
    console.log("ADD FAVORITE TEAM ERROR:", error.message);
    res.redirect("/squads");
  }
};

export const removeFavoriteTeam = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const { teamCode, redirectTo } = req.body;

    await FavoriteTeam.findOneAndDelete({
      userId,
      teamCode
    });

    res.redirect(redirectTo || "/my-favorite-teams");
  } catch (error) {
    console.log("REMOVE FAVORITE TEAM ERROR:", error.message);
    res.redirect("/my-favorite-teams");
  }
};

export const getMyFavoriteTeamsPage = async (req, res) => {
  try {
    const teams = await FavoriteTeam.find({
      userId: req.session.user._id
    })
      .sort({ createdAt: -1 })
      .lean();

    res.render("pages/myFavoriteTeams", {
      title: "My Favorite Teams",
      teams,
      message: ""
    });
  } catch (error) {
    console.log("MY FAVORITE TEAMS ERROR:", error.message);

    res.render("pages/myFavoriteTeams", {
      title: "My Favorite Teams",
      teams: [],
      message: "Could not load favorite teams."
    });
  }
};

export const getFavoriteTeamDetailsPage = async (req, res) => {
  try {
    const teamCode = req.params.teamCode.toLowerCase();

    const squad = await Squad.find({
      $or: [
        { team_code: new RegExp(`^${teamCode}$`, "i") },
        { teamCode: new RegExp(`^${teamCode}$`, "i") }
      ]
    }).lean();

    if (!squad || squad.length === 0) {
      return res.redirect("/my-favorite-teams");
    }

    const first = squad[0];
    const teamName = first.team_name || first.teamName || "Unknown Team";
    const teamLogo = `/images/teams/${teamCode}.png`;

    const allBatters = await Player.find({}).lean();
    const allBowlers = await Bowler.find({}).lean();

    const batterMap = new Map();
    const bowlerMap = new Map();

    allBatters.forEach((p) => {
      batterMap.set(normalizeName(p.batter || p.name), p);
    });

    allBowlers.forEach((p) => {
      bowlerMap.set(normalizeName(p.PLAYER || p.name), p);
    });

    const players = squad.map((member) => {
      const playerName = member.player_name || member.playerName || "Unknown Player";
      const normalized = normalizeName(playerName);

      const batsman = batterMap.get(normalized);
      const bowler = bowlerMap.get(normalized);

      if (batsman) {
        return {
          name: playerName,
          team: teamName,
          role: "Batter",
          runs: batsman.total_runs || 0,
          average: batsman.average || 0,
          strikeRate: batsman.strike_rate || 0,
          fifties: batsman.fifties || 0,
          hundreds: batsman.hundreds || 0
        };
      }

      if (bowler) {
        return {
          name: playerName,
          team: teamName,
          role: "Bowler",
          wickets: bowler.WKTS || 0,
          economy: bowler.ECON || 0,
          average: bowler.AVG || 0,
          strikeRate: bowler.SR || 0
        };
      }

      return {
        name: playerName,
        team: teamName,
        role: "Squad Member"
      };
    });

    const isFavorite = !!(await FavoriteTeam.findOne({
      userId: req.session.user._id,
      teamCode: first.team_code || first.teamCode || teamCode
    }).lean());

    res.render("pages/favoriteTeamDetails", {
      title: teamName,
      teamName,
      teamCode: first.team_code || first.teamCode || teamCode,
      teamLogo,
      players,
      isFavorite,
      message: ""
    });
  } catch (error) {
    console.log("FAVORITE TEAM DETAILS ERROR:", error.message);
    res.redirect("/my-favorite-teams");
  }
};