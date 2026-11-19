const express = require("express");
const router = express.Router();
const { calculateSkills, getSkillScore, getSkillHistory } = require("../controllers/skillController");
const { protect } = require("../middleware/authMiddleware");

router.post("/calculate", protect, calculateSkills);
router.get("/data", protect, getSkillScore);
router.get("/history", protect, getSkillHistory);

module.exports = router;
