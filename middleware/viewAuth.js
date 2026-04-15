import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const attachUserToViews = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      res.locals.currentUser = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    res.locals.currentUser = user || null;
    next();
  } catch (error) {
    res.locals.currentUser = null;
    next();
  }
};

export const protectView = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.redirect("/login?message=Please login first");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.redirect("/login?message=User not found");
    }

    req.user = user;
    res.locals.currentUser = user;
    next();
  } catch (error) {
    return res.redirect("/login?message=Session expired, please login again");
  }
};

export const adminViewOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }

  return res.redirect("/profile?message=Admin access only");
};