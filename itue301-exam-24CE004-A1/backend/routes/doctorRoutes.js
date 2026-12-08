
const express = require("express");
const router = express.Router();

const {
  getDoctors,
  updateAvailability
} = require("../controllers/doctorController");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

router.get("/", getDoctors);

router.patch(
  "/:id",
  authGuard,
  authorize("doctor"),
  updateAvailability
);

module.exports = router;
