const mongoose = require("mongoose");

// One saved copy of a user's skill scores. Recalculating on the same day
// updates that day's snapshot, so the history has at most one point per day.
const skillSnapshotSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    day: {
      type: String, // e.g. "2026-10-14"
      required: true,
    },
    overallScore: {
      type: Number,
      default: 0,
    },
    skills: [
      {
        name: String,
        score: Number,
      },
    ],
    calculatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

skillSnapshotSchema.index({ user: 1, day: 1 }, { unique: true });

module.exports = mongoose.model("SkillSnapshot", skillSnapshotSchema);
