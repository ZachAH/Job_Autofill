# Job Autofill

A lightweight Chrome extension (Manifest V3) that saves your job application details once and fills them into application forms with a single click — across a wide range of job sites and applicant tracking systems (ATS).

No accounts, no servers, no tracking. Your data lives in your browser.

---

## Why I built it

Applying for jobs means re-typing the same name, email, phone, links, and work-history answers into dozens of slightly-different forms. Each ATS (Greenhouse, Ashby, and many custom/component-based forms) structures its fields differently, so a naive "match by `name` attribute" approach breaks constantly.

This project is a focused exercise in **robust DOM matching**: reliably identifying the right input field across messy, inconsistent, real-world markup — including Shadow DOM, web components, and iframe-embedded forms.

## Features

- **One-click fill** — populate an entire application form from a saved profile.
- **23 mapped fields** — name, contact info, address, social/portfolio links, work history, salary, work authorization, cover letter, and more.
- **Smart field detection** with multiple matching strategies (see below) so it works even when forms don't use standard attributes.
- **ATS-aware** — dedicated handling for Greenhouse and Ashby, plus Zoho Recruit / Crux / Lyte component forms.
- **Shadow DOM & iframe traversal** — finds inputs that simple `querySelectorAll` would miss.
- **Composite values** — derives Full Name from first/last and Current Location from city/state/country when a combined field is requested.
- **Non-destructive by default** — won't overwrite fields you've already filled (toggleable).
- **Synced storage** — your profile follows you across browsers via `chrome.storage.sync`.
- **Privacy-first** — runs entirely client-side; nothing is ever sent anywhere.

## How field matching works

A single matching method isn't enough for real-world forms, so the content script layers several strategies and stops once a field is confidently filled:

1. **ATS-specific selectors** — known IDs for Greenhouse (`#first_name`, `#email`, …) and Ashby form containers.
2. **Web-component attributes** — reads `cx-prop-label` / `label-text` on Crux and Lyte components.
3. **Row/class hints** — vendor-specific wrappers like `.cnl-firstname-row`.
4. **Exact label matching** — matches `<label>`, `<legend>`, and `[class*="label"]` text to fields.
5. **Associated-label inference** — walks `for`/`aria-labelledby`/`aria-label`, wrapping labels, sibling text, and ancestor containers to infer what an input is for.

Each candidate input is validated for visibility and fillability, noise inputs (search bars, login/newsletter fields) are filtered out, and values are written using a native value setter plus dispatched `input`/`change`/`blur` events so React/Vue-style controlled components register the change.

## Tech stack

- **Chrome Extension Manifest V3** — popup action, content script, and `chrome.scripting` injection.
- **Vanilla JavaScript (ES modules)** — no frameworks, no build step.
- **Web APIs** — `chrome.storage.sync`, `chrome.tabs`, `chrome.scripting`, Shadow DOM traversal, `CSS.escape`.
- **HTML/CSS** — clean, responsive popup UI.

## Project structure

```
job-autofill/
├── manifest.json          # MV3 manifest (permissions, content scripts, action)
├── popup/
│   ├── popup.html         # Profile editor + action buttons
│   ├── popup.js           # Loads/saves profile, injects + invokes the filler
│   └── popup.css          # Popup styling
├── content/
│   ├── autofill.js        # Core matching + fill engine (runs in the page)
│   └── field-map.js       # Shared field definitions and default profile
└── icons/                 # Extension icons (16/48/128)
```

## Installation (load unpacked)

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome (or any Chromium-based browser).
3. Enable **Developer mode** (top-right).
4. Click **Load unpacked** and select the project folder.
5. Pin the **Job Autofill** icon to your toolbar.

## Usage

1. Click the extension icon to open the popup.
2. Fill in your details and click **Save Profile** (saved automatically on fill, too).
3. Navigate to a job application page.
4. Click **Fill This Page**.
5. Review the status message listing which fields were filled, then verify before submitting.

Tip: enable **Overwrite fields that already have values** if you want the extension to replace pre-filled content.

## Privacy

Job Autofill stores your profile only in your browser's extension storage and never transmits it. The `<all_urls>` host permission exists solely so the content script can read and fill form fields on whatever application page you're viewing.

## License

MIT — feel free to learn from, fork, and adapt.
