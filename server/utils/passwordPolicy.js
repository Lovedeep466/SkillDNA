// The password rules. Keep these in step with client/src/utils/passwordPolicy.js,
// which shows the same rules to the user while they type.

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 64; // bcrypt only reads the first 72 bytes, so very long passwords add nothing

const rules = [
  { message: `be at least ${PASSWORD_MIN_LENGTH} characters long`, test: (p) => p.length >= PASSWORD_MIN_LENGTH },
  { message: `be no longer than ${PASSWORD_MAX_LENGTH} characters`, test: (p) => p.length <= PASSWORD_MAX_LENGTH },
  { message: "include an uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { message: "include a lowercase letter", test: (p) => /[a-z]/.test(p) },
  { message: "include a number", test: (p) => /\d/.test(p) },
  { message: "include a special character", test: (p) => /[^A-Za-z0-9\s]/.test(p) },
];

// Returns the rules the password breaks, as short phrases. An empty list means the password is fine.
function getPasswordProblems(password) {
  if (typeof password !== "string") return ["be text"];
  return rules.filter((rule) => !rule.test(password)).map((rule) => rule.message);
}

// ["a"] -> "a", ["a", "b"] -> "a and b", ["a", "b", "c"] -> "a, b and c"
function joinList(items) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

module.exports = { getPasswordProblems, joinList };
