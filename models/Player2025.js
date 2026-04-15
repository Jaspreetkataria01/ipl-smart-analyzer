import mongoose from "mongoose";

const player2025Schema = new mongoose.Schema(
  {},
  { strict: false, collection: "players2025" }
);

const Player2025 = mongoose.model("Player2025", player2025Schema);

export default Player2025;