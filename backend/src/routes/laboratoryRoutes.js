const express = require('express');

const router = express.Router();

const {
    getLaboratories,
    addLaboratory,
    updateLaboratory,
    deleteLaboratory,
    restoreLaboratory
} = require('../controllers/laboratoryController');

router.get('/', getLaboratories);

router.post('/', addLaboratory);

router.put('/:id', updateLaboratory);

router.delete('/:id', deleteLaboratory);

router.patch('/:id/restore', restoreLaboratory);

module.exports = router;
