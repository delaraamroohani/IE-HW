import { apiRequest, setUnauthorizedHandler } from "./api.js";
import { getToken, clearToken } from "./session.js";

const authView = document.getElementById("auth-view");
const dashboardView = document.getElementById("dashboard-view");
const logoutBtn = document.getElementById("logout-btn");

function showLogin() {
  authView.hidden = false;
  dashboardView.hidden = true;
  logoutBtn.hidden = true;
}

function showDashboard() {
  authView.hidden = true;
  dashboardView.hidden = false;
  logoutBtn.hidden = false;
}

setUnauthorizedHandler(showLogin);

logoutBtn.addEventListener("click", () => {
  clearToken();
  showLogin();
});

// For debugging
document.getElementById("test-btn").addEventListener("click", async () => {
  try {
    console.log(await apiRequest("/urls"));
  } catch (err) {
    console.log(err.status, err.code, err.message);
  }
});

getToken() ? showDashboard() : showLogin();