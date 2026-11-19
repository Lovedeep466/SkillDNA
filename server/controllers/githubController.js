const User = require("../models/User");
const GitHubData = require("../models/GitHubData");
const { scanGitHub } = require("../utils/githubScan");

// FETCH & ANALYZE GITHUB DATA
const analyzeGitHub = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user || !user.githubUsername) {
      return res.status(400).json({ message: "GitHub username not set in profile" });
    }

    const username = user.githubUsername.trim();
    const scan = await scanGitHub(username);

    if (scan.totalRepos === 0) {
      return res.status(404).json({ message: "No public repositories found for this username" });
    }

    const githubData = await GitHubData.findOneAndUpdate(
      { user: user._id },
      { user: user._id, username, ...scan, lastSynced: Date.now() },
      { upsert: true, new: true }
    );

    res.status(200).json(githubData);
  } catch (error) {
    console.error(error.message);

    const status = error.response?.status;
    if (status === 404) {
      return res.status(404).json({ message: "GitHub username not found" });
    }
    if (status === 403 || status === 429) {
      return res.status(429).json({
        message:
          "GitHub's request limit was reached. Wait a while and try again, or add a GITHUB_TOKEN to the server .env file.",
      });
    }

    res.status(500).json({ message: "Failed to fetch GitHub data" });
  }
};

// GET SAVED GITHUB DATA (without re-fetching)
const getGitHubData = async (req, res) => {
  try {
    const githubData = await GitHubData.findOne({ user: req.user._id });

    if (!githubData) {
      return res.status(404).json({ message: "No GitHub data found. Please analyze first." });
    }

    res.status(200).json(githubData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { analyzeGitHub, getGitHubData };
