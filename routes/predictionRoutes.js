import express from "express";
import {
  getPredictionPage,
  getPredictionDetailsPage
} from "../controllers/predictionController.js";
import { requireLogin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/predictions", requireLogin, getPredictionPage);
router.get("/prediction/:id", requireLogin, getPredictionDetailsPage);

export default router;