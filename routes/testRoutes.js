import express from "express";
import axios from "axios";

const router = express.Router();

router.get("/api-test", async (req, res) => {
  try {
    const response = await axios.get("https://api.sampleapis.com/futurama/characters");
    res.json(response.data);
  } catch (err) {
    res.send("API Error");
  }
});

export default router;