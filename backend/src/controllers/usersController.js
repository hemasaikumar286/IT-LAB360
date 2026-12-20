const { pool } = require("../config/db");
const bcrypt = require("bcrypt");

const VALID_ROLES = ["admin", "lab_incharge", "viewer"];

const getUsers = async (req, res) => {
  try {
    const [users] = await pool.query(`
      SELECT
        u.user_id,
        u.full_name AS name,
        u.email,
        u.role,
        u.lab_id,
        l.lab_name,
        u.phone,
        u.is_active AS status,
        u.last_login,
        u.created_at
      FROM users u
      LEFT JOIN laboratories l ON u.lab_id = l.lab_id
      ORDER BY u.user_id DESC
    `);

    res.json({ success: true, data: users });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch users"
    });
  }
};

const addUser = async (req, res) => {
  try {
    const { name, email, password, role, lab_id, phone } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and role are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [existing] = await pool.query(
      "SELECT user_id FROM users WHERE email = ?",
      [normalizedEmail]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already exists"
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await pool.query(
      `INSERT INTO users
       (full_name, email, password_hash, role, lab_id, phone, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [
        name.trim(),
        normalizedEmail,
        passwordHash,
        role,
        lab_id || null,
        phone || null
      ]
    );

    res.status(201).json({
      success: true,
      message: "User created successfully",
      user_id: result.insertId
    });
  } catch (error) {
    console.error("Add user error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to create user"
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, lab_id, phone, status } = req.body;

    if (!name || !email || !role || status === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, email, role and status are required"
      });
    }

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [existing] = await pool.query(
      "SELECT user_id FROM users WHERE user_id = ?",
      [id]
    );

    if (!existing.length) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const [duplicate] = await pool.query(
      "SELECT user_id FROM users WHERE email = ? AND user_id != ?",
      [normalizedEmail, id]
    );

    if (duplicate.length) {
      return res.status(409).json({
        success: false,
        message: "Email already belongs to another user"
      });
    }

    const [target] = await pool.query(
      "SELECT role FROM users WHERE user_id = ?",
      [id]
    );

    if (target[0].role === "admin" && Number(status) === 0) {
      return res.status(400).json({
        success: false,
        message: "The administrator account cannot be deactivated"
      });
    }

    await pool.query(
      `UPDATE users
       SET full_name = ?, email = ?, role = ?, lab_id = ?, phone = ?, is_active = ?
       WHERE user_id = ?`,
      [
        name.trim(),
        normalizedEmail,
        role,
        lab_id || null,
        phone || null,
        Number(status) ? 1 : 0,
        id
      ]
    );

    res.json({
      success: true,
      message: "User updated successfully"
    });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to update user"
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const [users] = await pool.query(
      "SELECT role FROM users WHERE user_id = ?",
      [id]
    );

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (users[0].role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrator accounts cannot be deleted"
      });
    }

    await pool.query(
      "DELETE FROM users WHERE user_id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to delete user"
    });
  }
};

module.exports = {
  getUsers,
  addUser,
  updateUser,
  deleteUser
};