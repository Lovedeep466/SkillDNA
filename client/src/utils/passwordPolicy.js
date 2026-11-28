// The password rules. Keep these in step with server/utils/passwordPolicy.js,
// which enforces the same rules when an account is created.

export const PASSWORD_MAX_LENGTH = 64;

export const PASSWORD_RULES = [
  { id: "length", label: "8 or more characters", test: (p) => p.length >= 8 },
  { id: "upper", label: "An uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { id: "lower", label: "A lowercase letter", test: (p) => /[a-z]/.test(p) },
  { id: "number", label: "A number", test: (p) => /\d/.test(p) },
  { id: "special", label: "A special character (!@#$)", test: (p) => /[^A-Za-z0-9\s]/.test(p) },
];

export const unmetRules = (password) => PASSWORD_RULES.filter((rule) => !rule.test(password));