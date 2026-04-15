import mongoose from "mongoose";

const bowlerSchema = new mongoose.Schema(
  {},
  { strict: false, timestamps: true }
);

export default mongoose.model("Bowler", bowlerSchema, "bowlers");