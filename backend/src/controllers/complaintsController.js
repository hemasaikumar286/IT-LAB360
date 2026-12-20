const { pool } = require("../config/db");

// GET all complaints
async function getComplaints(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT
        c.*,
        l.lab_name,
        e.equipment_name
      FROM complaints c
      JOIN laboratories l ON c.lab_id = l.lab_id
      LEFT JOIN equipment e ON c.equipment_id = e.equipment_id
      ORDER BY c.complaint_id DESC
    `);

    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to retrieve complaints"
    });
  }
}

// ADD complaint
async function addComplaint(req, res) {
  try {
    const {
      lab_id,
      equipment_id,
      complaint_title,
      description,
      priority,
      reported_by
    } = req.body;

    if (!lab_id || !complaint_title?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Laboratory, title and description are required"
      });
    }

    const [result] = await pool.query(
      `INSERT INTO complaints
      (lab_id, equipment_id, complaint_title,
       description, priority, status, reported_by)
      VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
      [
        lab_id,
        equipment_id || null,
        complaint_title.trim(),
        description.trim(),
        priority || "medium",
        reported_by || "Administrator"
      ]
    );

    res.status(201).json({
      success: true,
      message: "Complaint registered successfully",
      complaint_id: result.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to register complaint"
    });
  }
}

// UPDATE complaint
async function updateComplaint(req, res) {
  try {
    const { id } = req.params;
    const {
      complaint_title,
      description,
      priority,
      status
    } = req.body;

    const [result] = await pool.query(
      `UPDATE complaints
       SET complaint_title = ?,
           description = ?,
           priority = ?,
           status = ?
       WHERE complaint_id = ?`,
      [complaint_title, description, priority, status, id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    res.json({
      success: true,
      message: "Complaint updated successfully"
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to update complaint"
    });
  }
}

// DELETE complaint
async function deleteComplaint(req, res) {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM complaints WHERE complaint_id = ?",
      [id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    res.json({
      success: true,
      message: "Complaint deleted successfully"
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to delete complaint"
    });
  }
}

module.exports = {
  getComplaints,
  addComplaint,
  updateComplaint,
  deleteComplaint
};