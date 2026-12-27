import { setUnauthorizedHandler } from "./api.js";
import { getToken, clearToken } from "./session.js";
import { initAuth } from "./auth.js";
import { initUrls } from "./urls.js";

const authView = document.getElementById("auth-view");
const dashboardView = document.getElementById("dashboard-view");
const logoutBtn = document.getElementById("logout-btn");

const urlsModule = initUrls();

function showLogin() {
  authView.hidden = false;
  dashboardView.hidden = true;
  logoutBtn.hidden = true;
}

function showDashboard() {
  authView.hidden = true;
  dashboardView.hidden = false;
  logoutBtn.hidden = false;
  urlsModule.load();
}

setUnauthorizedHandler(showLogin);
initAuth({ onLoggedIn: showDashboard });

logoutBtn.addEventListener("click", () => {
  clearToken();
  showLogin();
});

getToken() ? showDashboard() : showLogin();