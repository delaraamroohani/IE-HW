import { apiRequest } from "./api.js";
import { validateUrl, validateInterval, validateThreshold } from "./validation.js";
import { showMessage, clearMessage, withLoading } from "./ui.js";

function formatTime(iso) {
  return iso ? new Date(iso).toLocaleString() : "Not checked yet";
}

function urlErrorText(err) {
  if (err.code === "url_limit_reached") return "You already have 20 URLs. Remove one before adding another.";
  if (err.status === 404) return "That URL no longer exists. Refresh the list.";
  if (err.status === 400) return "The server rejected the data. Check the values.";
  return err.message;
}

// Build one list item with DOM methods. textContent (not innerHTML) means
// server-provided strings can never be interpreted as HTML.
function createDetail(label, value) {
  const wrapper = document.createElement("div");
  const dt = document.createElement("dt");
  const dd = document.createElement("dd");
  dt.textContent = label;
  dd.textContent = value;
  wrapper.append(dt, dd);
  return wrapper;
}

export function initUrls({ onChange = () => {} } = {}) {
  const list = document.getElementById("urls-list");
  const listMsg = document.getElementById("urls-message");
  const refreshBtn = document.getElementById("refresh-btn");

  const addForm = document.getElementById("add-url-form");
  const addMsg = document.getElementById("add-url-message");

  const editForm = document.getElementById("edit-url-form");
  const editMsg = document.getElementById("edit-url-message");
  const editTarget = document.getElementById("edit-target");

  let urls = [];
  let editing = null; // the URL object currently being edited

  function render() {
    onChange(urls);
    list.replaceChildren();
    if (urls.length === 0) {
      const empty = document.createElement("li");
      empty.textContent = "No URLs yet. Add one below.";
      list.append(empty);
      return;
    }
    for (const item of urls) list.append(createCard(item));
  }

  function createCard(item) {
    const li = document.createElement("li");
    li.className = `url-card status-${item.status}`;

    const head = document.createElement("div");
    head.className = "card-head";
    const title = document.createElement("strong");
    title.textContent = item.url;
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = item.status;
    head.append(title, badge);

    const details = document.createElement("dl");
    details.append(
      createDetail("Interval", `${item.interval_seconds} s`),
      createDetail("Failure threshold", item.failure_threshold),
      createDetail("Last checked", formatTime(item.last_checked_at)),
      createDetail("Last status code", item.last_status_code ?? "Not checked yet"),
      createDetail("Consecutive failures", item.consecutive_failures),
    );

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEdit(item));

    li.append(head, details, editBtn);
    return li;
  }

  async function load() {
    showMessage(listMsg, "Loading...", "info");
    refreshBtn.disabled = true;
    try {
      urls = await apiRequest("/urls");
      clearMessage(listMsg);
      render();
    } catch (err) {
      showMessage(listMsg, urlErrorText(err), "error");
    } finally {
      refreshBtn.disabled = false;
    }
  }

  function startEdit(item) {
    editing = item;
    clearMessage(editMsg);
    editTarget.textContent = item.url;
    editForm.interval.value = item.interval_seconds;
    editForm.threshold.value = item.failure_threshold;
    editForm.hidden = false;
    editForm.scrollIntoView({ behavior: "smooth" });
  }

  refreshBtn.addEventListener("click", load);

  addForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(addMsg);

    const url = addForm.url.value.trim();
    const interval = addForm.interval.value;
    const threshold = addForm.threshold.value;

    const problem = validateUrl(url) || validateInterval(interval) || validateThreshold(threshold);
    if (problem) return showMessage(addMsg, problem, "error");

    try {
      const created = await withLoading(addForm.querySelector("button"), () =>
        apiRequest("/urls", {
          method: "POST",
          body: {
            url,
            interval_seconds: Number(interval),
            failure_threshold: Number(threshold),
          },
        })
      );
      showMessage(addMsg, `Added ${created.url} (id ${created.id}, status: ${created.status}).`, "success");
      urls.push(created);
      render();
    } catch (err) {
      showMessage(addMsg, urlErrorText(err), "error");
    }
  });

  editForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(editMsg);

    const interval = editForm.interval.value;
    const threshold = editForm.threshold.value;
    const problem = validateInterval(interval) || validateThreshold(threshold);
    if (problem) return showMessage(editMsg, problem, "error");

    // PATCH: send only what actually changed.
    const body = {};
    if (Number(interval) !== editing.interval_seconds) body.interval_seconds = Number(interval);
    if (Number(threshold) !== editing.failure_threshold) body.failure_threshold = Number(threshold);
    if (Object.keys(body).length === 0) {
      return showMessage(editMsg, "Nothing changed.", "info");
    }

    try {
      const updated = await withLoading(editForm.querySelector("button[type=submit]"), () =>
        apiRequest(`/urls/${editing.id}`, { method: "PATCH", body })
      );
      showMessage(editMsg,
        `Saved: ${updated.url} now checks every ${updated.interval_seconds} s with threshold ${updated.failure_threshold}.`,
        "success");
      urls = urls.map((u) => (u.id === updated.id ? updated : u));
      editing = updated;
      render();
    } catch (err) {
      showMessage(editMsg, urlErrorText(err), "error");
    }
  });

  document.getElementById("edit-cancel").addEventListener("click", () => {
    editForm.hidden = true;
    editing = null;
  });

    function reset() {
    urls = [];
    editing = null;
    list.replaceChildren();
    editForm.hidden = true;
    addForm.reset(); // goes back to the default values in the HTML
    clearMessage(listMsg);
    clearMessage(addMsg);
    clearMessage(editMsg);
    onChange([]); // empties the shared dropdown too
  }

  return { load, reset, getUrls: () => urls };
}