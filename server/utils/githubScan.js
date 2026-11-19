const axios = require("axios");
const { normalizeSkill, DEPENDENCY_SKILLS } = require("./skills");

const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";

const MAX_REPOS_TO_SCAN = 15; // most recently pushed original repositories
const BATCH_SIZE = 5; // repositories scanned at the same time
const MIN_LANGUAGE_SHARE = 0.02; // ignore languages under 2% of a repository's code
const PACKAGE_JSON_PATHS = [
  "package.json",
  "client/package.json",
  "server/package.json",
  "frontend/package.json",
  "backend/package.json",
];

function apiHeaders() {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "SkillDNA" };
  // Optional: a token raises GitHub's limit from 60 to 5000 requests per hour.
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return headers;
}

// Languages used in one repository. Falls back to the main language if GitHub refuses.
async function fetchLanguages(repo) {
  const fallback = repo.language ? [repo.language] : [];
  try {
    const { data } = await axios.get(`${API}/repos/${repo.owner.login}/${repo.name}/languages`, {
      headers: apiHeaders(),
      timeout: 8000,
    });
    const total = Object.values(data).reduce((sum, bytes) => sum + bytes, 0);
    if (!total) return fallback;
    return Object.entries(data)
      .filter(([, bytes]) => bytes / total >= MIN_LANGUAGE_SHARE)
      .map(([name]) => name);
  } catch {
    return fallback;
  }
}

// Package names a repository depends on, read from its package.json files.
// raw.githubusercontent.com does not use up the GitHub API request limit.
async function fetchDependencies(repo) {
  const branch = repo.default_branch || "main";
  const results = await Promise.allSettled(
    PACKAGE_JSON_PATHS.map(async (path) => {
      const { data } = await axios.get(
        `${RAW}/${repo.owner.login}/${encodeURIComponent(repo.name)}/${branch}/${path}`,
        { timeout: 8000, responseType: "text", transformResponse: (body) => body }
      );
      const pkg = JSON.parse(data);
      return Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    })
  );

  const deps = new Set();
  results.forEach((result) => {
    if (result.status === "fulfilled") result.value.forEach((dep) => deps.add(dep));
  });
  return deps;
}

function skillsFromDependencies(deps) {
  const skills = new Set();
  if (deps.size > 0) skills.add("JavaScript");
  deps.forEach((dep) => (DEPENDENCY_SKILLS[dep] || []).forEach((skill) => skills.add(skill)));
  return skills;
}

// Reads a user's public repositories and works out which technologies they really use.
// Forks and empty repositories are ignored, so they never count as the user's own work.
async function scanGitHub(username) {
  const { data: repos } = await axios.get(`${API}/users/${encodeURIComponent(username)}/repos`, {
    params: { per_page: 100, sort: "pushed" },
    headers: apiHeaders(),
    timeout: 10000,
  });

  const originals = repos.filter((repo) => !repo.fork);
  const withCode = originals.filter((repo) => repo.size > 0);
  const toScan = withCode.slice(0, MAX_REPOS_TO_SCAN);
  const notScanned = withCode.slice(MAX_REPOS_TO_SCAN);

  const detected = new Map(); // lowercase name -> { name, repos:Set, fromDependencies }
  const languages = {};

  const record = (rawName, repoName, fromDependencies = false) => {
    const name = normalizeSkill(rawName);
    if (!name) return;
    const key = name.toLowerCase();
    if (!detected.has(key)) detected.set(key, { name, repos: new Set(), fromDependencies: false });
    const entry = detected.get(key);
    entry.repos.add(repoName);
    if (fromDependencies) entry.fromDependencies = true;
  };

  for (let i = 0; i < toScan.length; i += BATCH_SIZE) {
    const batch = toScan.slice(i, i + BATCH_SIZE);
    const scanned = await Promise.all(
      batch.map(async (repo) => {
        const [repoLanguages, deps] = await Promise.all([fetchLanguages(repo), fetchDependencies(repo)]);
        return { repo, repoLanguages, depSkills: skillsFromDependencies(deps) };
      })
    );

    scanned.forEach(({ repo, repoLanguages, depSkills }) => {
      repoLanguages.forEach((lang) => {
        if (!normalizeSkill(lang)) return;
        languages[lang] = (languages[lang] || 0) + 1;
        record(lang, repo.name);
      });
      depSkills.forEach((skill) => record(skill, repo.name, true));
    });
  }

  notScanned.forEach((repo) => {
    if (!repo.language || !normalizeSkill(repo.language)) return;
    languages[repo.language] = (languages[repo.language] || 0) + 1;
    record(repo.language, repo.name);
  });

  const lastPushedAt = originals.reduce((latest, repo) => {
    const pushed = repo.pushed_at ? new Date(repo.pushed_at) : null;
    return pushed && (!latest || pushed > latest) ? pushed : latest;
  }, null);

  return {
    totalRepos: repos.length,
    totalStars: repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0),
    languages,
    repositories: repos.map((repo) => ({
      name: repo.name,
      description: repo.description || "",
      language: repo.language || "Unknown",
      stars: repo.stargazers_count || 0,
      url: repo.html_url,
      updatedAt: repo.updated_at,
      isFork: repo.fork,
    })),
    detectedSkills: [...detected.values()].map((entry) => ({
      name: entry.name,
      repos: [...entry.repos],
      fromDependencies: entry.fromDependencies,
    })),
    gitStats: {
      ownRepos: originals.length,
      activeRepos: withCode.length,
      lastPushedAt,
    },
  };
}

module.exports = { scanGitHub };
