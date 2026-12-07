const form = document.querySelector("form");
const save = form.querySelector("button");
const status = form.querySelector("output");
const keys = Object.keys(defaultMarkers);

async function loadOptions() {
  try {
    const stored = await chrome.storage.local.get(defaultMarkers);
    for (const key of keys) document.getElementById(key).value = stored[key];
    save.disabled = false;
  } catch (error) {
    status.textContent = "Could not load settings. " + error.message;
  }
}

form.addEventListener("input", () => { status.textContent = ""; });
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const settings = {};
  for (const key of keys) {
    const field = document.getElementById(key);
    // Chrome collapses whitespace in document.title.
    field.value = field.value.trim().replace(/\s+/gu, " ");
    settings[key] = field.value;
  }
  try {
    await chrome.storage.local.set(settings);
    status.textContent = "Saved for this profile.";
  } catch (error) {
    status.textContent = "Could not save settings. " + error.message;
  }
});

loadOptions();
