import { apiRequest, ApiError } from "./api.js";
import { setToken } from "./session.js";
import { validateUsername, validatePassword } from "./validation.js";
import { showMessage, clearMessage, withLoading } from "./ui.js";

function registerErrorText(err) {
  if (err.status === 409) return "That username is already taken.";
  if (err.status === 400) return "The server rejected the data. Check username and password.";
  return err.message;
}

function loginErrorText(err) {
  if (err.status === 401) return "Wrong username or password.";
  return err.message;
}

export function initAuth({ onLoggedIn }) {
  const registerForm = document.getElementById("register-form");
  const loginForm = document.getElementById("login-form");
  const registerMsg = document.getElementById("register-message");
  const loginMsg = document.getElementById("login-message");

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault(); // stop the browser from reloading the page
    clearMessage(registerMsg);

    const username = registerForm.username.value.trim();
    const password = registerForm.password.value;

    const problem = validateUsername(username) || validatePassword(password);
    if (problem) {
      showMessage(registerMsg, problem, "error");
      return;
    }

    const button = registerForm.querySelector("button");
    try {
      const user = await withLoading(button, () =>
        apiRequest("/users", { method: "POST", body: { username, password }, auth: false })
      );
      showMessage(registerMsg,
        `Account created: ${user.username} (id ${user.id}). You can log in now.`, "success");
      registerForm.reset();
    } catch (err) {
      showMessage(registerMsg, registerErrorText(err), "error");
    }
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(loginMsg);

    const username = loginForm.username.value.trim();
    const password = loginForm.password.value;

    if (!username || !password) {
      showMessage(loginMsg, "Enter both username and password.", "error");
      return;
    }

    const button = loginForm.querySelector("button");
    try {
      const result = await withLoading(button, () =>
        apiRequest("/login", { method: "POST", body: { username, password }, auth: false })
      );
      setToken(result.access_token);
      loginForm.reset();
      onLoggedIn();
    } catch (err) {
      showMessage(loginMsg, loginErrorText(err), "error");
    }
  });
}