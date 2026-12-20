require("dotenv").config();

const bcrypt = require("bcrypt");
const { pool } = require("./src/config/db");

async function setAdminPassword() {
  try {
    const password = process.argv[2];

    if (!password || password.length < 8) {
      throw new Error("Provide a password of at least 8 characters.");
    }

    const hash = await bcrypt.hash(password, 12);

    const [result] = await pool.query(
      `UPDATE users
       SET password_hash = ?, is_active = 1
       WHERE email = ? AND role = 'admin'`,
      [hash, "admin@itlab360.local"]
    );

    if (!result.affectedRows) {
      throw new Error("Administrator account not found.");
    }

    console.log("Administrator password updated successfully.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

setAdminPassword();