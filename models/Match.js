import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    season: String,
    team1: String,
    team2: String,
    venue: String,
    matchDate: Date,
    winner: String,
    status: String
  },
  { timestamps: true }
);

const Match = mongoose.model("Match", matchSchema);

export default Match;