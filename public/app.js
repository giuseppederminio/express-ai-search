const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const button = document.getElementById("search-btn");
const clearButton = document.getElementById("clear-btn");
const statusEl = document.getElementById("status");
const aiBox = document.getElementById("ai-answer-box");
const aiText = document.getElementById("ai-answer-text");
const resultsList = document.getElementById("results-list");
const chips = document.querySelectorAll(".chip");
const languageButtons = document.querySelectorAll(".language-button");
const strings = {
  it: {
    title: "Ricerca AI intelligente",
    description: "Per usare le risposte AI e la ricerca web, configura nel file .env la chiave API del provider AI e quella di Tavily.",
    placeholder: "Per esempio: come proteggo un'API Express?",
    search: "Cerca",
    searchLabel: "Cerca nel sito",
    clearSearch: "Cancella ricerca",
    languageLabel: "Lingua del sito e delle risposte",
    suggestions: "Prova:",
    answer: "Risposta AI",
    searching: "Sto cercando sul web...",
    noResults: "Nessun risultato trovato.",
    error: "Errore",
    suggestionLabels: ["API REST con Node", "PostgreSQL o SQLite", "Proteggere il backend"],
    suggestionQueries: [
      "Come creo un'API REST con Node?",
      "È meglio PostgreSQL o SQLite?",
      "Quali sono le buone pratiche per proteggere il backend?",
    ],
  },
  en: {
    title: "Smart AI Search",
    description: "To use AI answers and web search, configure your AI provider API key and Tavily API key in the .env file.",
    placeholder: "For example: how do I secure an Express API?",
    search: "Search",
    searchLabel: "Search the website",
    clearSearch: "Clear search",
    languageLabel: "Website and answer language",
    suggestions: "Try:",
    answer: "AI Answer",
    searching: "Searching the web...",
    noResults: "No results found.",
    error: "Error",
    suggestionLabels: ["REST API with Node", "PostgreSQL or SQLite", "Secure the backend"],
    suggestionQueries: [
      "How do I build a REST API with Node?",
      "Should I choose PostgreSQL or SQLite?",
      "What are best practices for securing my backend?",
    ],
  },
};

const savedLanguage = localStorage.getItem("site-language");
let currentLanguage =
  savedLanguage === "it" || savedLanguage === "en"
    ? savedLanguage
    : navigator.language.toLowerCase().startsWith("it")
      ? "it"
      : "en";

function setLanguage(language) {
  if (!strings[language]) return;

  currentLanguage = language;
  const text = strings[language];
  document.documentElement.lang = language;
  document.title = text.title;
  document.getElementById("page-title").textContent = text.title;
  document.getElementById("page-description").textContent = text.description;
  input.placeholder = text.placeholder;
  input.setAttribute("aria-label", text.searchLabel);
  document.getElementById("search-btn").textContent = text.search;
  clearButton.setAttribute("aria-label", text.clearSearch);
  clearButton.title = text.clearSearch;
  document.getElementById("suggestions-label").textContent = text.suggestions;
  document.getElementById("ai-badge").textContent = text.answer;
  document.querySelector(".language-switch").setAttribute("aria-label", text.languageLabel);

  chips.forEach((chip, index) => {
    chip.textContent = text.suggestionLabels[index];
    chip.dataset.query = text.suggestionQueries[index];
  });

  languageButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  });

  localStorage.setItem("site-language", language);
}

function updateClearButton() {
  clearButton.classList.toggle("hidden", input.value.length === 0);
}

async function runSearch(query) {
  if (!query.trim()) return;

  button.disabled = true;
  statusEl.textContent = strings[currentLanguage].searching;
  statusEl.classList.remove("hidden");
  aiBox.classList.add("hidden");
  resultsList.innerHTML = "";

  try {
    const response = await fetch("/api/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, language: currentLanguage }),
    });

    const data = await response.json();

    if (!response.ok) {
      const message = data.details
        ? `${data.error || "Search request failed"}: ${data.details}`
        : data.error || "Search request failed";
      throw new Error(message);
    }

    statusEl.classList.add("hidden");

    if (data.answer) {
      aiText.textContent = data.answer;
      aiBox.classList.remove("hidden");
    }

    if (!data.results || data.results.length === 0) {
      resultsList.innerHTML = `<p class="status">${escapeHtml(strings[currentLanguage].noResults)}</p>`;
      return;
    }

    resultsList.innerHTML = data.results
      .map(
        (item) => `
        <article class="card">
          <div class="card-meta">${escapeHtml(item.category || "Web result")}</div>
          <h2><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a></h2>
          <p>${escapeHtml(item.content)}</p>
          <div class="tags">
            ${item.tags.map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join("")}
          </div>
        </article>
      `
      )
      .join("");
  } catch (err) {
    statusEl.textContent = `${strings[currentLanguage].error}: ${err.message}`;
  } finally {
    button.disabled = false;
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  runSearch(input.value);
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.isComposing) {
    event.preventDefault();
    form.requestSubmit();
  }
});

input.addEventListener("input", updateClearButton);

clearButton.addEventListener("click", () => {
  input.value = "";
  updateClearButton();
  input.focus();
});

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const q = chip.getAttribute("data-query");
    input.value = q;
    runSearch(q);
  });
});

languageButtons.forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.language));
});

setLanguage(currentLanguage);
updateClearButton();
