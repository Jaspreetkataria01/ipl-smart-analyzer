import express from "express";
import { getMatchesPage } from "../controllers/matchController.js";

const router = express.Router();

router.get("/matches", getMatchesPage);

export default router;