import mongoose from "mongoose";

const favoriteTeamSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    teamName: {
      type: String,
      required: true
    },
    teamCode: {
      type: String,
      required: true
    },
    teamLogo: {
      type: String,
      default: "/images/ipl-logo.png"
    }
  },
  { timestamps: true }
);

favoriteTeamSchema.index({ userId: 1, teamCode: 1 }, { unique: true });

export default mongoose.model("FavoriteTeam", favoriteTeamSchema);