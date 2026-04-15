import express from "express";
import { chatbotReply } from "../controllers/chatbotController.js";
import { requireLogin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/chatbot", requireLogin, chatbotReply);

export default router;