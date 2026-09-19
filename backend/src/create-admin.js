require("dotenv").config();

const bcrypt = require("bcryptjs");

const { pool } = require("./config/database");

const createAdmin = async () => {
  try {
    const name = "Prisha Admin";

    const email = "admin@prishaenterprises.com";

    const password = "Admin@12345";

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Insert admin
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
      [name, email, passwordHash, "Super Admin"],
    );

    console.log("✅ Admin created successfully");

    console.log("Admin ID:", result.insertId);

    console.log("Email:", email);
  } catch (error) {
    console.error("❌ Failed to create admin:", error.message);
  } finally {
    await pool.end();
  }
};

createAdmin();
