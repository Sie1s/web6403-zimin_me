const API_URL = 'http://localhost:3000/hotels';
const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 минут

const tbody = document.getElementById('hotels-body');
const statusEl = document.getElementById('hotels-status');
const priceFormatter = new Intl.NumberFormat('ru-RU');

function setStatus(text, state) {
  statusEl.textContent = text;
  statusEl.className = 'price-table__status';
  if (state) statusEl.classList.add(`price-table__status_${state}`);
}

function createCell(text, className = 'price-table__cell') {
  const td = document.createElement('td');
  td.className = className;
  td.textContent = text; // textContent, а не innerHTML — защита от XSS
  return td;
}

function renderHotels(hotels) {
  tbody.replaceChildren();
  const fragment = document.createDocumentFragment();

  hotels.forEach((hotel) => {
    const tr = document.createElement('tr');
    tr.className = 'price-table__row';
    tr.append(
      createCell(hotel.name),
      createCell(hotel.city),
      createCell(
        `от ${priceFormatter.format(hotel.price)} ₽`,
        'price-table__cell price-table__cell_accent'
      )
    );
    fragment.appendChild(tr);
  });

  tbody.appendChild(fragment);
}

async function loadHotels() {
  setStatus('Загрузка данных…', 'loading');
  tbody.setAttribute('aria-busy', 'true');

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Сервер ответил с кодом ${response.status}`);
    }
    const json = await response.json();
    if (!Array.isArray(json.data)) {
      throw new Error('Некорректный формат данных от сервера');
    }
    renderHotels(json.data);
    setStatus(
      `Данные обновлены в ${new Date().toLocaleTimeString('ru-RU')}`,
      'success'
    );
  } catch (error) {
    console.error('Не удалось загрузить отели:', error);
    setStatus(
      'Не удалось загрузить данные. Проверьте, запущен ли mock-json-server, и повторите позже.',
      'error'
    );
  } finally {
    tbody.removeAttribute('aria-busy');
  }
}

// Первая загрузка + периодическое обновление раз в 5 минут
loadHotels();
setInterval(loadHotels, REFRESH_INTERVAL);