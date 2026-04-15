import express from "express";
import { getSquadsPage } from "../controllers/squadController.js";

const router = express.Router();

router.get("/squads", getSquadsPage);

export default router;