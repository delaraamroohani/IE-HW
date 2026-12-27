// Show a message in an element 
// type is "error", "success" or "info"
export function showMessage(el, text, type = "info") {
  el.textContent = text;
  el.className = `message ${type}`;
  el.setAttribute("role", type === "error" ? "alert" : "status");
  el.hidden = false;
}

export function clearMessage(el) {
  el.textContent = "";
  el.hidden = true;
}

// Disable a button while a request is running, and always re-enable it after.
export async function withLoading(button, task) {
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = "Please wait...";
  try {
    return await task();
  } finally {
    button.disabled = false;
    button.textContent = originalText;
  }
}