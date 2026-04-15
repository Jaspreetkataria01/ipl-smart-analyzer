import express from "express";
import {
  getContactPage,
  submitContactForm
} from "../controllers/contactController.js";

const router = express.Router();

router.get("/contact", getContactPage);
router.post("/contact", submitContactForm);

export default router;