const mysql = require("mysql2/promise");
require("dotenv").config();

/**
 * MySQL Connection Pool Configuration
 * All host IP, port, username, password, and database name values
 * are loaded securely from backend/.env (see .env.example).
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "magical_hair_studio",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: "Z",
});

/**
 * Verify MySQL connectivity on server startup (non-fatal warning so
 * developers can inspect exact config errors without silent crashes).
 */
async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log(
      `[DB] Connected to MySQL database "${process.env.DB_NAME || "magical_hair_studio"}" at ${process.env.DB_HOST || "127.0.0.1"}:${process.env.DB_PORT || 3306}`
    );
    conn.release();
    return true;
  } catch (err) {
    console.error("[DB] MySQL connection warning:", err.message);
    console.error("[DB] Check backend/.env (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME) and run schema.sql.");
    return false;
  }
}

module.exports = { pool, testConnection };
