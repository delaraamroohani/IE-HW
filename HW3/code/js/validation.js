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