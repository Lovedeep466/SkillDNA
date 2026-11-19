const GitHubData = require("../models/GitHubData");
const LeetCodeData = require("../models/LeetCodeData");
const Project = require("../models/Project");
const SkillScore = require("../models/SkillScore");
const SkillSnapshot = require("../models/SkillSnapshot");
const { calculateSkillScores } = require("../utils/scoring");

const MAX_HISTORY_POINTS = 90;

// Saves today's scores to the history. A failure here must never break the calculation.
async function saveSnapshot(userId, skills, overallScore) {
  try {
    const day = new Date().toISOString().slice(0, 10);
    await SkillSnapshot.findOneAndUpdate(
      { user: userId, day },
      {
        user: userId,
        day,
        overallScore,
        skills: skills.map(({ name, score }) => ({ name, score })),
        calculatedAt: Date.now(),
      },
      { upsert: true, new: true }
    );
  } catch (error) {
    console.error("Could not save skill snapshot:", error.message);
  }
}

// CALCULATE SKILLS
const calculateSkills = async (req, res) => {
  try {
    const userId = req.user._id;

    const [github, leetcode, projects] = await Promise.all([
      GitHubData.findOne({ user: userId }),
      LeetCodeData.findOne({ user: userId }),
      Project.find({ user: userId }),
    ]);

    const { skills, overallScore } = calculateSkillScores({ github, projects, leetcode });

    const skillScore = await SkillScore.findOneAndUpdate(
      { user: userId },
      { user: userId, skills, overallScore, lastCalculated: Date.now() },
      { upsert: true, new: true }
    );

    await saveSnapshot(userId, skills, overallScore);

    res.status(200).json(skillScore);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to calculate skills" });
  }
};

// GET SAVED SKILL SCORE
const getSkillScore = async (req, res) => {
  try {
    const skillScore = await SkillScore.findOne({ user: req.user._id });

    if (!skillScore) {
      return res.status(404).json({ message: "No skill data found. Please calculate first." });
    }

    res.status(200).json(skillScore);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET SKILL HISTORY (oldest first, so charts can draw it left to right)
const getSkillHistory = async (req, res) => {
  try {
    const snapshots = await SkillSnapshot.find({ user: req.user._id })
      .sort({ calculatedAt: -1 })
      .limit(MAX_HISTORY_POINTS)
      .lean();

    res.status(200).json(snapshots.reverse());
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { calculateSkills, getSkillScore, getSkillHistory };
