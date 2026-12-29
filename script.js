"use strict";

// North Star Bakery: the product catalog and the validation field list
// are separate arrays; the favorite IDs change as the customer makes choices.
const products = [
  { id: "bread", name: "Artisan breads", price: "$6–$12 per loaf" },
  { id: "pastry", name: "Pastries", price: "$3–$6 each" },
  { id: "cake", name: "Celebration cakes", price: "$30–$65" }
];
const validationFields = ["name", "email", "request", "pickup", "details", "allergies"];
const FAVORITES_KEY = "northStarBakeryFavorites";
const REQUESTS_KEY = "northStarBakeryRequests";

// Browser storage may be missing, disabled, or contain old data.
function readStoredArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeStoredArray(key, array) {
  try {
    localStorage.setItem(key, JSON.stringify(array));
    return true;
  } catch {
    return false;
  }
}

function loadFavoriteIds() {
  const stored = readStoredArray(FAVORITES_KEY);
  // Ignore duplicate or outdated product IDs without losing valid favorites.
  return [...new Set(stored.filter(id => products.some(product => product.id === id)))];
}

let favoriteIds = loadFavoriteIds();

function favoriteProducts() {
  return products.filter(product => favoriteIds.includes(product.id));
}

function renderFavoriteList(list) {
  if (!list) return;
  list.replaceChildren();
  favoriteProducts().forEach(product => {
    const item = document.createElement("li");
    item.textContent = product.name + " · " + product.price;
    list.append(item);
  });
}

function renderFavorites() {
  const list = document.querySelector("#favorite-list");
  if (!list) return;

  renderFavoriteList(list);
  document.querySelector("#favorites-empty").hidden = favoriteIds.length > 0;
  document.querySelector("#favorites-preorder").hidden = favoriteIds.length === 0;
  document.querySelector("#clear-favorites").hidden = favoriteIds.length === 0;

  document.querySelectorAll("[data-favorite]").forEach(button => {
    const product = products.find(item => item.id === button.dataset.favorite);
    const saved = favoriteIds.includes(product.id);
    const label = saved ? "Remove favorite" : "Save favorite";
    button.textContent = label;
    button.setAttribute("aria-label", label + ": " + product.name);
    button.setAttribute("aria-pressed", String(saved));
    button.classList.toggle("is-saved", saved);
  });
}

function updateFavorites(message) {
  const saved = writeStoredArray(FAVORITES_KEY, favoriteIds);
  renderFavorites();
  const total = favoriteIds.length;
  document.querySelector("#favorites-status").textContent = saved
    ? message + " " + total + (total === 1 ? " favorite saved." : " favorites saved.")
    : message + " Favorites are available on this page only; browser storage is unavailable.";
}

function toggleFavorite(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;
  const alreadySaved = favoriteIds.includes(id);
  favoriteIds = alreadySaved
    ? favoriteIds.filter(favoriteId => favoriteId !== id)
    : [...favoriteIds, id];
  updateFavorites(product.name + (alreadySaved ? " removed." : " added."));
}

function setupFavorites() {
  if (!document.querySelector("#favorite-list")) return;
  renderFavorites();
  if (favoriteIds.length) {
    document.querySelector("#favorites-status").textContent =
      favoriteIds.length + (favoriteIds.length === 1 ? " favorite restored." : " favorites restored.");
  }
  document.querySelectorAll("[data-favorite]").forEach(button => {
    button.addEventListener("click", () => toggleFavorite(button.dataset.favorite));
  });
  document.querySelector("#clear-favorites").addEventListener("click", () => {
    favoriteIds = [];
    updateFavorites("Favorites cleared.");
  });
}

// Keep the product-category filter from Touchstone 3 working.
function setupProductFilter() {
  const filters = [...document.querySelectorAll("[data-filter]")];
  if (!filters.length) return;
  filters.forEach(button => button.addEventListener("click", () => {
    const category = button.dataset.filter;
    filters.forEach(filter => filter.setAttribute("aria-pressed", String(filter === button)));
    const cards = [...document.querySelectorAll("[data-category]")];
    cards.forEach(card => {
      card.hidden = category !== "all" && card.dataset.category !== category;
    });
    const visible = cards.filter(card => !card.hidden).length;
    document.querySelector("#filter-status").textContent = category === "all"
      ? "Showing all " + visible + " categories."
      : "Showing " + visible + " category: " + button.textContent.trim() + ".";
  }));
}

function todayDate() {
  const date = new Date();
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")].join("-");
}

// Return a field-specific message rather than clearing the user's entries.
function validationMessage(form, fieldName) {
  const field = form.elements[fieldName];
  const value = field.value.trim();
  switch (fieldName) {
    case "name":
      if (!value) return "Enter your full name.";
      if (value.length < 2) return "Enter at least 2 characters for your name.";
      if (value.length > 80) return "Keep your name to 80 characters or fewer.";
      break;
    case "email":
      if (!value) return "Enter your email address.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || !field.validity.valid)
        return "Enter a valid email address, such as name@example.com.";
      break;
    case "request":
      if (!["preorder", "question"].includes(value)) return "Choose a request type.";
      break;
    case "pickup":
      if (form.elements.request.value === "preorder" && !value)
        return "Choose a pickup date for your preorder.";
      if (value && (value < todayDate() || !field.validity.valid))
        return "Choose today or a future date.";
      break;
    case "details":
      if (!value) return "Enter your item details or question.";
      if (value.length < 10) return "Enter at least 10 characters for your item details.";
      if (value.length > 500) return "Keep your details to 500 characters or fewer.";
      break;
    case "allergies":
      if (value.length > 250) return "Keep allergy notes to 250 characters or fewer.";
      break;
  }
  return "";
}

function showFieldError(field, message) {
  field.setAttribute("aria-invalid", String(Boolean(message)));
  document.getElementById(field.id + "-error").textContent = message;
  return !message;
}

function validateForm(form) {
  let firstInvalid = null;
  validationFields.forEach(name => {
    const field = form.elements[name];
    const valid = showFieldError(field, validationMessage(form, name));
    if (!valid && !firstInvalid) firstInvalid = field;
  });
  if (firstInvalid) {
    // Bring the entire field group, including its label and error, into view.
    firstInvalid.focus({ preventScroll: true });
    firstInvalid.closest(".field").scrollIntoView({ block: "center", behavior: "auto" });
  }
  return firstInvalid === null;
}

function syncPickupRequirement(form) {
  const pickup = form.elements.pickup;
  pickup.required = form.elements.request.value === "preorder";
  pickup.min = todayDate();
  if (!pickup.required && !pickup.value) showFieldError(pickup, "");
}

function setFormStatus(message, isError = false) {
  const status = document.querySelector("#form-status");
  status.className = isError ? "status error-status" : "status";
  status.textContent = message;
}

// Favorites are read from storage on the contact page, too. The button
// appends one line without replacing an existing customer message.
function addFavoritesToRequest(form) {
  const details = form.elements.details;
  const names = favoriteProducts().map(product => product.name);
  if (!names.length) return;
  const line = "Favorite items: " + names.join("; ") + ".";
  const existing = details.value.trim();
  if (!existing.includes(line)) {
    const combined = existing ? existing + "\n" + line : line;
    if (combined.length > 500) {
      document.querySelector("#contact-favorites-status").textContent =
        "Your current details are too long to append favorites. Shorten them first.";
      return;
    }
    details.value = combined;
  }
  form.elements.request.value = "preorder";
  syncPickupRequirement(form);
  showFieldError(details, validationMessage(form, "details"));
  showFieldError(form.elements.request, "");
  if (form.elements.pickup.getAttribute("aria-invalid") === "true")
    showFieldError(form.elements.pickup, validationMessage(form, "pickup"));
  document.querySelector("#contact-favorites-status").textContent =
    "Saved favorites are included in your item details. Add quantities or special instructions.";
}

function setupContactFavorites(form) {
  const panel = document.querySelector("#contact-favorites");
  if (!favoriteIds.length) return;
  panel.hidden = false;
  renderFavoriteList(document.querySelector("#contact-favorite-list"));
  document.querySelector("#add-favorites-to-request").addEventListener("click", () => {
    addFavoritesToRequest(form);
    form.elements.details.focus();
  });
  // If a customer manually changes the details, avoid claiming the favorites
  // are still included when they removed them from the message.
  form.elements.details.addEventListener("input", () => {
    const names = favoriteProducts().map(product => product.name);
    const line = "Favorite items: " + names.join("; ") + ".";
    if (!form.elements.details.value.includes(line)) {
      document.querySelector("#contact-favorites-status").textContent =
        "Your favorites are still saved. Add them to item details whenever you are ready.";
    }
  });
  if (new URLSearchParams(location.search).get("favorites") === "1" &&
      !form.elements.details.value.trim()) addFavoritesToRequest(form);
}

function renderSavedRequests() {
  const data = readStoredArray(REQUESTS_KEY).filter(request =>
    request && typeof request === "object" && typeof request.details === "string");
  const list = document.querySelector("#saved-requests");
  list.replaceChildren();
  document.querySelector("#empty-saved").hidden = data.length > 0;
  document.querySelector("#clear-saved").hidden = data.length === 0;
  data.forEach(request => {
    const item = document.createElement("li");
    item.textContent = (request.type === "preorder" ? "Preorder" : "General question") +
      (request.pickup ? " for " + request.pickup : "") + ": " + request.details;
    list.append(item);
  });
}

function saveRequest(form) {
  const data = readStoredArray(REQUESTS_KEY);
  // This is an offline classroom demo: do not store the customer's name or email.
  data.push({
    type: form.elements.request.value,
    pickup: form.elements.pickup.value,
    details: form.elements.details.value.trim()
  });
  if (!writeStoredArray(REQUESTS_KEY, data)) {
    setFormStatus("Browser storage is unavailable. Your request could not be saved.", true);
    return;
  }
  form.reset();
  document.querySelector("#contact-favorites-status").textContent = "";
  validationFields.forEach(name => showFieldError(form.elements[name], ""));
  syncPickupRequirement(form);
  renderSavedRequests();
  setFormStatus("Request saved on this device. No order has been sent.");
}

function setupForm() {
  const form = document.querySelector("#request-form");
  if (!form) return;
  syncPickupRequirement(form);
  setupContactFavorites(form);

  validationFields.forEach(name => {
    const field = form.elements[name];
    const recheck = () => {
      if (name === "request") syncPickupRequirement(form);
      if (field.getAttribute("aria-invalid") === "true")
        showFieldError(field, validationMessage(form, name));
      const pickup = form.elements.pickup;
      if (name === "request" && pickup.getAttribute("aria-invalid") === "true")
        showFieldError(pickup, validationMessage(form, "pickup"));
    };
    field.addEventListener("input", recheck);
    field.addEventListener("change", recheck);
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    syncPickupRequirement(form);
    if (!validateForm(form)) {
      setFormStatus("Please correct the highlighted fields. Your other entries are still here.", true);
      return;
    }
    saveRequest(form);
  });

  document.querySelector("#clear-saved").addEventListener("click", () => {
    if (writeStoredArray(REQUESTS_KEY, [])) {
      renderSavedRequests();
      setFormStatus("Saved requests cleared.");
    } else {
      setFormStatus("Browser storage is unavailable.", true);
    }
  });
  renderSavedRequests();
}

setupFavorites();
setupProductFilter();
setupForm();
