import bcrypt from "bcryptjs";
import User from "../models/User.js";

export const showRegisterPage = (req, res) => {
  res.render("pages/register", {
    title: "Register",
    message: ""
  });
};

export const showLoginPage = (req, res) => {
  res.render("pages/login", {
    title: "Login",
    message: ""
  });
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.render("pages/register", {
        title: "Register",
        message: "All fields are required"
      });
    }

    if (password.length < 6) {
      return res.render("pages/register", {
        title: "Register",
        message: "Password must be at least 6 characters"
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.render("pages/register", {
        title: "Register",
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user"
    });

    res.redirect("/login");
  } catch (error) {
    console.log("REGISTER ERROR:", error.message);
    res.render("pages/register", {
      title: "Register",
      message: "Registration failed"
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.render("pages/login", {
        title: "Login",
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.render("pages/login", {
        title: "Login",
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.render("pages/login", {
        title: "Login",
        message: "Invalid email or password"
      });
    }

    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    res.redirect("/");
  } catch (error) {
    console.log("LOGIN ERROR:", error.message);
    res.render("pages/login", {
      title: "Login",
      message: "Login failed"
    });
  }
};

export const logoutUser = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
};

export const showProfilePage = (req, res) => {
  res.render("pages/profile", {
    title: "Profile",
    user: req.session.user,
    message: ""
  });
};