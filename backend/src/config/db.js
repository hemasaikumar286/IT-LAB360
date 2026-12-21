const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 4000),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "itlab360",

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  ssl: {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true
  }
});

async function testConnection() {
  let connection;

  try {
    connection = await pool.getConnection();

    console.log("TiDB Cloud Connected Successfully!");

    const [rows] = await connection.query(
      "SELECT DATABASE() AS database_name"
    );

    console.log("Database:", rows[0].database_name);
  } catch (error) {
    console.error("TiDB Connection Failed:", error.message);
    throw error;
  } finally {
    if (connection) connection.release();
  }
}

module.exports = { pool, testConnection };