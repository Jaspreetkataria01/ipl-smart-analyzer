import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    playerId: {
      type: String,
      required: true
    },
    playerType: {
      type: String,
      enum: ["batsman", "bowler"],
      required: true
    },
    name: {
      type: String,
      required: true
    },
    team: {
      type: String,
      default: "Unknown"
    },
    role: {
      type: String,
      default: "Player"
    }
  },
  { timestamps: true }
);

favoriteSchema.index({ userId: 1, playerId: 1, playerType: 1 }, { unique: true });

export default mongoose.model("Favorite", favoriteSchema);