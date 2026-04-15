import express from "express";
import {
  addFavoritePlayer,
  removeFavoritePlayer,
  getMyFavoritesPage
} from "../controllers/favoriteController.js";
import { requireLogin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/my-favorites", requireLogin, getMyFavoritesPage);
router.post("/favorites/add", requireLogin, addFavoritePlayer);
router.post("/favorites/remove", requireLogin, removeFavoritePlayer);

export default router;