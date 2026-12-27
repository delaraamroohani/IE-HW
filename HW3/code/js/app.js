import { setUnauthorizedHandler } from "./api.js";
import { getToken, clearToken } from "./session.js";
import { initAuth } from "./auth.js";
import { initUrls } from "./urls.js";
import { initUrlSelector } from "./url-selector.js";
import { initStatistics } from "./statistics.js";
import { initAlerts } from "./alerts.js";

const authView = document.getElementById("auth-view");
const dashboardView = document.getElementById("dashboard-view");
const logoutBtn = document.getElementById("logout-btn");

const selector = initUrlSelector();
const urlsModule = initUrls({ onChange: selector.setUrls });
const statistics = initStatistics(selector);
const alerts = initAlerts(selector);

function clearDetails() {
  statistics.reset();
  alerts.reset();
}

// Results belong to one URL, so hide them when another URL is chosen.
selector.onSelect(clearDetails);

function showLogin() {
  authView.hidden = false;
  dashboardView.hidden = true;
  logoutBtn.hidden = true;
  urlsModule.reset(); // never leave one user's data in the page
  clearDetails();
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