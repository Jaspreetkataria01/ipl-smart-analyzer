import mongoose from "mongoose";

const playerSchema = new mongoose.Schema(
  {
    batter: String,
    total_runs: Number,
    balls: Number,
    matches: Number,
    fours: Number,
    sixes: Number,
    dot_balls: Number,
    team: String,
    strike_rate: Number,
    average: Number,
    fifties: Number,
    hundreds: Number
  },
  { timestamps: true }
);

const Player = mongoose.model("Player", playerSchema, "players");

export default Player;