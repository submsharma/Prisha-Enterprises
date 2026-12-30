require("dotenv").config();

const bcrypt = require("bcryptjs");

const { pool } = require("./config/database");

const createAdmin = async () => {
  try {
    const name = process.env.ADMIN_NAME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error("Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in backend/.env");
    }

    if (password.length < 5) {
      throw new Error("ADMIN_PASSWORD must be at least 5 characters long");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await pool.execute(
      `
            INSERT INTO admin_users
            (
                name,
                email,
                password_hash,
                role
            )
            VALUES (?, ?, ?, ?)
            `,
      [name, email, passwordHash, process.env.ADMIN_ROLE?.trim() || "Super Admin"],
    );

    console.log("✅ Admin created successfully");

    console.log("Admin ID:", result.insertId);

    console.log("Email:", email);
  } catch (error) {
    console.error("❌ Failed to create admin:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

createAdmin();
