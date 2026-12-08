console.log("form.js загружен");

class TourRequest {
  constructor(city, country, date, nights, tourists, agreement) {
    this.city = city;
    this.country = country;
    this.date = date;
    this.nights = nights;
    this.tourists = tourists;
  }

  printToConsole() {
    console.log("========================================");
    console.log("Заявка на поиск тура");
    console.log("========================================");
    console.log(`Город вылета:     ${this.city}`);
    console.log(`Страна:           ${this.country}`);
    console.log(`Дата прибытия:    ${this.date}`);
    console.log(`Количество ночей: ${this.nights}`);
    console.log(`Количество гостей:${this.tourists}`);
    console.log("========================================");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("booking-form");
  const dateInput = document.querySelector('input[name="arriving-date"]');
  
  const submitBtn = form.querySelector('button[type="submit"]');
  const statusEl = document.getElementById("booking-status");

  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const formattedToday = `${yyyy}-${mm}-${dd}`;
  dateInput.setAttribute('min', formattedToday);

  // Словарь правил валидации для каждого поля
  const rules = {
    "departure-city": (value) => {
      if (!value) return { ok: false, message: "Выберите город вылета" };
      return { ok: true, message: "Город выбран" };
    },
    "country": (value) => {
      if (!value) return { ok: false, message: "Выберите страну" };
      return { ok: true, message: "Страна выбрана" };
    },
    "arriving-date": (value) => {
      if (!value) return { ok: false, message: "Укажите дату прибытия" };
      const chosen = new Date(`${value}T00:00:00`);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      if (chosen < now) return { ok: false, message: "Дата не может быть в прошлом" };
      return { ok: true, message: "Дата корректна" };
    },
    "nights-count": (value) => {
      if (!value) return { ok: false, message: "Укажите количество ночей" };
      const n = Number(value);
      if (!Number.isInteger(n)) return { ok: false, message: "Введите целое число" };
      if (n < 3) return { ok: false, message: "Минимум 3 ночи" };
      if (n > 31) return { ok: false, message: "Максимум 31 ночь" };
      return { ok: true, message: `Ночей: ${n}` };
    },
    "tourists-count": (value) => {
      if (!value) return { ok: false, message: "Укажите количество туристов" };
      const n = Number(value);
      if (!Number.isInteger(n)) return { ok: false, message: "Введите целое число" };
      if (n < 1) return { ok: false, message: "Минимум 1 турист" };
      if (n > 6) return { ok: false, message: "Максимум 6 туристов" };
      return { ok: true, message: `Туристов: ${n}` };
    },
  };

  function validateField(field, showSuccess) {
    const rule = rules[field.name];
    if (!rule) return true;

    const { ok, message } = rule(field.value);
    const fieldset = field.closest(".booking__fieldset");
    const hint = fieldset.querySelector(".booking__hint");

    fieldset.classList.toggle("is-invalid", !ok);
    fieldset.classList.toggle("is-valid", ok && field.value !== "");

    hint.className = "booking__hint";
    if (!ok) {
      hint.classList.add("booking__hint_error");
      hint.textContent = message;
    } else if (showSuccess) {
      hint.classList.add("booking__hint_success");
      hint.textContent = message;
    } else {
      hint.textContent = "";
    }

    return ok;
  }

  const fields = form.querySelectorAll("[name]");
  fields.forEach((field) => {
    // при вводе — только ошибки, без зелёных подсказок
    field.addEventListener("input", () => validateField(field, false));
    // при потере фокуса и изменении — и ошибки, и успех
    field.addEventListener("blur", () => validateField(field, true));
    field.addEventListener("change", () => validateField(field, true));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    let allValid = true;
    let firstInvalid = null;

    fields.forEach((field) => {
      const ok = validateField(field, true);
      if (!ok) {
        allValid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (!allValid) {
      firstInvalid.focus();
      return;
    }

    const formData = new FormData(form);
    const request = new TourRequest(
      formData.get("departure-city"),
      formData.get("country"),
      formData.get("arriving-date"),
      formData.get("nights-count"),
      formData.get("tourists-count")
    );

    console.log("Начало обработки POST-запроса\n")

    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Отправка...";
    statusEl.textContent = "";
    statusEl.className = "booking__status";

    try {
      const response = await fetch("http://localhost:3000/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(request) 
      });

      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }

      const result = await response.json();

      statusEl.textContent = result.message || "Заявка успешно отправлена!";
      statusEl.classList.add("booking__status_success");
      
      request.printToConsole();
      
      form.reset();
      fields.forEach((field) => {
        field.closest(".booking__fieldset").classList.remove("is-valid", "is-invalid");
        const hint = field.closest(".booking__fieldset").querySelector(".booking__hint");
        if (hint) hint.textContent = "";
      });

    } catch (error) {
      console.error("Ошибка отправки:", error);
      statusEl.textContent = "Не удалось отправить заявку. Проверьте, запущен ли сервер.";
      statusEl.classList.add("booking__status_error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
});