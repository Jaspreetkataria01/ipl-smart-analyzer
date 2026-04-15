import Player from "../models/Player.js";
import Bowler from "../models/Bowler.js";
import Match2026 from "../models/Match2026.js";
import { buildTeamPrediction, normalizeTeamName } from "../utils/teamPredictor.js";

export const getPredictionPage = async (req, res) => {
  try {
    const team1 = req.query.team1 || "";
    const team2 = req.query.team2 || "";
    const selectedMatchId = req.query.matchId || "";

    const allBatters = await Player.find({});
    const allBowlers = await Bowler.find({});
    const teams = await Player.distinct("team");

    const normalizedTeams = [...new Set(teams.map((t) => normalizeTeamName(t)))].sort();

    const upcomingMatches = await Match2026.find({})
      .sort({ matchNo: 1 })
      .limit(20);

    let prediction = null;

    if (selectedMatchId) {
      const selectedMatch = await Match2026.findById(selectedMatchId);

      if (selectedMatch) {
        prediction = buildTeamPrediction({
          teamA: selectedMatch.home || selectedMatch.team1,
          teamB: selectedMatch.away || selectedMatch.team2,
          venue: selectedMatch.venue || "",
          batters: allBatters,
          bowlers: allBowlers
        });
        prediction.matchInfo = selectedMatch;
      }
    } else if (team1 && team2 && team1 !== team2) {
      prediction = buildTeamPrediction({
        teamA: team1,
        teamB: team2,
        venue: "",
        batters: allBatters,
        bowlers: allBowlers
      });
    }

    const precomputedMatches = upcomingMatches.map((match) => {
      const quickPrediction = buildTeamPrediction({
        teamA: match.home || match.team1,
        teamB: match.away || match.team2,
        venue: match.venue || "",
        batters: allBatters,
        bowlers: allBowlers
      });

      return {
        ...match.toObject(),
        quickPrediction
      };
    });

    res.render("pages/predictions", {
      title: "AI IPL Predictions",
      teams: normalizedTeams,
      upcomingMatches: precomputedMatches,
      prediction,
      query: req.query,
      message: ""
    });
  } catch (error) {
    console.log("PREDICTION PAGE ERROR:", error.message);

    res.render("pages/predictions", {
      title: "AI IPL Predictions",
      teams: [],
      upcomingMatches: [],
      prediction: null,
      query: {},
      message: "Could not load prediction data"
    });
  }
};

export const getPredictionDetailsPage = async (req, res) => {
  try {
    const match = await Match2026.findById(req.params.id);

    if (!match) {
      return res.redirect("/predictions");
    }

    const allBatters = await Player.find({});
    const allBowlers = await Bowler.find({});

    const prediction = buildTeamPrediction({
      teamA: match.home || match.team1,
      teamB: match.away || match.team2,
      venue: match.venue || "",
      batters: allBatters,
      bowlers: allBowlers
    });

    res.render("pages/predictionDetails", {
      title: "AI Prediction Details",
      match,
      prediction,
      message: ""
    });
  } catch (error) {
    console.log("PREDICTION DETAILS ERROR:", error.message);
    res.redirect("/predictions");
  }
};