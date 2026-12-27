import { apiRequest } from "./api.js";
import { showMessage, clearMessage, withLoading } from "./ui.js";

function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

function statsErrorText(err) {
  if (err.status === 404) return "That URL was not found. Refresh the URL list.";
  if (err.status === 400) return "The server rejected the date.";
  return err.message;
}

export function initStatistics(selector) {
  const form = document.getElementById("stats-form");
  const msg = document.getElementById("stats-message");
  const result = document.getElementById("stats-result");
  const title = document.getElementById("stats-title");
  const totalEl = document.getElementById("stats-total");
  const successEl = document.getElementById("stats-success");
  const failedEl = document.getElementById("stats-failed");
  const bar = document.getElementById("stats-bar");
  const barSuccess = document.getElementById("bar-success");
  const barFailed = document.getElementById("bar-failed");
  const legend = document.getElementById("stats-legend");

  form.date.value = todayUtc();

  function showStats(stats) {
    title.textContent = `URL #${stats.url_id} on ${stats.date} (UTC)`;
    totalEl.textContent = stats.total_checks;
    successEl.textContent = stats.successful_checks;
    failedEl.textContent = stats.failed_checks;

    if (stats.total_checks === 0) {
      barSuccess.style.width = "0%";
      barFailed.style.width = "0%";
      bar.setAttribute("aria-label", "No checks on this day");
      legend.textContent = "No checks were recorded on this day.";
    } else {
      const okPct = (stats.successful_checks / stats.total_checks) * 100;
      const failPct = 100 - okPct;
      barSuccess.style.width = `${okPct}%`;
      barFailed.style.width = `${failPct}%`;
      const text = `${okPct.toFixed(1)}% successful, ${failPct.toFixed(1)}% failed`;
      bar.setAttribute("aria-label", text);
      legend.textContent = text;
    }
    result.hidden = false;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(msg);

    const id = selector.getSelectedId();
    const date = form.date.value; // <input type="date"> gives YYYY-MM-DD, or "" if empty

    if (id === null) return showMessage(msg, "Choose a URL first.", "error");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return showMessage(msg, "Choose a valid date.", "error");

    result.hidden = true;
    try {
      const stats = await withLoading(form.querySelector("button"), () =>
        apiRequest(`/urls/${id}/statistics?date=${encodeURIComponent(date)}`)
      );
      showStats(stats);
    } catch (err) {
      showMessage(msg, statsErrorText(err), "error");
    }
  });

  return {
    reset() {
      result.hidden = true;
      clearMessage(msg);
    },
  };
}