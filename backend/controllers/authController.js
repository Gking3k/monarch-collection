const bcrypt = require("bcrypt");

const pool = require("../config/db");
const userModel = require("../models/userModel");
const generateToken = require("../utils/generateToken");

async function register(req, res) {
  try {

    const name =
      req.body.name?.trim();

    const email =
      req.body.email
        ?.trim()
        .toLowerCase();

    const password  = req.body.password;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters"
      });
    }

    const existingUser = await userModel.findUserByEmail(email);

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.createUser(
      name,
      email,
      hashedPassword
    );

    const token = generateToken(user);

    res.status(201).json({
      message: "Account created successfully",
      user,
      token
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create account"
    });
  }
}

async function login(req, res) {
  try {
    const email =
      req.body.email
        ?.trim()
        .toLowerCase();

    const {
      password,
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const user = await userModel.findUserByEmail(email);

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at
    };

    const token = generateToken(safeUser);

    res.json({
      message: "Login successful",
      user: safeUser,
      token
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to log in"
    });
  }
}

async function setupAdmin(req, res) {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    // Check whether an administrator already exists.
    const adminResult = await pool.query(
      `
        SELECT id
        FROM users
        WHERE role = 'admin'
        LIMIT 1
      `
    );

    if (adminResult.rows.length > 0) {
      return res.status(403).json({
        message:
          "Administrator setup has already been completed.",
      });
    }

    // Make sure this email isn't already being used.
    const existingUser =
      await userModel.findUserByEmail(email);

    if (existingUser) {
      return res.status(409).json({
        message:
          "An account with this email already exists.",
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    // Explicitly create the first account as an administrator.
    const user =
      await userModel.createUser(
        name,
        email,
        hashedPassword,
        "admin"
      );

    const token = generateToken(user);

    res.status(201).json({
      message:
        "Administrator account created successfully.",
      user,
      token,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Failed to create administrator account.",
    });
  }
}

module.exports = {
  register,
  login,
  setupAdmin,
};