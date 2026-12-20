require("dotenv").config();

const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");

async function createAdmin() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    const fullName = "System Administrator";
    const email = "Likhitha611@gmail.com";
    const password = "12345";

    // Encrypt password
    const passwordHash = await bcrypt.hash(password, 10);

    // Check existing admin
    const [existing] = await connection.execute(
      "SELECT user_id FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      console.log("Admin already exists!");
      return;
    }

    // Insert admin using your actual database columns
    await connection.execute(
      `INSERT INTO users
       (full_name, email, password_hash, role, lab_id, is_active)
       VALUES (?, ?, ?, 'admin', NULL, 1)`,
      [fullName, email, passwordHash]
    );

    console.log("Admin created successfully!");
    console.log("Email:", email);
    console.log("Password:", password);

  } catch (error) {
    console.error("Admin creation failed:", error.message);
  } finally {
    if (connection) await connection.end();
  }
}

createAdmin();