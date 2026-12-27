// A dropdown shared by the statistics and alerts sections.
export function initUrlSelector() {
  const select = document.getElementById("detail-url");

  // Called whenever the URL list changes. Keeps the user's selection if possible.
  function setUrls(urls) {
    const previous = select.value;
    select.replaceChildren();

    if (urls.length === 0) {
      const option = document.createElement("option");
      option.textContent = "No URLs available";
      option.value = "";
      select.append(option);
      return;
    }

    for (const item of urls) {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = `#${item.id}  ${item.url}`;
      select.append(option);
    }
    if ([...select.options].some((o) => o.value === previous)) {
      select.value = previous;
    }
  }

  function getSelectedId() {
    return select.value ? Number(select.value) : null;
  }

  function onSelect(handler) {
    select.addEventListener("change", handler);
  }

  return { setUrls, getSelectedId, onSelect };
}