import { apiRequest } from "./api.js";
import { showMessage, clearMessage, withLoading } from "./ui.js";

function alertsErrorText(err) {
  if (err.status === 404) return "That URL was not found. Refresh the URL list.";
  return err.message;
}

function createAlertItem(alert) {
  const li = document.createElement("li");
  li.className = "alert-item";

  const time = document.createElement("strong");
  time.textContent = new Date(alert.created_at).toLocaleString();

  const detail = document.createElement("span");
  detail.textContent =
    `${alert.failure_count} consecutive failures (threshold at that time: ${alert.failure_threshold})`;

  li.append(time, detail);
  return li;
}

export function initAlerts(selector) {
  const button = document.getElementById("alerts-btn");
  const msg = document.getElementById("alerts-message");
  const list = document.getElementById("alerts-list");

  button.addEventListener("click", async () => {
    clearMessage(msg);
    list.replaceChildren();

    const id = selector.getSelectedId();
    if (id === null) return showMessage(msg, "Choose a URL first.", "error");

    try {
      const alerts = await withLoading(button, () => apiRequest(`/urls/${id}/alerts`));
      if (alerts.length === 0) {
        showMessage(msg, "No alerts for this URL.", "info");
        return;
      }
      for (const alert of alerts) list.append(createAlertItem(alert));
    } catch (err) {
      showMessage(msg, alertsErrorText(err), "error");
    }
  });
    return {
    reset() {
      list.replaceChildren();
      clearMessage(msg);
    },
  };
}