(() => {
  const FILLED_ATTR = "data-job-autofill-filled";

  const FIELD_DEFINITIONS = [
    { key: "firstName", label: "First Name", labels: ["first name", "given name", "fname"] },
    { key: "lastName", label: "Last Name", labels: ["last name", "surname", "family name", "lname"] },
    { key: "fullName", label: "Full Name", labels: ["full name", "your name", "name"] },
    { key: "email", label: "Email", labels: ["email", "email address"] },
    { key: "phone", label: "Phone", labels: ["phone", "mobile", "cell", "telephone", "contact number"] },
    { key: "address", label: "Street Address", labels: ["street address", "address line 1", "address", "street"] },
    { key: "city", label: "City", labels: ["city", "town", "locality"] },
    { key: "state", label: "State / Province", labels: ["state/province", "state or province", "state", "province", "region"] },
    { key: "zipCode", label: "ZIP / Postal Code", labels: ["zip", "postal code", "postcode", "zip code"] },
    { key: "country", label: "Country", labels: ["country"] },
    { key: "linkedIn", label: "LinkedIn URL", labels: ["linkedin", "linkedin profile", "linkedin url"] },
    { key: "portfolio", label: "Portfolio / Website", labels: ["portfolio", "website", "personal website", "personal site"] },
    { key: "github", label: "GitHub URL", labels: ["github", "github profile"] },
    { key: "currentTitle", label: "Current Job Title", labels: ["current title", "job title", "current job title", "title"] },
    { key: "currentCompany", label: "Current Company", labels: ["current company", "company", "employer", "organization"] },
    { key: "currentLocation", label: "Current Location", labels: ["current location", "location"] },
    { key: "yearsExperience", label: "Years of Experience", labels: ["years of experience", "years experience"] },
    { key: "salary", label: "Salary Expectation", labels: ["salary", "compensation", "desired pay", "pay expectation"] },
    { key: "startDate", label: "Earliest Start Date", labels: ["start date", "available date", "earliest start"] },
    { key: "workAuthorization", label: "Work Authorization", labels: ["work authorization", "authorized to work", "eligible to work"] },
    { key: "requiresSponsorship", label: "Requires Sponsorship", labels: ["sponsorship", "visa sponsorship", "require sponsorship"] },
    { key: "howDidYouHear", label: "How Did You Hear About Us", labels: ["how did you hear", "referral source", "heard about"] },
    { key: "coverLetter", label: "Cover Letter", labels: ["cover letter", "additional information", "additional info", "why interested"] },
  ];

  function normalize(text) {
    return (text || "")
      .toLowerCase()
      .replace(/\*/g, "")
      .replace(/[^\w\s/()-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function composeFullName(profile) {
    if (profile.fullName?.trim()) {
      return profile.fullName.trim();
    }

    return [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim();
  }

  function composeCurrentLocation(profile) {
    if (profile.currentLocation?.trim()) {
      return profile.currentLocation.trim();
    }

    return [profile.city, profile.state, profile.country].filter(Boolean).join(", ").trim();
  }

  function getProfileValue(profile, key) {
    if (key === "fullName") {
      return composeFullName(profile);
    }

    if (key === "currentLocation") {
      return composeCurrentLocation(profile);
    }

    return profile[key] || "";
  }

  function queryDeep(root, selector) {
    const results = [];

    function walk(node) {
      if (!node) {
        return;
      }

      if (node.querySelectorAll) {
        results.push(...node.querySelectorAll(selector));
      }

      if (node.shadowRoot) {
        walk(node.shadowRoot);
      }

      if (node.children) {
        Array.from(node.children).forEach(walk);
      }
    }

    walk(root);
    return results;
  }

  function isVisible(element) {
    if (!(element instanceof HTMLElement)) {
      return false;
    }

    const style = window.getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
      return false;
    }

    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function isFillableInput(element) {
    if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) {
      return false;
    }

    if (element.disabled || element.readOnly) {
      return false;
    }

    if (element instanceof HTMLInputElement) {
      const type = (element.type || "text").toLowerCase();
      return !["hidden", "submit", "button", "reset", "file", "checkbox", "radio", "search"].includes(type);
    }

    return true;
  }

  function shouldSkipElement(element, overwriteExisting) {
    if (!isFillableInput(element)) {
      return true;
    }

    if (!overwriteExisting && element.value?.trim()) {
      return true;
    }

    return false;
  }

  function setNativeValue(element, value) {
    element.focus();

    const prototype =
      element instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;

    const currentDescriptor = Object.getOwnPropertyDescriptor(prototype, "value");
    const currentSetter = currentDescriptor?.set;
    const prototypeSetter = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(element),
      "value"
    )?.set;

    if (prototypeSetter && prototypeSetter !== currentSetter) {
      prototypeSetter.call(element, value);
    } else if (currentSetter) {
      currentSetter.call(element, value);
    } else {
      element.value = value;
    }

    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
    element.dispatchEvent(new Event("blur", { bubbles: true }));

    if (typeof InputEvent === "function") {
      element.dispatchEvent(
        new InputEvent("input", {
          bubbles: true,
          inputType: "insertText",
          data: value,
        })
      );
    }

    const lyteInput = element.closest("lyte-input");
    if (lyteInput) {
      lyteInput.dispatchEvent(new Event("input", { bubbles: true }));
      lyteInput.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function isLikelyNoiseInput(element) {
    const signature = normalize(
      [
        element.name,
        element.id,
        element.placeholder,
        element.getAttribute("aria-label"),
        getLabelForInput(element),
      ].join(" ")
    );

    return (
      /\b(search|subscribe|newsletter|sign in|login|query)\b/.test(signature) &&
      !/\b(application|candidate|resume|cover letter)\b/.test(signature)
    );
  }

  function getLabelForInput(element) {
    const pieces = [];

    if (element.id) {
      queryDeep(document, `label[for="${CSS.escape(element.id)}"]`).forEach((label) => {
        pieces.push(label.textContent);
      });
    }

    const wrappedLabel = element.closest("label");
    if (wrappedLabel) {
      pieces.push(wrappedLabel.textContent);
    }

    const labelledBy = element.getAttribute("aria-labelledby");
    if (labelledBy) {
      labelledBy.split(/\s+/).forEach((id) => {
        const node = document.getElementById(id);
        if (node) {
          pieces.push(node.textContent);
        }
      });
    }

    const ariaLabel = element.getAttribute("aria-label");
    if (ariaLabel) {
      pieces.push(ariaLabel);
    }

    const componentLabel = getComponentLabel(element);
    if (componentLabel) {
      pieces.push(componentLabel);
    }

    let sibling = element.previousElementSibling;
    for (let i = 0; sibling && i < 3; i += 1) {
      if (/label|legend|field|title|text/i.test(sibling.className) || sibling.tagName === "LABEL") {
        pieces.push(sibling.textContent);
      }
      sibling = sibling.previousElementSibling;
    }

    let parent = element.parentElement;
    for (let depth = 0; parent && depth < 8; depth += 1) {
      const directLabel = parent.querySelector(
        ":scope > label, :scope > legend, :scope > [class*='label' i], :scope > [class*='Label']"
      );

      if (directLabel && !directLabel.contains(element)) {
        pieces.push(directLabel.textContent);
      }

      parent = parent.parentElement;
    }

    return normalize(pieces.join(" "));
  }

  function pickPrimaryInput(container) {
    if (!container) {
      return null;
    }

    const candidates = queryDeep(
      container,
      'input:not([type="hidden"]):not([type="file"]), textarea'
    ).filter((element) => isFillableInput(element) && isVisible(element));

    const preferred = candidates.find((element) => {
      if (element instanceof HTMLTextAreaElement) {
        return true;
      }

      const type = (element.type || "text").toLowerCase();
      return ["text", "email", "tel", "url", ""].includes(type);
    });

    return preferred || candidates[0] || null;
  }

  function getComponentLabel(element) {
    let node = element;

    while (node) {
      if (node.getAttribute?.("cx-prop-label")) {
        return normalize(node.getAttribute("cx-prop-label"));
      }

      if (node.getAttribute?.("label-text")) {
        return normalize(node.getAttribute("label-text"));
      }

      node = node.parentElement || node.host?.parentElement;
    }

    return "";
  }

  function isCruxOrLytePage() {
    return Boolean(
      document.querySelector(
        '[cx-prop-label], crux-text-component, crux-phone-component, crux-email-component, lyte-input, [class*="crc-form"]'
      )
    );
  }

  function fillByComponentAttributes(profile, options, filledKeys) {
    const filled = [];
    const overwriteExisting = Boolean(options.overwriteExisting);
    const components = queryDeep(
      document,
      "[cx-prop-label], crux-text-component, crux-phone-component, crux-email-component, crux-number-component, lyte-input"
    );

    for (const component of components) {
      const componentLabel =
        normalize(component.getAttribute("cx-prop-label")) || getComponentLabel(component);

      if (!componentLabel) {
        continue;
      }

      for (const field of FIELD_DEFINITIONS) {
        if (filledKeys.has(field.key)) {
          continue;
        }

        const value = getProfileValue(profile, field.key);
        if (!value.trim() || !labelMatchesField(componentLabel, field)) {
          continue;
        }

        if (field.key === "fullName" && filledKeys.has("firstName")) {
          continue;
        }

        const element = pickPrimaryInput(component);
        if (!element || shouldSkipElement(element, overwriteExisting)) {
          continue;
        }

        setNativeValue(element, value);
        element.setAttribute(FILLED_ATTR, field.key);
        filled.push({ key: field.key, label: field.label, value });
        filledKeys.add(field.key);
        break;
      }
    }

    return filled;
  }

  function fillByRowClassHints(profile, options, filledKeys) {
    const filled = [];
    const overwriteExisting = Boolean(options.overwriteExisting);
    const rowHints = [
      { key: "firstName", selectors: [".cnl-firstname-row", '[class*="firstname" i]'] },
      { key: "lastName", selectors: [".cnl-lastname-row", '[class*="lastname" i]'] },
      { key: "email", selectors: [".cnl-email-row", '[class*="email" i]:not([class*="emailid" i])'] },
      { key: "phone", selectors: [".cnl-mobile-row", ".cnl-phone-row", '[class*="mobile" i]', '[class*="phone" i]'] },
      { key: "city", selectors: [".cnl-city-row", '[class*="city" i]'] },
      { key: "state", selectors: [".cnl-state-row", '[class*="state" i]', '[class*="province" i]'] },
    ];

    for (const hint of rowHints) {
      if (filledKeys.has(hint.key)) {
        continue;
      }

      const value = getProfileValue(profile, hint.key);
      if (!value.trim()) {
        continue;
      }

      for (const selector of hint.selectors) {
        const row = document.querySelector(selector);
        if (!row) {
          continue;
        }

        const element = pickPrimaryInput(row);
        if (!element || shouldSkipElement(element, overwriteExisting)) {
          continue;
        }

        setNativeValue(element, value);
        element.setAttribute(FILLED_ATTR, hint.key);
        filled.push({
          key: hint.key,
          label: FIELD_DEFINITIONS.find((field) => field.key === hint.key)?.label || hint.key,
          value,
        });
        filledKeys.add(hint.key);
        break;
      }
    }

    return filled;
  }

  function findInputByExactLabel(labelText) {
    const target = normalize(labelText);
    if (!target) {
      return null;
    }

    const labelNodes = queryDeep(
      document,
      "label, legend, [class*='label' i], [class*='Label'], [data-label]"
    );

    for (const labelNode of labelNodes) {
      const label = normalize(labelNode.textContent);
      if (label !== target) {
        continue;
      }

      if (labelNode.hasAttribute("for")) {
        const linked = document.getElementById(labelNode.getAttribute("for"));
        if (linked && isFillableInput(linked)) {
          return linked;
        }
      }

      const container =
        labelNode.closest(
          '[class*="field" i], [class*="question" i], [class*="form" i], fieldset, li, td, tr, div'
        ) || labelNode.parentElement;

      const input = pickPrimaryInput(container);
      if (input) {
        return input;
      }
    }

    return null;
  }

  function findInputByComponentLabel(labelText) {
    const target = normalize(labelText);
    if (!target) {
      return null;
    }

    const components = queryDeep(document, "[cx-prop-label]");
    for (const component of components) {
      const label = normalize(component.getAttribute("cx-prop-label"));
      if (label !== target) {
        continue;
      }

      const input = pickPrimaryInput(component);
      if (input) {
        return input;
      }
    }

    return null;
  }

  function labelMatchesField(label, field) {
    const normalizedLabel = normalize(label);
    if (!normalizedLabel) {
      return false;
    }

    for (const candidate of field.labels) {
      const normalizedCandidate = normalize(candidate);
      if (
        normalizedLabel === normalizedCandidate ||
        normalizedLabel.startsWith(`${normalizedCandidate} `) ||
        normalizedLabel.endsWith(` ${normalizedCandidate}`)
      ) {
        return true;
      }
    }

    return false;
  }

  function fillByDirectLabels(profile, options, filledKeys) {
    const filled = [];
    const overwriteExisting = Boolean(options.overwriteExisting);

    for (const field of FIELD_DEFINITIONS) {
      if (filledKeys.has(field.key)) {
        continue;
      }

      const value = getProfileValue(profile, field.key);
      if (!value.trim()) {
        continue;
      }

      for (const labelText of field.labels) {
        let element = findInputByExactLabel(labelText);

        if (!element && isCruxOrLytePage()) {
          element = findInputByComponentLabel(labelText);
        }

        if (!element || shouldSkipElement(element, overwriteExisting) || isLikelyNoiseInput(element)) {
          continue;
        }

        setNativeValue(element, value);
        element.setAttribute(FILLED_ATTR, field.key);
        filled.push({ key: field.key, label: field.label, value });
        filledKeys.add(field.key);
        break;
      }
    }

    return filled;
  }

  function fillByAssociatedLabels(profile, options, filledKeys) {
    const filled = [];
    const overwriteExisting = Boolean(options.overwriteExisting);
    const inputs = queryDeep(
      document,
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]), textarea'
    ).filter((element) => isFillableInput(element) && isVisible(element));

    for (const element of inputs) {
      if (element.hasAttribute(FILLED_ATTR) || isLikelyNoiseInput(element)) {
        continue;
      }

      if (shouldSkipElement(element, overwriteExisting)) {
        continue;
      }

      const label = getLabelForInput(element);
      if (!label) {
        continue;
      }

      for (const field of FIELD_DEFINITIONS) {
        if (filledKeys.has(field.key)) {
          continue;
        }

        const value = getProfileValue(profile, field.key);
        if (!value.trim() || !labelMatchesField(label, field)) {
          continue;
        }

        if (field.key === "fullName" && filledKeys.has("firstName")) {
          continue;
        }

        setNativeValue(element, value);
        element.setAttribute(FILLED_ATTR, field.key);
        filled.push({ key: field.key, label: field.label, value });
        filledKeys.add(field.key);
        break;
      }
    }

    return filled;
  }

  function fillGreenhouse(profile, options, filledKeys) {
    const filled = [];
    const overwriteExisting = Boolean(options.overwriteExisting);
    const directIds = [
      { key: "firstName", id: "first_name", label: "First Name" },
      { key: "lastName", id: "last_name", label: "Last Name" },
      { key: "email", id: "email", label: "Email" },
      { key: "phone", id: "phone", label: "Phone" },
    ];

    for (const field of directIds) {
      if (filledKeys.has(field.key)) {
        continue;
      }

      const value = getProfileValue(profile, field.key);
      if (!value.trim()) {
        continue;
      }

      const element = document.getElementById(field.id);
      if (!element || shouldSkipElement(element, overwriteExisting)) {
        continue;
      }

      setNativeValue(element, value);
      element.setAttribute(FILLED_ATTR, field.key);
      filled.push({ key: field.key, label: field.label, value });
      filledKeys.add(field.key);
    }

    return filled;
  }

  function isGreenhousePage() {
    return (
      /greenhouse\.io$/i.test(location.hostname) ||
      Boolean(document.querySelector("#first_name, #last_name, #application_form"))
    );
  }

  function hasGreenhouseEmbed() {
    return Boolean(document.querySelector('iframe[src*="greenhouse.io"]'));
  }

  function isAshbyPage() {
    return (
      /\.ashbyhq\.com$/i.test(location.hostname) ||
      Boolean(document.querySelector('[class*="ashby-application-form"]'))
    );
  }

  function fillPage(profile, options = {}) {
    const filledKeys = new Set();
    const filled = [];

    if (hasGreenhouseEmbed() && !isGreenhousePage()) {
      return { filled, skipped: [] };
    }

    if (isGreenhousePage()) {
      filled.push(...fillGreenhouse(profile, options, filledKeys));
    }

    if (isCruxOrLytePage()) {
      filled.push(...fillByComponentAttributes(profile, options, filledKeys));
      filled.push(...fillByRowClassHints(profile, options, filledKeys));
    }

    filled.push(...fillByDirectLabels(profile, options, filledKeys));
    filled.push(...fillByAssociatedLabels(profile, options, filledKeys));

    return {
      filled,
      skipped: FIELD_DEFINITIONS.filter(
        (field) => getProfileValue(profile, field.key).trim() && !filledKeys.has(field.key)
      ).map((field) => field.label),
    };
  }

  window.__jobAutofillFill = fillPage;

  if (!window.__jobAutofillMessageListener) {
    window.__jobAutofillMessageListener = true;
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message.type !== "FILL_FORM") {
        return;
      }

      sendResponse(fillPage(message.profile, message.options));
      return true;
    });
  }
})();
