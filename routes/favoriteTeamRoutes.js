import express from "express";
import {
  addFavoriteTeam,
  removeFavoriteTeam,
  getMyFavoriteTeamsPage,
  getFavoriteTeamDetailsPage
} from "../controllers/favoriteTeamController.js";
import { requireLogin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/my-favorite-teams", requireLogin, getMyFavoriteTeamsPage);
router.get("/my-favorite-teams/:teamCode", requireLogin, getFavoriteTeamDetailsPage);
router.post("/favorite-teams/add", requireLogin, addFavoriteTeam);
router.post("/favorite-teams/remove", requireLogin, removeFavoriteTeam);

export default router;