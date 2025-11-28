// ====== CONFIG ======
const API_KEY = "07956ae1bc0746c4ad0c39a1afefdfbe";
const API_BASE = "https://api.rawg.io/api";
const PAGE_SIZE = 18;

// ====== STATE ======
let currentPage = 1;
let currentLang = "en"; // 'en' | 'ru'
let currentTheme = "dark";
let currentFilters = {
  search: "",
  genre: "",
  platform: "",
  sort: "-rating",
  rating: 0,
};
let currentGames = [];
let allGamesForSuggestions = [];
let favorites = new Set();

// ====== DOM ======
const langToggle = document.getElementById("langToggle");
const themeToggle = document.getElementById("themeToggle");

const searchInput = document.getElementById("searchInput");
const suggestionsList = document.getElementById("searchSuggestions");

const genreSelect = document.getElementById("genreSelect");
const platformSelect = document.getElementById("platformSelect");
const sortSelect = document.getElementById("sortSelect");
const ratingSelect = document.getElementById("ratingSelect");

const genreDisplayText = document.getElementById("genreDisplayText");
const platformDisplayText = document.getElementById("platformDisplayText");
const sortDisplayText = document.getElementById("sortDisplayText");
const ratingDisplayText = document.getElementById("ratingDisplayText");

const genreMenu = document.getElementById("genreMenu");
const platformMenu = document.getElementById("platformMenu");
const sortMenu = document.getElementById("sortMenu");
const ratingMenu = document.getElementById("ratingMenu");

const applyBtn = document.getElementById("applyFilters");
const resetBtn = document.getElementById("resetFilters");
const resultsCountEl = document.getElementById("resultsCount");

const favoritesListEl = document.getElementById("favoritesList");
const favoritesEmptyEl = document.getElementById("favoritesEmpty");
const clearFavoritesBtn = document.getElementById("clearFavorites");

const gamesListEl = document.getElementById("gamesList");
const prevPageBtn = document.getElementById("prevPage");
const nextPageBtn = document.getElementById("nextPage");
const currentPageEl = document.getElementById("currentPage");

const modalEl = document.getElementById("gameModal");
const modalBodyEl = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModal");

// ====== TRANSLATIONS ======

const i18n = {
  en: {
    title: "GameFinder PRO",
    subtitle: "Best video games catalog",
    searchTitle: "Search game",
    searchPlaceholderLabel: "Game name",
    searchPlaceholder: "Type game name...",
    genreLabel: "Genre",
    platformLabel: "Platform",
    sortLabel: "Sort by",
    ratingLabel: "Min rating",
    applyBtn: "Apply",
    resetBtn: "Reset",
    resultsLabel: "Games on this page:",
    favoritesTitle: "Favorites",
    favoritesSubtitle: "Games you starred ⭐",
    favoritesEmpty: "No favorite games yet.",
    clearFavBtn: "Clear favorites",
    popularTitle: "Popular games",
    popularSubtitle: "The most popular games right now",
    ratingText: (r) => `Rating: ${r}/5`,
    modalFavAdd: "Add to favorites",
    modalFavRemove: "Remove from favorites",
    genres: [
      { value: "", label: "All genres" },
      { value: "action", label: "Action" },
      { value: "indie", label: "Indie" },
      { value: "adventure", label: "Adventure" },
      { value: "rpg", label: "RPG" },
      { value: "strategy", label: "Strategy" },
      { value: "shooter", label: "Shooter" },
      { value: "puzzle", label: "Puzzle" },
      { value: "sports", label: "Sports" },
    ],
    platforms: [
      { value: "", label: "All platforms" },
      { value: "4", label: "PC" },
      { value: "187", label: "PlayStation 5" },
      { value: "18", label: "PlayStation 4" },
      { value: "1", label: "Xbox One" },
      { value: "7", label: "Nintendo Switch" },
      { value: "3", label: "iOS" },
      { value: "21", label: "Android" },
    ],
    sortOptions: [
      { value: "-rating", label: "Popular" },
      { value: "-released", label: "New first" },
      { value: "name", label: "Name A→Z" },
      { value: "-added", label: "Trending" },
    ],
    ratingOptions: [
      { value: 0, label: "Any" },
      { value: 3, label: "3+ ⭐" },
      { value: 3.5, label: "3.5+ ⭐" },
      { value: 4, label: "4+ ⭐" },
      { value: 4.5, label: "4.5+ ⭐" },
    ],
  },
  ru: {
    title: "GameFinder PRO",
    subtitle: "Каталог лучших видеоигр",
    searchTitle: "Поиск игры",
    searchPlaceholderLabel: "Название игры",
    searchPlaceholder: "Введите название игры...",
    genreLabel: "Жанр",
    platformLabel: "Платформа",
    sortLabel: "Сортировка",
    ratingLabel: "Мин. рейтинг",
    applyBtn: "Применить",
    resetBtn: "Сбросить",
    resultsLabel: "Игр на странице:",
    favoritesTitle: "Избранное",
    favoritesSubtitle: "Игры, которые вы отметили ⭐",
    favoritesEmpty: "Пока нет избранных игр.",
    clearFavBtn: "Очистить избранное",
    popularTitle: "Популярные игры",
    popularSubtitle: "Самые популярные игры сейчас",
    ratingText: (r) => `Рейтинг: ${r} из 5`,
    modalFavAdd: "В избранное",
    modalFavRemove: "Убрать из избранного",
    genres: [
      { value: "", label: "Все жанры" },
      { value: "action", label: "Экшен" },
      { value: "indie", label: "Инди" },
      { value: "adventure", label: "Приключения" },
      { value: "rpg", label: "RPG" },
      { value: "strategy", label: "Стратегии" },
      { value: "shooter", label: "Шутеры" },
      { value: "puzzle", label: "Головоломки" },
      { value: "sports", label: "Спорт" },
    ],
    platforms: [
      { value: "", label: "Все платформы" },
      { value: "4", label: "ПК" },
      { value: "187", label: "PlayStation 5" },
      { value: "18", label: "PlayStation 4" },
      { value: "1", label: "Xbox One" },
      { value: "7", label: "Nintendo Switch" },
      { value: "3", label: "iOS" },
      { value: "21", label: "Android" },
    ],
    sortOptions: [
      { value: "-rating", label: "Популярные" },
      { value: "-released", label: "Сначала новые" },
      { value: "name", label: "Название A→Я" },
      { value: "-added", label: "В тренде" },
    ],
    ratingOptions: [
      { value: 0, label: "Любой" },
      { value: 3, label: "3+ ⭐" },
      { value: 3.5, label: "3.5+ ⭐" },
      { value: 4, label: "4+ ⭐" },
      { value: 4.5, label: "4.5+ ⭐" },
    ],
  },
};

// ====== INIT ======

document.addEventListener("DOMContentLoaded", () => {
  loadFavoritesFromStorage();
  initTheme();
  initLang();
  setupEvents();
  buildSelects();
  loadGames(); // популярные игры на главной
});

// ====== LANGUAGE ======

function initLang() {
  const saved = localStorage.getItem("gf_lang");
  if (saved === "ru" || saved === "en") currentLang = saved;
  langToggle.textContent = currentLang.toUpperCase();
  applyTranslations();
}

function applyTranslations() {
  const dict = i18n[currentLang];

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const value = dict[key];
    if (typeof value === "string") el.textContent = value;
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    const value = dict[key];
    if (typeof value === "string") el.placeholder = value;
  });

  langToggle.textContent = currentLang === "en" ? "EN" : "RU";

  buildSelects();
}

// ====== THEME ======

function initTheme() {
  const saved = localStorage.getItem("gf_theme");
  if (saved === "light" || saved === "dark") currentTheme = saved;
  document.documentElement.setAttribute("data-theme", currentTheme);
}

function toggleTheme() {
  currentTheme = currentTheme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", currentTheme);
  localStorage.setItem("gf_theme", currentTheme);
}

// ====== CUSTOM SELECTS ======

function initCustomSelect(nativeSelectId, displayTextEl, menuEl, onChange) {
  const native = document.getElementById(nativeSelectId);
  if (!native || !displayTextEl || !menuEl) return;

  menuEl.innerHTML = "";

  const selectedOption = native.options[native.selectedIndex];
  if (selectedOption) {
    displayTextEl.textContent = selectedOption.textContent;
  }

  Array.from(native.options).forEach((opt) => {
    const li = document.createElement("li");
    li.textContent = opt.textContent;
    li.dataset.value = opt.value;

    if (opt.value === native.value) {
      li.classList.add("selected");
    }

    li.addEventListener("click", () => {
      native.value = opt.value;
      displayTextEl.textContent = opt.textContent;
      menuEl.classList.remove("visible");
      if (typeof onChange === "function") onChange(opt.value);
    });

    menuEl.appendChild(li);
  });

  const button = displayTextEl.parentElement.parentElement;
  button.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = menuEl.classList.contains("visible");
    document.querySelectorAll(".select-menu.visible")
      .forEach((ul) => ul.classList.remove("visible"));
    if (!isOpen) menuEl.classList.add("visible");
  });
}

document.addEventListener("click", () => {
  document.querySelectorAll(".select-menu.visible")
    .forEach((ul) => ul.classList.remove("visible"));
});

function buildSelects() {
  const dict = i18n[currentLang];

  // Genre
  genreSelect.innerHTML = "";
  dict.genres.forEach((g) => {
    const opt = document.createElement("option");
    opt.value = g.value;
    opt.textContent = g.label;
    genreSelect.appendChild(opt);
  });
  genreSelect.value = currentFilters.genre;

  // Platform
  platformSelect.innerHTML = "";
  dict.platforms.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = p.value;
    opt.textContent = p.label;
    platformSelect.appendChild(opt);
  });
  platformSelect.value = currentFilters.platform;

  // Sort
  sortSelect.innerHTML = "";
  dict.sortOptions.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.value;
    opt.textContent = s.label;
    sortSelect.appendChild(opt);
  });
  sortSelect.value = currentFilters.sort;

  // Rating
  ratingSelect.innerHTML = "";
  dict.ratingOptions.forEach((r) => {
    const opt = document.createElement("option");
    opt.value = r.value;
    opt.textContent = r.label;
    ratingSelect.appendChild(opt);
  });
  ratingSelect.value = currentFilters.rating;

  // кастомные селекты + авто-обновление фильтров
  initCustomSelect("genreSelect", genreDisplayText, genreMenu, (value) => {
    currentFilters.genre = value;
    currentPage = 1;
    loadGames();
  });
  initCustomSelect("platformSelect", platformDisplayText, platformMenu, (value) => {
    currentFilters.platform = value;
    currentPage = 1;
    loadGames();
  });
  initCustomSelect("sortSelect", sortDisplayText, sortMenu, (value) => {
    currentFilters.sort = value;
    currentPage = 1;
    loadGames();
  });
  initCustomSelect("ratingSelect", ratingDisplayText, ratingMenu, (value) => {
    currentFilters.rating = parseFloat(value) || 0;
    currentPage = 1;
    loadGames();
  });
}

// ====== EVENTS ======

function setupEvents() {
  langToggle.addEventListener("click", () => {
    currentLang = currentLang === "en" ? "ru" : "en";
    localStorage.setItem("gf_lang", currentLang);
    applyTranslations();
    renderGames(currentGames);
    renderFavorites();
  });

  themeToggle.addEventListener("click", toggleTheme);

  applyBtn.addEventListener("click", () => {
    currentFilters.search = searchInput.value.trim();
    currentPage = 1;
    loadGames();
  });

  resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    currentFilters = {
      search: "",
      genre: "",
      platform: "",
      sort: "-rating",
      rating: 0,
    };
    currentPage = 1;
    applyTranslations();
    loadGames();
  });

  prevPageBtn.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      loadGames();
    }
  });

  nextPageBtn.addEventListener("click", () => {
    currentPage++;
    loadGames();
  });

  searchInput.addEventListener("input", handleSearchInput);
  searchInput.addEventListener("blur", () => {
    setTimeout(() => suggestionsList.classList.remove("visible"), 150);
  });

  clearFavoritesBtn.addEventListener("click", () => {
    favorites.clear();
    saveFavoritesToStorage();
    renderFavorites();
    renderGames(currentGames);
  });

  closeModalBtn.addEventListener("click", hideModal);
  modalEl.addEventListener("click", (e) => {
    if (e.target === modalEl || e.target.classList.contains("modal-backdrop")) {
      hideModal();
    }
  });
}

// ====== SEARCH SUGGESTIONS ======

function handleSearchInput() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    suggestionsList.classList.remove("visible");
    suggestionsList.innerHTML = "";
    return;
  }

  const uniqueNames = Array.from(new Set(allGamesForSuggestions.map((g) => g.name)));

  const matches = uniqueNames
    .filter((name) => name.toLowerCase().includes(query))
    .slice(0, 7);

  if (!matches.length) {
    suggestionsList.classList.remove("visible");
    suggestionsList.innerHTML = "";
    return;
  }

  suggestionsList.innerHTML = "";
  matches.forEach((name) => {
    const li = document.createElement("li");
    li.textContent = name;
    li.addEventListener("click", () => {
      searchInput.value = name;
      suggestionsList.classList.remove("visible");
      suggestionsList.innerHTML = "";
      currentFilters.search = name;
      currentPage = 1;
      loadGames();
    });
    suggestionsList.appendChild(li);
  });

  suggestionsList.classList.add("visible");
}

// ====== API ======

async function loadGames() {
  const params = new URLSearchParams({
    key: API_KEY,
    page_size: PAGE_SIZE,
    page: currentPage,
    ordering: currentFilters.sort,
  });

  if (currentFilters.search) params.set("search", currentFilters.search);
  if (currentFilters.genre) params.set("genres", currentFilters.genre);
  if (currentFilters.platform) params.set("platforms", currentFilters.platform);

  try {
    gamesListEl.innerHTML = "<p style='font-size:13px;color:var(--text-muted)'>Loading...</p>";
    const res = await fetch(`${API_BASE}/games?${params.toString()}`);
    const data = await res.json();

    let games = Array.isArray(data.results) ? data.results : [];

    // фильтр по рейтингу (клиентский)
    if (currentFilters.rating > 0) {
      games = games.filter((g) => (g.rating || 0) >= currentFilters.rating);
    }

    // 💡 при поиске ставим максимально похожие по названию игры наверх
    if (currentFilters.search) {
      const q = currentFilters.search.toLowerCase();
      const score = (g) => {
        const name = (g.name || "").toLowerCase();
        if (name === q) return 3;
        if (name.startsWith(q)) return 2;
        if (name.includes(q)) return 1;
        return 0;
      };
      games.sort((a, b) => score(b) - score(a));
    }

    currentGames = games;

    allGamesForSuggestions = [
      ...allGamesForSuggestions,
      ...games.map((g) => ({ id: g.id, name: g.name })),
    ];

    renderGames(games);
    renderFavorites();
    resultsCountEl.textContent = games.length;
    currentPageEl.textContent = currentPage;
  } catch (err) {
    console.error(err);
    gamesListEl.innerHTML =
      "<p style='font-size:13px;color:#ff8080'>Error loading games. Try again later.</p>";
  }
}

// отдельный запрос за подробным описанием
async function fetchGameDetails(id) {
  const params = new URLSearchParams({ key: API_KEY });
  const res = await fetch(`${API_BASE}/games/${id}?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load details");
  return res.json();
}

// ====== RENDER ======

function renderGames(games) {
  gamesListEl.innerHTML = "";

  if (!games.length) {
    gamesListEl.innerHTML =
      "<p style='font-size:13px;color:var(--text-muted)'>Nothing found.</p>";
    return;
  }

  games.forEach((game) => {
    const card = document.createElement("article");
    card.className = "game-card";

    const bg = game.background_image || "";

    card.innerHTML = `
      <button class="favorite-toggle" data-id="${game.id}" aria-label="Favorite">
        ${favorites.has(game.id) ? "★" : "☆"}
      </button>
      <div class="game-thumb">
        ${bg ? `<img src="${bg}" alt="${escapeHtml(game.name)}" loading="lazy" />` : ""}
      </div>
      <div class="game-info">
        <div class="game-title">${escapeHtml(game.name)}</div>
        <div class="game-meta">
          <span class="game-genre">
            ${(game.genres || []).map((g) => g.name).join(", ") || "—"}
          </span>
          <span class="game-rating">
            ⭐ ${(game.rating || 0).toFixed(1)} / 5
          </span>
        </div>
        <div class="game-platforms">
          ${(game.platforms || [])
            .map((p) => p.platform && p.platform.name)
            .filter(Boolean)
            .join(", ") || "—"}
        </div>
      </div>
    `;

    card.querySelector(".favorite-toggle").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(game.id);
      renderGames(currentGames);
      renderFavorites();
    });

    card.addEventListener("click", () => openGameModal(game));

    gamesListEl.appendChild(card);
  });
}

function renderFavorites() {
  favoritesListEl.innerHTML = "";

  if (!favorites.size) {
    favoritesEmptyEl.style.display = "block";
    return;
  }

  favoritesEmptyEl.style.display = "none";

  const favGames = currentGames.filter((g) => favorites.has(g.id));

  favGames.forEach((game) => {
    const div = document.createElement("article");
    div.className = "game-card";

    div.innerHTML = `
      <div class="game-thumb">
        ${
          game.background_image
            ? `<img src="${game.background_image}" alt="${escapeHtml(game.name)}" loading="lazy" />`
            : ""
        }
      </div>
      <div class="game-info">
        <div class="game-title">${escapeHtml(game.name)}</div>
        <div class="game-meta">
          <span class="game-genre">
            ${(game.genres || []).map((g) => g.name).join(", ") || "—"}
          </span>
          <span class="game-rating">⭐ ${(game.rating || 0).toFixed(1)} / 5</span>
        </div>
      </div>
    `;

    div.addEventListener("click", () => openGameModal(game));
    favoritesListEl.appendChild(div);
  });
}

// ====== MODAL (c загрузкой описания и кнопкой избранного) ======

async function openGameModal(game) {
  const dict = i18n[currentLang];

  document.body.classList.add("modal-open");
  modalEl.classList.remove("hidden");

  // Прелоадер
  modalBodyEl.innerHTML =
    "<p style='font-size:13px;color:var(--text-muted)'>Loading details...</p>";

  try {
    const details = await fetchGameDetails(game.id);

    const rating = (details.rating || 0).toFixed(1);
    const ratingText = dict.ratingText(rating);

    const description =
      (details.description_raw && details.description_raw.trim()) ||
      (details.description && stripHtml(details.description).trim()) ||
      (currentLang === "ru"
        ? "Подробного описания нет, но игра определённо стоит вашего внимания!"
        : "No detailed description, but this game is definitely worth a look!");

    const genres = (details.genres || []).map((g) => g.name).join(", ") || "—";
    const platforms =
      (details.platforms || [])
        .map((p) => p.platform && p.platform.name)
        .filter(Boolean)
        .join(", ") || "—";

    const releaseLabel = currentLang === "ru" ? "Релиз" : "Release";

    const favText = favorites.has(details.id)
      ? dict.modalFavRemove
      : dict.modalFavAdd;

    modalBodyEl.innerHTML = `
      <div class="modal-body-header">
        <div class="modal-cover">
          ${
            details.background_image
              ? `<img src="${details.background_image}" alt="${escapeHtml(details.name)}" />`
              : ""
          }
        </div>
        <div class="modal-main">
          <div class="modal-title">${escapeHtml(details.name)}</div>
          <div class="modal-meta">
            <span>${genres}</span>
            <span>${details.released ? `${releaseLabel}: ${details.released}` : ""}</span>
            <span>${platforms}</span>
            <span class="modal-rating">⭐ ${ratingText}</span>
          </div>
          <div class="modal-desc">${escapeHtml(description)}</div>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn tiny ghost" id="modalFavBtn">${favText}</button>
      </div>
    `;

    const favBtn = document.getElementById("modalFavBtn");
    favBtn.addEventListener("click", () => {
      toggleFavorite(details.id);
      // обновим текст кнопки
      const nowFav = favorites.has(details.id);
      favBtn.textContent = nowFav ? dict.modalFavRemove : dict.modalFavAdd;
      // обновим карточки/избранное
      renderGames(currentGames);
      renderFavorites();
    });
  } catch (e) {
    console.error(e);
    modalBodyEl.innerHTML =
      "<p style='font-size:13px;color:#ff8080'>Error loading game details.</p>";
  }
}

function hideModal() {
  modalEl.classList.add("hidden");
  document.body.classList.remove("modal-open");
}

// ====== FAVORITES STORAGE ======

function loadFavoritesFromStorage() {
  try {
    const raw = localStorage.getItem("gf_favorites");
    if (!raw) return;
    const arr = JSON.parse(raw);
    favorites = new Set(arr);
  } catch (e) {
    console.error(e);
  }
}

function saveFavoritesToStorage() {
  try {
    localStorage.setItem("gf_favorites", JSON.stringify(Array.from(favorites)));
  } catch (e) {
    console.error(e);
  }
}

function toggleFavorite(id) {
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  saveFavoritesToStorage();
}

// ====== HELPERS ======

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stripHtml(html) {
  if (!html) return "";
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
}