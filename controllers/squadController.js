import Squad from "../models/Squad.js";
import FavoriteTeam from "../models/FavoriteTeam.js";

export const getSquadsPage = async (req, res) => {
  try {
    const squadData = await Squad.find({}).lean();

    const groupedTeams = {};

    squadData.forEach((item) => {
      const code = (item.team_code || item.teamCode || "UNK").toLowerCase();

      if (!groupedTeams[code]) {
        groupedTeams[code] = {
          team_code: item.team_code || item.teamCode || "UNK",
          team_name: item.team_name || item.teamName || "Unknown Team",
          logo: `/images/teams/${code}.png`,
          players: []
        };
      }

      groupedTeams[code].players.push(
        item.player_name || item.playerName || "Unknown Player"
      );
    });

    const teams = Object.values(groupedTeams);

    let favoriteTeamCodes = [];

    if (req.session.user) {
      const favorites = await FavoriteTeam.find({
        userId: req.session.user._id
      }).lean();

      favoriteTeamCodes = favorites.map((f) => String(f.teamCode).toLowerCase());
    }

    res.render("pages/squads", {
      title: "IPL 2026 Squads",
      teams,
      favoriteTeamCodes,
      message: ""
    });
  } catch (error) {
    console.log("SQUADS PAGE ERROR:", error.message);

    res.render("pages/squads", {
      title: "IPL 2026 Squads",
      teams: [],
      favoriteTeamCodes: [],
      message: "Could not load squad data."
    });
  }
};