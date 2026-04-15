import fs from "fs";
import path from "path";
import csv from "csv-parser";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { fileURLToPath } from "url";

import Match from "../models/Match.js";
import Player from "../models/Player.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LAST_5_YEARS = ["2021", "2022", "2023", "2024", "2025"];

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB Error:", error.message);
    process.exit(1);
  }
};

const readCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", () => resolve(results))
      .on("error", (error) => reject(error));
  });
};

const safeNumber = (value) => {
  const n = Number(value);
  return Number.isNaN(n) ? 0 : n;
};

const guessRole = (runs, wickets) => {
  if (runs >= 800 && wickets >= 8) return "All-Rounder";
  if (wickets >= 10) return "Bowler";
  if (runs >= 500) return "Batter";
  return "Player";
};

const main = async () => {
  try {
    await connectDB();

    const filePath = path.join(__dirname, "../data/IPL.csv");
    const rows = await readCSV(filePath);

    console.log("Total rows read:", rows.length);

    // delete old wrong data
    await Match.deleteMany({});
    await Player.deleteMany({});

    // only last 5 years
    const filteredRows = rows.filter((row) => {
      const season = String(row.season || "").trim();
      return LAST_5_YEARS.includes(season);
    });

    console.log("Last 5 years rows:", filteredRows.length);

    // ---------------- MATCHES ----------------
    const matchMap = new Map();

    filteredRows.forEach((row) => {
      const season = String(row.season || "").trim();
      const matchId = row.match_id || "";
      const team1 = row.batting_team || "";
      const team2 = row.bowling_team || "";
      const venue = row.venue || "Unknown Venue";
      const matchDate = row.date || null;
      const winner = row.match_won_by || "TBD";
      const status = "completed";

      const key = `${matchId}-${season}`;

      if (!matchMap.has(key) && matchId && team1 && team2) {
        matchMap.set(key, {
          season,
          team1,
          team2,
          venue,
          matchDate: matchDate ? new Date(matchDate) : null,
          winner,
          status
        });
      }
    });

    const matchDocs = Array.from(matchMap.values());
    await Match.insertMany(matchDocs);
    console.log("Matches imported:", matchDocs.length);

    // ---------------- PLAYERS ----------------
    const playerMap = new Map();

    filteredRows.forEach((row) => {
      const batter = row.batter || "";
      const bowler = row.bowler || "";
      const battingTeam = row.batting_team || "Unknown Team";
      const bowlingTeam = row.bowling_team || "Unknown Team";
      const batterRuns = safeNumber(row.batter_runs);
      const playerOut = row.player_out || "";
      const bowlerWicket = safeNumber(row.bowler_wicket);

      // batter stats
      if (batter) {
        if (!playerMap.has(batter)) {
          playerMap.set(batter, {
            name: batter,
            team: battingTeam,
            totalRuns: 0,
            totalWickets: 0
          });
        }

        const batterData = playerMap.get(batter);
        batterData.totalRuns += batterRuns;
      }

      // bowler stats
      if (bowler && playerOut && bowlerWicket === 1) {
        if (!playerMap.has(bowler)) {
          playerMap.set(bowler, {
            name: bowler,
            team: bowlingTeam,
            totalRuns: 0,
            totalWickets: 0
          });
        }

        const bowlerData = playerMap.get(bowler);
        bowlerData.totalWickets += 1;
      }
    });

    const playerDocs = Array.from(playerMap.values()).map((player) => {
      const role = guessRole(player.totalRuns, player.totalWickets);

      return {
        name: player.name,
        team: player.team,
        role,
        totalRuns: player.totalRuns,
        totalWickets: player.totalWickets,
        predictionScore: Math.round(player.totalRuns * 0.02 + player.totalWickets * 5)
      };
    });

    await Player.insertMany(playerDocs);
    console.log("Players imported:", playerDocs.length);

    await mongoose.connection.close();
    console.log("Import complete");
    process.exit(0);
  } catch (error) {
    console.error("Import failed:", error);
    process.exit(1);
  }
};

main();