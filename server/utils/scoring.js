const { normalizeSkill } = require("./skills");

// Tune the scoring here. A skill can earn at most 100 points:
//   up to 40 from your own GitHub repositories
//   up to 35 from projects you listed
//   10 if it appears in package.json dependencies (real usage, not just a label)
//   15 if a project lists it AND your code confirms it (a claim that checks out)
const WEIGHTS = {
  perRepo: 12,
  maxFromRepos: 40,
  perProject: 15,
  maxFromProjects: 35,
  dependencyBonus: 10,
  verifiedBonus: 15,
};

const RECENT_DAYS = 90;
const TOP_SKILLS_FOR_OVERALL = 10;

const plural = (count, one, many) => (count === 1 ? one : many);

function calculateSkillScores({ github, projects = [], leetcode }) {
  const map = new Map(); // lowercase name -> entry

  const entryFor = (rawName) => {
    const name = normalizeSkill(rawName);
    if (!name) return null;
    const key = name.toLowerCase();
    if (!map.has(key)) {
      map.set(key, { name, repos: new Set(), legacyRepoCount: 0, fromDependencies: false, projects: new Set() });
    }
    return map.get(key);
  };

  // 1. GitHub
  if (github?.detectedSkills?.length) {
    github.detectedSkills.forEach((item) => {
      const entry = entryFor(item.name);
      if (!entry) return;
      (item.repos || []).forEach((repo) => entry.repos.add(repo));
      if (item.fromDependencies) entry.fromDependencies = true;
    });
  } else if (github?.languages) {
    // Data saved before the improved scan existed. Run "Refresh data" on the GitHub page to upgrade it.
    const languages = github.languages instanceof Map ? Object.fromEntries(github.languages) : github.languages;
    Object.entries(languages).forEach(([lang, count]) => {
      const entry = entryFor(lang);
      if (entry) entry.legacyRepoCount += count;
    });
  }

  // 2. Projects the user listed
  projects.forEach((project) => {
    (project.techStack || []).forEach((tech) => {
      const entry = entryFor(tech);
      if (entry) entry.projects.add(project.name);
    });
  });

  // 3. Git has its own evidence: pushed code and recent activity
  const gitStats = github?.gitStats;
  const gitRepos = gitStats?.activeRepos || 0;
  if (gitRepos > 0) entryFor("Git");

  const skills = [...map.values()].map((entry) => {
    const repoCount = entry.repos.size + entry.legacyRepoCount;
    const projectCount = entry.projects.size;
    const evidence = [];
    let score;

    if (entry.name === "Git" && gitRepos > 0) {
      const lastPush = gitStats.lastPushedAt ? new Date(gitStats.lastPushedAt) : null;
      const recent = lastPush && Date.now() - lastPush.getTime() <= RECENT_DAYS * 24 * 60 * 60 * 1000;
      score = Math.min(gitRepos * 8, 60) + (recent ? 25 : 0) + (projectCount > 0 ? 10 : 0);
      evidence.push(`Pushed code to ${gitRepos} ${plural(gitRepos, "repository", "repositories")} you own`);
      evidence.push(
        recent
          ? `Pushed code in the last ${RECENT_DAYS} days`
          : `Last push was on ${lastPush ? lastPush.toLocaleDateString("en-GB") : "an unknown date"}`
      );
      if (projectCount > 0) evidence.push(`Listed in ${projectCount} ${plural(projectCount, "project", "projects")}`);
    } else {
      score = Math.min(repoCount * WEIGHTS.perRepo, WEIGHTS.maxFromRepos);
      score += Math.min(projectCount * WEIGHTS.perProject, WEIGHTS.maxFromProjects);
      if (entry.fromDependencies) score += WEIGHTS.dependencyBonus;
      if (repoCount > 0 && projectCount > 0) score += WEIGHTS.verifiedBonus;

      if (repoCount > 0) {
        evidence.push(`Found in ${repoCount} ${plural(repoCount, "repository", "repositories")} you own`);
      }
      if (entry.fromDependencies) evidence.push("Confirmed in package.json dependencies");
      if (projectCount > 0) {
        evidence.push(`Listed in ${projectCount} ${plural(projectCount, "project", "projects")}: ${[...entry.projects].join(", ")}`);
      }
      if (repoCount > 0 && projectCount > 0) evidence.push("Listed in a project and confirmed in your code");
      if (repoCount === 0 && projectCount > 0) evidence.push("Not found in your public repositories yet");
    }

    return { name: entry.name, score: Math.min(score, 100), evidence };
  });

  // 4. DSA comes from LeetCode
  if (leetcode && leetcode.totalSolved > 0) {
    const dsaScore = Math.min(
      Math.round(leetcode.easySolved * 0.5 + leetcode.mediumSolved * 1 + leetcode.hardSolved * 2),
      100
    );
    skills.push({
      name: "DSA / Problem Solving",
      score: dsaScore,
      evidence: [
        `Solved ${leetcode.totalSolved} problems on LeetCode`,
        `Easy: ${leetcode.easySolved}, Medium: ${leetcode.mediumSolved}, Hard: ${leetcode.hardSolved}`,
      ],
    });
  }

  skills.sort((a, b) => b.score - a.score);

  // Overall is the average of the top skills, so finding more skills never lowers it.
  const top = skills.slice(0, TOP_SKILLS_FOR_OVERALL);
  const overallScore = top.length ? Math.round(top.reduce((sum, s) => sum + s.score, 0) / top.length) : 0;

  return { skills, overallScore };
}

module.exports = { calculateSkillScores };
