const { pool } = require('../config/db');

// GET: Get all equipment
async function getEquipment(req, res) {
    try {
        const { lab_id } = req.query;

        let sql = `
            SELECT e.*, l.lab_name
            FROM equipment e
            JOIN laboratories l
            ON e.lab_id = l.lab_id
        `;

        const params = [];

        if (lab_id) {
            sql += ' WHERE e.lab_id = ?';
            params.push(lab_id);
        }

        sql += ' ORDER BY e.equipment_id ASC';

        const [rows] = await pool.query(sql, params);

        res.json({
            success: true,
            data: rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Unable to retrieve equipment'
        });
    }
}

// POST: Add equipment
async function addEquipment(req, res) {
    try {
        const {
            lab_id,
            equipment_name,
            category,
            brand,
            model,
            configuration,
            quantity,
            working_quantity,
            faulty_quantity,
            status
        } = req.body;

        if (!lab_id || !equipment_name || !equipment_name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Laboratory and equipment name are required'
            });
        }

        const total = Number(quantity ?? 1);
        const working = Number(working_quantity ?? total);
        const faulty = Number(faulty_quantity ?? 0);

        if (
            !Number.isInteger(total) || total < 1 ||
            !Number.isInteger(working) || working < 0 ||
            !Number.isInteger(faulty) || faulty < 0 ||
            working + faulty > total
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid equipment quantities'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO equipment
            (
                lab_id, equipment_name, category,
                brand, model, configuration,
                quantity, working_quantity,
                faulty_quantity, status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                lab_id,
                equipment_name.trim(),
                category || null,
                brand || null,
                model || null,
                configuration || null,
                total,
                working,
                faulty,
                status || 'working'
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Equipment added successfully',
            equipment_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Unable to add equipment'
        });
    }
}

// PUT: Update equipment
async function updateEquipment(req, res) {
    try {
        const { id } = req.params;

        const {
            equipment_name,
            category,
            brand,
            model,
            configuration,
            quantity,
            working_quantity,
            faulty_quantity,
            status
        } = req.body;

        const total = Number(quantity);
        const working = Number(working_quantity);
        const faulty = Number(faulty_quantity);

        if (
            !equipment_name?.trim() ||
            !Number.isInteger(total) || total < 1 ||
            !Number.isInteger(working) || working < 0 ||
            !Number.isInteger(faulty) || faulty < 0 ||
            working + faulty > total
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid equipment details or quantities'
            });
        }

        const [result] = await pool.query(
            `UPDATE equipment SET
                equipment_name = ?,
                category = ?,
                brand = ?,
                model = ?,
                configuration = ?,
                quantity = ?,
                working_quantity = ?,
                faulty_quantity = ?,
                status = ?
             WHERE equipment_id = ?`,
            [
                equipment_name.trim(),
                category || null,
                brand || null,
                model || null,
                configuration || null,
                total,
                working,
                faulty,
                status || 'working',
                id
            ]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                success: false,
                message: 'Equipment not found'
            });
        }

        res.json({
            success: true,
            message: 'Equipment updated successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Unable to update equipment'
        });
    }
}

// DELETE: Delete equipment
async function deleteEquipment(req, res) {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            'DELETE FROM equipment WHERE equipment_id = ?',
            [id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                success: false,
                message: 'Equipment not found'
            });
        }

        res.json({
            success: true,
            message: 'Equipment deleted successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Unable to delete equipment'
        });
    }
}

module.exports = {
    getEquipment,
    addEquipment,
    updateEquipment,
    deleteEquipment
};