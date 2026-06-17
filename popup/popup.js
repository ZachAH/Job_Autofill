import { DEFAULT_PROFILE, FIELD_DEFINITIONS } from "../content/field-map.js";

const STORAGE_KEY = "profile";

const form = document.getElementById("profile-form");
const fillBtn = document.getElementById("fill-btn");
const saveBtn = document.getElementById("save-btn");
const statusEl = document.getElementById("status");
const overwriteExistingEl = document.getElementById("overwrite-existing");

function setStatus(message, type = "") {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`.trim();
}

function buildForm(profile) {
  form.innerHTML = "";

  for (const definition of FIELD_DEFINITIONS) {
    const wrapper = document.createElement("div");
    wrapper.className = "field";

    const label = document.createElement("label");
    label.setAttribute("for", definition.key);
    label.textContent = definition.label;

    const isLongText = definition.key === "coverLetter";
    const input = document.createElement(isLongText ? "textarea" : "input");
    input.id = definition.key;
    input.name = definition.key;
    input.value = profile[definition.key] || "";
    input.placeholder = definition.label;

    wrapper.append(label, input);
    form.append(wrapper);
  }
}

function readProfileFromForm() {
  const profile = { ...DEFAULT_PROFILE };

  for (const definition of FIELD_DEFINITIONS) {
    const input = form.elements.namedItem(definition.key);
    if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) {
      profile[definition.key] = input.value.trim();
    }
  }

  return profile;
}

async function loadProfile() {
  const stored = await chrome.storage.sync.get(STORAGE_KEY);
  return { ...DEFAULT_PROFILE, ...(stored[STORAGE_KEY] || {}) };
}

async function saveProfile(profile) {
  await chrome.storage.sync.set({ [STORAGE_KEY]: profile });
}

async function init() {
  const profile = await loadProfile();
  buildForm(profile);
}

async function handleSave() {
  const profile = readProfileFromForm();
  await saveProfile(profile);
  setStatus("Profile saved.", "success");
}

function mergeResponses(results) {
  const filled = [];
  const filledKeys = new Set();

  for (const result of results) {
    if (!result) {
      continue;
    }

    for (const item of result.filled || []) {
      if (filledKeys.has(item.key)) {
        continue;
      }

      filledKeys.add(item.key);
      filled.push(item);
    }
  }

  return { filled };
}

async function ensureAutofillLoaded(tabId) {
  await chrome.scripting.executeScript({
    target: { tabId, allFrames: true },
    files: ["content/autofill.js"],
  });
}

async function fillActiveTab(tabId, profile, options) {
  await ensureAutofillLoaded(tabId);

  const results = await chrome.scripting.executeScript({
    target: { tabId, allFrames: true },
    func: (profileArg, optionsArg) => {
      if (typeof window.__jobAutofillFill !== "function") {
        return { filled: [], skipped: [] };
      }

      return window.__jobAutofillFill(profileArg, optionsArg);
    },
    args: [profile, options],
  });

  return mergeResponses(results.map(({ result }) => result));
}

async function handleFill() {
  setStatus("Filling form...");

  const profile = readProfileFromForm();
  await saveProfile(profile);

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    setStatus("No active tab found.", "error");
    return;
  }

  if (tab.url?.startsWith("chrome://") || tab.url?.startsWith("chrome-extension://")) {
    setStatus("Open a job application page first.", "error");
    return;
  }

  try {
    const response = await fillActiveTab(tab.id, profile, {
      overwriteExisting: overwriteExistingEl.checked,
    });

    const filledCount = response.filled.length;
    if (filledCount === 0) {
      setStatus(
        "No matching fields found. Scroll to the application form, refresh the page, and try again.",
        "error"
      );
      return;
    }

    const filledLabels = response.filled.map((item) => item.label).join(", ");
    setStatus(`Filled ${filledCount} field${filledCount === 1 ? "" : "s"}: ${filledLabels}.`, "success");
  } catch (_error) {
    setStatus("Refresh the application page, then try again.", "error");
  }
}

fillBtn.addEventListener("click", handleFill);
saveBtn.addEventListener("click", handleSave);

init();
