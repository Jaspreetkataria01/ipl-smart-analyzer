import Match from "../models/Match.js";
import Match2026 from "../models/Match2026.js";

export const getMatchesPage = async (req, res) => {
  try {
    const team = req.query.team || "";
    const season = req.query.season || "";

    let matches = [];
    let allTeams = [];
    let seasons = ["2026"];

    if (season === "2026") {
      const filter2026 = {};

      if (team) {
        filter2026.$or = [
          { home: team },
          { away: team },
          { team1: team },
          { team2: team }
        ];
      }

      matches = await Match2026.find(filter2026).sort({ date: 1 });

      const homeTeams = await Match2026.distinct("home");
      const awayTeams = await Match2026.distinct("away");
      const team1List = await Match2026.distinct("team1");
      const team2List = await Match2026.distinct("team2");

      allTeams = [...new Set([
        ...homeTeams,
        ...awayTeams,
        ...team1List,
        ...team2List
      ])]
        .filter(Boolean)
        .sort();

      const oldSeasons = await Match.distinct("season");
      seasons = [...new Set(["2026", ...oldSeasons.map(String)])].sort().reverse();
    } else {
      const filter = {};

      if (team) {
        filter.$or = [
          { team1: team },
          { team2: team },
          { home: team },
          { away: team }
        ];
      }

      if (season) {
        filter.season = season;
      }

      matches = await Match.find(filter).sort({ matchDate: -1 });

      const teams1 = await Match.distinct("team1");
      const teams2 = await Match.distinct("team2");
      allTeams = [...new Set([...teams1, ...teams2])]
        .filter(Boolean)
        .sort();

      const oldSeasons = await Match.distinct("season");
      seasons = [...new Set(["2026", ...oldSeasons.map(String)])].sort().reverse();
    }

    res.render("pages/matches", {
      title: "Matches",
      matches,
      teams: allTeams,
      seasons,
      query: req.query,
      message: ""
    });
  } catch (error) {
    console.log("Matches page error:", error.message);

    res.render("pages/matches", {
      title: "Matches",
      matches: [],
      teams: [],
      seasons: [],
      query: {},
      message: "Could not load matches"
    });
  }
};