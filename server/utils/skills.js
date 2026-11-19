// Skill names and detection rules.
// The canonical names on the right MUST match the keys in config/roleRequirements.js
// and config/learningResources.js, otherwise Skill Gap and Roadmap will not find them.

const ALIASES = {
  javascript: "JavaScript",
  js: "JavaScript",
  es6: "JavaScript",
  typescript: "TypeScript",
  ts: "TypeScript",
  react: "React",
  reactjs: "React",
  "react.js": "React",
  node: "Node.js",
  nodejs: "Node.js",
  "node.js": "Node.js",
  express: "Express",
  expressjs: "Express",
  "express.js": "Express",
  mongodb: "MongoDB",
  mongo: "MongoDB",
  mongoose: "MongoDB",
  sql: "SQL",
  mysql: "SQL",
  postgres: "SQL",
  postgresql: "SQL",
  sqlite: "SQL",
  html: "HTML",
  html5: "HTML",
  css: "CSS",
  css3: "CSS",
  scss: "CSS",
  sass: "CSS",
  tailwind: "Tailwind CSS",
  tailwindcss: "Tailwind CSS",
  "tailwind css": "Tailwind CSS",
  git: "Git",
  github: "Git",
  java: "Java",
  python: "Python",
  c: "C",
  "c++": "C++",
  cpp: "C++",
  rest: "REST APIs",
  "rest api": "REST APIs",
  "rest apis": "REST APIs",
  "restful api": "REST APIs",
  "restful apis": "REST APIs",
  jwt: "JWT",
  next: "Next.js",
  nextjs: "Next.js",
  "next.js": "Next.js",
  redux: "Redux",
  docker: "Docker",
  dockerfile: "Docker",
  aws: "AWS",
};

// GitHub reports some "languages" that say nothing about a developer's skills.
const IGNORED_LANGUAGES = new Set(["makefile", "batchfile", "roff", "cmake", "procfile"]);

// Package names found in package.json -> skills they prove.
const DEPENDENCY_SKILLS = {
  react: ["React"],
  "react-dom": ["React"],
  "react-router-dom": ["React"],
  next: ["Next.js", "React"],
  redux: ["Redux"],
  "@reduxjs/toolkit": ["Redux"],
  express: ["Express", "Node.js"],
  mongoose: ["MongoDB", "Node.js"],
  mongodb: ["MongoDB", "Node.js"],
  jsonwebtoken: ["JWT", "Node.js"],
  mysql: ["SQL", "Node.js"],
  mysql2: ["SQL", "Node.js"],
  pg: ["SQL", "Node.js"],
  sequelize: ["SQL", "Node.js"],
  sqlite3: ["SQL", "Node.js"],
  nodemon: ["Node.js"],
  tailwindcss: ["Tailwind CSS"],
  "@tailwindcss/vite": ["Tailwind CSS"],
  typescript: ["TypeScript"],
};

function normalizeSkill(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const key = trimmed.toLowerCase();
  if (IGNORED_LANGUAGES.has(key)) return null;
  return ALIASES[key] || trimmed;
}

module.exports = { normalizeSkill, DEPENDENCY_SKILLS };
