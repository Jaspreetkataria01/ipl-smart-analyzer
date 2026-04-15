import mongoose from "mongoose";

const squadSchema = new mongoose.Schema({
  season: Number,
  team_code: String,
  team_name: String,
  player_name: String
});

export default mongoose.model("Squad", squadSchema, "squads");