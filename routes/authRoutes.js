import express from "express";
import {
  showRegisterPage,
  showLoginPage,
  registerUser,
  loginUser,
  logoutUser,
  showProfilePage
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/register", showRegisterPage);
router.post("/register", registerUser);

router.get("/login", showLoginPage);
router.post("/login", loginUser);

router.get("/logout", logoutUser);

router.get("/profile", requireAuth, showProfilePage);

export default router;