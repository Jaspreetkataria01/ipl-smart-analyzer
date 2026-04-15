import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { getLiveIplMatches } from "../utils/liveIplApi.js";

import User from "../models/User.js";
import Player from "../models/Player.js";
import Match from "../models/Match.js";
import { protectView, adminViewOnly } from "../middleware/viewAuth.js";

import {
  currentSeasonTopPlayers,
  currentSeasonUpcomingMatches
} from "../utils/currentSeasonData.js";

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// Home page

router.get("/", async (req, res) => {
  try {
    res.render("pages/home", {
      title: "IPL Smart Analyzer",
      topPlayers: currentSeasonTopPlayers,
      upcomingMatches: currentSeasonUpcomingMatches,
      message: ""
    });
  } catch (error) {
    console.log("Home route error:", error.message);

    res.render("pages/home", {
      title: "IPL Smart Analyzer",
      topPlayers: [],
      upcomingMatches: [],
      message: "Could not load homepage data"
    });
  }
});

// Players list with search/filter/sort/pagination
router.get("/players", async (req, res) => {
  const q = req.query.q || "";
  const team = req.query.team || "";
  const role = req.query.role || "";
  const sort = req.query.sort || "-createdAt";
  const page = Number(req.query.page) || 1;
  const limit = 6;
  const skip = (page - 1) * limit;

  let filter = {};

  if (q) {
    filter.name = { $regex: q, $options: "i" };
  }

  if (team) {
    filter.team = team;
  }

  if (role) {
    filter.role = role;
  }

  const total = await Player.countDocuments(filter);
  const players = await Player.find(filter).sort(sort).skip(skip).limit(limit);
  const teams = await Player.distinct("team");

  res.render("pages/players", {
    title: "Players",
    players,
    teams,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    query: req.query,
    message: req.query.message || "",
  });
});

// Single player details
router.get("/players", async (req, res) => {
  try {
    res.render("pages/players", {
      title: "Players",
      players: currentSeasonTopPlayers,
      currentPage: 1,
      totalPages: 1,
      query: req.query,
      message: ""
    });
  } catch (error) {
    console.log("Players route error:", error.message);

    res.render("pages/players", {
      title: "Players",
      players: [],
      currentPage: 1,
      totalPages: 1,
      query: req.query,
      message: "Could not load players"
    });
  }
});
// Matches list
router.get("/matches", async (req, res) => {
  try {
    res.render("pages/matches", {
      title: "IPL Matches",
      matches: currentSeasonUpcomingMatches,
      currentPage: 1,
      totalPages: 1,
      query: req.query,
      message: ""
    });
  } catch (error) {
    console.log("Matches route error:", error.message);

    res.render("pages/matches", {
      title: "IPL Matches",
      matches: [],
      currentPage: 1,
      totalPages: 1,
      query: req.query,
      message: "Could not load matches"
    });
  }
});

// Register page
router.get("/register", (req, res) => {
  res.render("pages/register", {
    title: "Register",
    message: req.query.message || "",
  });
});

// Login page
router.get("/login", (req, res) => {
  res.render("pages/login", {
    title: "Login",
    message: req.query.message || "",
  });
});

// Register form submit
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.redirect("/register?message=All fields are required");
    }

    if (password.length < 6) {
      return res.redirect("/register?message=Password must be at least 6 characters");
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.redirect("/register?message=User already exists");
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user",
    });

    const token = generateToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.redirect("/profile?message=Registration successful");
  } catch (error) {
    res.redirect("/register?message=Registration failed");
  }
});

// Login form submit
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.redirect("/login?message=Invalid email or password");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.redirect("/login?message=Invalid email or password");
    }

    const token = generateToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.redirect("/profile?message=Login successful");
  } catch (error) {
    res.redirect("/login?message=Login failed");
  }
});

// Logout
router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/?message=Logged out successfully");
});

// Protected profile
router.get("/profile", protectView, async (req, res) => {
  res.render("pages/profile", {
    title: "Profile",
    user: req.user,
    message: req.query.message || "",
  });
});

// Admin add player page
router.get("/admin/players/new", protectView, adminViewOnly, (req, res) => {
  res.render("pages/addPlayer", {
    title: "Add Player",
    message: req.query.message || "",
  });
});

// Admin add player form
router.post("/admin/players", protectView, adminViewOnly, async (req, res) => {
  try {
    await Player.create(req.body);
    res.redirect("/players?message=Player added successfully");
  } catch (error) {
    res.redirect("/admin/players/new?message=Failed to add player");
  }
});

// Admin add match page
router.get("/admin/matches/new", protectView, adminViewOnly, (req, res) => {
  res.render("pages/addMatch", {
    title: "Add Match",
    message: req.query.message || "",
  });
});

// Admin add match form
router.post("/admin/matches", protectView, adminViewOnly, async (req, res) => {
  try {
    await Match.create(req.body);
    res.redirect("/matches?message=Match added successfully");
  } catch (error) {
    res.redirect("/admin/matches/new?message=Failed to add match");
  }
});

export default router;