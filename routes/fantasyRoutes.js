import express from "express";
import {
  getFantasyPage,
  saveFantasyTeam,
  getMyFantasyTeams,
  deleteFantasyTeam
} from "../controllers/fantasyController.js";
import { requireLogin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/fantasy", requireLogin, getFantasyPage);
router.post("/fantasy/save", requireLogin, saveFantasyTeam);
router.get("/my-fantasy-teams", requireLogin, getMyFantasyTeams);
router.post("/my-fantasy-teams/delete/:id", requireLogin, deleteFantasyTeam);

export default router;