export function validateUsername(username) {
  if (username.length < 3 || username.length > 32) {
    return "Username must be 3 to 32 characters.";
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return "Username may only contain letters, digits and underscores.";
  }
  return null;
}

export function validatePassword(password) {
  if (password.length < 8 || password.length > 64) {
    return "Password must be 8 to 64 characters.";
  }
  return null;
}

export function validateUrl(value) {
  if (!/^https?:\/\//.test(value)) return "URL must start with http:// or https://.";
  if (value.length > 2048) return "URL must be at most 2048 characters.";
  return null;
}

// Shared helper: check string is a whole number in range.
function validateIntInRange(raw, min, max, label) {
  if (raw.trim() === "" || !Number.isInteger(Number(raw))) {
    return `${label} must be a whole number.`;
  }
  const n = Number(raw);
  if (n < min || n > max) return `${label} must be between ${min} and ${max}.`;
  return null;
}

export const validateInterval = (raw) => validateIntInRange(raw, 30, 300, "Interval");
export const validateThreshold = (raw) => validateIntInRange(raw, 0, 100, "Failure threshold");