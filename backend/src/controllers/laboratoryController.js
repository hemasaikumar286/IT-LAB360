const { pool } = require('../config/db');

// GET: Display all laboratories
async function getLaboratories(req, res) {
    try {
        const [labs] = await pool.query(
            `SELECT * FROM laboratories
             ORDER BY lab_id ASC`
        );

        res.json({
            success: true,
            data: labs
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Unable to retrieve laboratories'
        });
    }
}

// POST: Add a new laboratory
async function addLaboratory(req, res) {
    try {
        const { lab_name, lab_code, description, location } = req.body;

        if (!lab_name || !lab_name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Laboratory name is required'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO laboratories
             (lab_name, lab_code, description, location, status)
             VALUES (?, ?, ?, ?, 'active')`,
            [
                lab_name.trim(),
                lab_code || null,
                description || null,
                location || null
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Laboratory added successfully',
            lab_id: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(error.code === 'ER_DUP_ENTRY' ? 409 : 500).json({
            success: false,
            message: error.code === 'ER_DUP_ENTRY'
                ? 'Laboratory code already exists'
                : 'Unable to add laboratory'
        });
    }
}

// PUT: Rename or update laboratory
async function updateLaboratory(req, res) {
    try {
        const { id } = req.params;
        const { lab_name, description, location } = req.body;

        if (!lab_name || !lab_name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Laboratory name is required'
            });
        }

        const [result] = await pool.query(
            `UPDATE laboratories
             SET lab_name = ?,
                 description = ?,
                 location = ?
             WHERE lab_id = ? AND status != 'archived'`,
            [
                lab_name.trim(),
                description || null,
                location || null,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Laboratory not found'
            });
        }

        res.json({
            success: true,
            message: 'Laboratory updated successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Unable to update laboratory'
        });
    }
}

// DELETE: Soft-delete laboratory
async function deleteLaboratory(req, res) {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            `UPDATE laboratories
             SET status = 'inactive'
             WHERE lab_id = ? AND status = 'active'`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Active laboratory not found'
            });
        }

        res.json({
            success: true,
            message: 'Laboratory moved to deleted records'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Unable to delete laboratory'
        });
    }
}

// PATCH: Restore laboratory
async function restoreLaboratory(req, res) {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            `UPDATE laboratories
             SET status = 'active'
             WHERE lab_id = ? AND status = 'inactive'`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Deleted laboratory not found'
            });
        }

        res.json({
            success: true,
            message: 'Laboratory restored successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Unable to restore laboratory'
        });
    }
}

module.exports = {
    getLaboratories,
    addLaboratory,
    updateLaboratory,
    deleteLaboratory,
    restoreLaboratory
};
