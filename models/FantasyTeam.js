import mongoose from "mongoose";

const selectedPlayerSchema = new mongoose.Schema(
  {
    name: String,
    team: String,
    role: String,
    isCaptain: { type: Boolean, default: false },
    isViceCaptain: { type: Boolean, default: false },
    isWicketKeeper: { type: Boolean, default: false }
  },
  { _id: false }
);

const fantasyTeamSchema = new mongoose.Schema(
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
    opponentTeamName: {
      type: String,
      required: true
    },
    myPlayers: [selectedPlayerSchema],
    opponentPlayers: [selectedPlayerSchema],
    prediction: {
      myWinChance: Number,
      opponentWinChance: Number,
      predictedWinner: String,
      topScorer: String,
      topBowler: String,
      reason: String
    }
  },
  { timestamps: true }
);

export default mongoose.model("FantasyTeam", fantasyTeamSchema);