const express = require("express");
const router = express.Router();

const {
  getComplaints,
  addComplaint,
  updateComplaint,
  deleteComplaint
} = require("../controllers/complaintsController");

router.get("/", getComplaints);
router.post("/", addComplaint);
router.put("/:id", updateComplaint);
router.delete("/:id", deleteComplaint);

module.exports = router;