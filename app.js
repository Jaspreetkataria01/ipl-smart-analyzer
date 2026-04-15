import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import session from "express-session";

// MODELS
import Player from "./models/Player.js";
import Bowler from "./models/Bowler.js";
import Match2026 from "./models/Match2026.js";
import Squad from "./models/Squad.js";

// ROUTES
import authRoutes from "./routes/authRoutes.js";
import playerRoutes from "./routes/playerRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";
import squadRoutes from "./routes/squadRoutes.js";
import predictionRoutes from "./routes/predictionRoutes.js";
import fantasyRoutes from "./routes/fantasyRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import favoriteTeamRoutes from "./routes/favoriteTeamRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";

// UTILS / SERVICES
import { buildTeamPrediction } from "./utils/teamPredictor.js";
import { getIplLiveMatches, formatLiveMatch } from "./services/liveMatchService.js";

const app = express();

// MIDDLEWARE
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use(
  session({
    secret: process.env.JWT_SECRET || "ipl-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      maxAge: 1000 * 60 * 60 * 24
    }
  })
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

app.use(express.static("public"));
app.set("view engine", "ejs");

// ROUTES
app.use("/", authRoutes);
app.use("/", playerRoutes);
app.use("/", matchRoutes);
app.use("/", squadRoutes);
app.use("/", predictionRoutes);
app.use("/", fantasyRoutes);
app.use("/", contactRoutes);
app.use("/", favoriteRoutes);
app.use("/", favoriteTeamRoutes);
app.use("/", chatbotRoutes);

// TEST ROUTE
app.get("/test-bowlers", async (req, res) => {
  try {
    const data = await Bowler.find().limit(3);
    res.json(data);
  } catch (error) {
    res.status(500).send("Error loading bowlers");
  }
});

// TEAMS API
app.get("/teams", async (req, res) => {
  try {
    const data = await Squad.find();
    res.json(data);
  } catch (err) {
    res.status(500).send("Error");
  }
});

// HOME ROUTE
app.get("/", async (req, res) => {
  try {
    const playersData = await Player.find({});
    const bowlersData = await Bowler.find({});
    const upcomingMatches = await Match2026.find({})
      .sort({ matchNo: 1 })
      .limit(6);

    const liveMatches = await getIplLiveMatches();
    const liveMatch =
      liveMatches.length > 0 ? formatLiveMatch(liveMatches[0]) : null;

    const topPlayers = playersData
      .sort((a, b) => Number(b.total_runs || 0) - Number(a.total_runs || 0))
      .slice(0, 6)
      .map((p) => ({
        ...p._doc,
        name: p.batter || p.name || "Unknown",
        totalRuns: p.total_runs || 0,
        strikeRate: p.strike_rate || 0,
        predictionScore: Math.round(
          Number(p.total_runs || 0) * 0.4 +
          Number(p.average || 0) * 8 +
          Number(p.strike_rate || 0) * 3
        )
      }));

    let matchOfTheDay = null;

    if (upcomingMatches.length > 0) {
      const firstMatch = upcomingMatches[0];

      const prediction = buildTeamPrediction({
        teamA: firstMatch.home || firstMatch.team1,
        teamB: firstMatch.away || firstMatch.team2,
        venue: firstMatch.venue || "",
        batters: playersData,
        bowlers: bowlersData
      });

      matchOfTheDay = {
        ...firstMatch.toObject(),
        prediction
      };
    }

    res.render("pages/home", {
      title: "Home",
      topPlayers,
      upcomingMatches,
      matchOfTheDay,
      liveMatch,
      message: ""
    });
  } catch (error) {
    console.log("HOME ROUTE ERROR:", error.message);

    res.render("pages/home", {
      title: "Home",
      topPlayers: [],
      upcomingMatches: [],
      matchOfTheDay: null,
      liveMatch: null,
      message: "Could not load homepage data"
    });
  }
});

app.get("/privacy", (req, res) => {
  res.render("pages/privacy", { title: "Privacy Policy" });
});

const PORT = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
    app.listen(PORT, () => console.log(`Server running on ${PORT}`));
  })
  .catch((err) => console.log(err));