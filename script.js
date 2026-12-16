// Данные услуг дублируют demo_repairs.json, чтобы страница работала при открытии
// файла напрямую (без локального сервера) — fetch к .json в file:// блокируется браузером.
const SERVICES = [
  { id: "diagnostics", name: "Диагностика", price: 900 },
  { id: "cleaning", name: "Чистка ноутбука", price: 1500 },
  { id: "battery", name: "Замена батареи", price: 2200, note: "За работу" },
  { id: "delivery", name: "Курьерская доставка", price: 800 }
];

const CURRENCY = "₽";

const formatter = new Intl.NumberFormat("ru-RU");

function formatPrice(value) {
  return formatter.format(value) + "\u00A0" + CURRENCY;
}

const servicesEl = document.getElementById("services");
const summaryListEl = document.getElementById("summary-list");
const summaryEmptyEl = document.getElementById("summary-empty");
const totalEl = document.getElementById("total");
const servicesErrorEl = document.getElementById("services-error");

const formEl = document.getElementById("request-form");
const nameInput = document.getElementById("name");
const contactInput = document.getElementById("contact");
const nameErrorEl = document.getElementById("name-error");
const contactErrorEl = document.getElementById("contact-error");
const formStatusEl = document.getElementById("form-status");

// Разметка карточек услуг собирается из данных
function buildServiceCard(service) {
  const card = document.createElement("label");
  card.className = "service-card";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.name = "service";
  checkbox.value = service.id;
  checkbox.dataset.price = String(service.price);
  checkbox.dataset.name = service.name;

  const body = document.createElement("div");
  body.className = "service-card__body";

  const name = document.createElement("p");
  name.className = "service-card__name";
  name.textContent = service.name;

  body.appendChild(name);

  if (service.note) {
    const note = document.createElement("p");
    note.className = "service-card__note";
    note.textContent = service.note;
    body.appendChild(note);
  }

  const price = document.createElement("p");
  price.className = "service-card__price";
  price.textContent = formatPrice(service.price);
  body.appendChild(price);

  card.appendChild(checkbox);
  card.appendChild(body);
  return card;
}

function renderServices() {
  const fragment = document.createDocumentFragment();
  SERVICES.forEach((service) => fragment.appendChild(buildServiceCard(service)));
  servicesEl.appendChild(fragment);
}

// Выбранные услуги в порядке отображения
function getSelected() {
  return Array.from(servicesEl.querySelectorAll("input[type='checkbox']:checked")).map((box) => ({
    name: box.dataset.name,
    price: Number(box.dataset.price)
  }));
}

function renderSummary() {
  const selected = getSelected();

  summaryListEl.querySelectorAll("li:not(#summary-empty)").forEach((li) => li.remove());

  if (selected.length === 0) {
    summaryEmptyEl.hidden = false;
  } else {
    summaryEmptyEl.hidden = true;
    selected.forEach((item) => {
      const li = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = item.name;
      const value = document.createElement("span");
      value.textContent = formatPrice(item.price);
      li.appendChild(label);
      li.appendChild(value);
      summaryListEl.appendChild(li);
    });
  }

  const total = selected.reduce((sum, item) => sum + item.price, 0);
  totalEl.textContent = formatPrice(total);
}

function clearStatus() {
  formStatusEl.hidden = true;
  formStatusEl.textContent = "";
  servicesErrorEl.hidden = true;
  servicesErrorEl.textContent = "";
}

function showFieldError(field, errorEl, message) {
  field.wrap.classList.add("field--invalid");
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function clearFieldError(field, errorEl) {
  field.wrap.classList.remove("field--invalid");
  errorEl.hidden = true;
  errorEl.textContent = "";
}

// Обёртки полей формы (label + input + error)
const nameField = { input: nameInput, errorEl: nameErrorEl, wrap: nameInput.closest(".field") };
const contactField = { input: contactInput, errorEl: contactErrorEl, wrap: contactInput.closest(".field") };

// Контакт: либо телефон (11 цифр, начинается с «8»), либо почта (содержит «@»).
function validateContact(value) {
  if (value === "") {
    return "Укажите телефон или email.";
  }

  const looksLikeEmail = value.includes("@") || /[a-zа-яё]/i.test(value);

  if (looksLikeEmail) {
    return value.includes("@") ? "" : "Почта должна содержать знак @.";
  }

  const digits = value.replace(/[\s()+-]/g, "");
  if (!/^8\d{10}$/.test(digits)) {
    return "Телефон должен состоять из 11 цифр и начинаться с 8.";
  }

  return "";
}

function validateAndSubmit(event) {
  event.preventDefault();
  clearStatus();
  let firstInvalid = null;

  const selected = getSelected();
  if (selected.length === 0) {
    servicesErrorEl.textContent = "Отметьте хотя бы одну услугу.";
    servicesErrorEl.hidden = false;
    firstInvalid = servicesEl.querySelector("input[type='checkbox']");
  }

  const nameValue = nameInput.value.trim();
  const contactValue = contactInput.value.trim();

  if (nameValue === "") {
    showFieldError(nameField, nameErrorEl, "Укажите имя.");
    if (!firstInvalid) firstInvalid = nameInput;
  } else {
    clearFieldError(nameField, nameErrorEl);
  }

  const contactError = validateContact(contactValue);
  if (contactError) {
    showFieldError(contactField, contactErrorEl, contactError);
    if (!firstInvalid) firstInvalid = contactInput;
  } else {
    clearFieldError(contactField, contactErrorEl);
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  formStatusEl.textContent = "Поля заполнены. В локальном просмотре заявка не отправляется.";
  formStatusEl.hidden = false;
}

function init() {
  renderServices();

  servicesEl.addEventListener("change", () => {
    renderSummary();
    clearStatus();
  });

  formEl.addEventListener("submit", validateAndSubmit);

  [nameInput, contactInput].forEach((input) => {
    input.addEventListener("input", () => {
      clearStatus();
      const field = input === nameInput ? nameField : contactField;
      clearFieldError(field, field.errorEl);
    });
  });

  renderSummary();
}

init();
