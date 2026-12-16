const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { pool } = require("../config/database");

const login = async (req, res) => {
  console.log("Admin login request received:", req);
  try {
    const { email: submittedEmail, password } = req.body || {};
    const email =
      typeof submittedEmail === "string"
        ? submittedEmail.trim().toLowerCase()
        : "";

    // Validate request
    if (!email || typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find admin
    const [admins] = await pool.execute(
      `
        SELECT
          id,
          name,
          email,
          password_hash,
          role,
          status
        FROM admin_users
        WHERE email = ?
        LIMIT 1
      `,
      [email]
    );

    if (admins.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const admin = admins[0];

    // Check account status
    if (!admin.status) {
      return res.status(403).json({
        success: false,
        message: "Your admin account is inactive",
      });
    }

    // Verify password
    const passwordMatched = await bcrypt.compare(
      password,
      admin.password_hash
    );

    if (!passwordMatched) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Create JWT
    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      }
    );

    // Update last login
    await pool.execute(
      `
        UPDATE admin_users
        SET last_login = NOW()
        WHERE id = ?
      `,
      [admin.id]
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

// IMPORTANT: Export login
module.exports = {
  login,
};