import mongoose from "mongoose";

const match2026Schema = new mongoose.Schema(
  {
    matchNo: Number,
    date: String,
    day: String,
    startTime: String,
    home: String,
    away: String,
    venue: String,
    season: Number,
    status: String,
    winner: String
  },
  { timestamps: true, collection: "matches2026" }
);

const Match2026 = mongoose.model("Match2026", match2026Schema);

export default Match2026;