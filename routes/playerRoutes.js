import express from "express";
import { getPlayersPage, getPlayerDetailsPage } from "../controllers/playerController.js";

const router = express.Router();

router.get("/players", getPlayersPage);
router.get("/players/:id", getPlayerDetailsPage);

export default router;