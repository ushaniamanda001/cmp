// Mirrors the configured Firebase Auth password policy:
// ≥10 chars, lower + upper case, digit, symbol.

export type PolicyCheck = { ok: boolean; reasons: string[] };

const RULES: { label: string; test: (s: string) => boolean }[] = [
  { label: 'at least 10 characters', test: (s) => s.length >= 10 },
  { label: 'a lowercase letter', test: (s) => /[a-z]/.test(s) },
  { label: 'an uppercase letter', test: (s) => /[A-Z]/.test(s) },
  { label: 'a digit', test: (s) => /\d/.test(s) },
  { label: 'a symbol (!@#$…)', test: (s) => /[^A-Za-z0-9]/.test(s) },
];

export const checkPasswordPolicy = (pwd: string): PolicyCheck => {
  const reasons = RULES.filter((r) => !r.test(pwd)).map((r) => r.label);
  return { ok: reasons.length === 0, reasons };
};

export const passwordPolicyHint = 'Must include ' + RULES.map((r) => r.label).join(', ') + '.';
