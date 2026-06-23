"use strict";

// Curated C-level / breakfast all-hands buzzwords.
const PHRASES = [
  "Firmě se nedaří",
  "Probraly se výsledky auditu",
  "O auditu nepadlo slovo",
  "Nebude firemní teambuilding",
  "Menší pravidelnost snídaní",
  "Mistroství světa",
  "Problémy v zahraničí",
  "Neslyším CFO",
  "Máme vypnutý mikrofon",
  "Nesdílíme obraz",
  "Jižní Amerika",
  "Někdo byl někde na výletě",
  "Hiring freeze",
  "Omezený rozpočet",
  "Něco o firemních benefitech",
  "Chlebíčky",
  "Můžete to zopakovat?",
  "CEO se doptává na detaily",
  "Jaktože se nám to nepovedlo?",
  "Pes/dítě/manželka v pozadí",
  "Vrátíme se k tomu příště",
  "Děkujeme celému týmu",
  "Náročný trh / makro situace",
  "Konkurence nás dohání",
  "Optimalizace nákladů",
  "Nová strategie / směr",
  "Roadmapa na další kvartál",
  "Zaměřujeme se na zákazníka",
  "Zpoždění projektu",
  "Něco o naplněnosti kuchyněk",
  "Memes v prezentaci",
  "Nahráváme to vůbec?",
  "Slide se zasekl",
  "Prezentace přetáhne čas",
  "Q&A, ale nikdo se neptá",
  "Padne slovo 'synergie'",
  "Někdo jí nahlas do mikrofonu",
  "Sliby do budoucna",
  "Anketa, do které nikdo nehlasuje",
  "Padne slovo 'transparentně'",
  "Dnešní snídaně se plánovala náhle",
  "Budeme propouštět",
  "Firemní pantofle",
];

const GRID_SIZE = 5;
const CELL_COUNT = GRID_SIZE * GRID_SIZE; // 25
const FREE_INDEX = 12; // center of a 5x5 grid
const FREE_LABEL = "Tohle automaticky máš 📺";
const STORAGE_KEY = "breakfast-bingo-state";

// Pre-computed winning lines (indices into the 25-cell grid).
const WIN_LINES = buildWinLines();

const boardEl = document.getElementById("board");
const newCardBtn = document.getElementById("new-card");
const celebrationEl = document.getElementById("celebration");
const celebrationTextEl = document.getElementById("celebration-text");
const celebrationDismissBtn = document.getElementById("celebration-dismiss");

let state = null; // { cells: [{ text, marked }], won: bool }

init();

function init() {
  state = loadState() || newCardState();
  render();
  newCardBtn.addEventListener("click", onNewCard);
  celebrationDismissBtn.addEventListener("click", () => {
    celebrationEl.hidden = true;
  });
}

function buildWinLines() {
  const lines = [];
  // Rows and columns.
  for (let i = 0; i < GRID_SIZE; i++) {
    const row = [];
    const col = [];
    for (let j = 0; j < GRID_SIZE; j++) {
      row.push(i * GRID_SIZE + j);
      col.push(j * GRID_SIZE + i);
    }
    lines.push(row, col);
  }
  // Diagonals.
  const diag1 = [];
  const diag2 = [];
  for (let i = 0; i < GRID_SIZE; i++) {
    diag1.push(i * GRID_SIZE + i);
    diag2.push(i * GRID_SIZE + (GRID_SIZE - 1 - i));
  }
  lines.push(diag1, diag2);
  return lines;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function newCardState() {
  const picks = shuffle(PHRASES).slice(0, CELL_COUNT - 1); // 24 phrases
  const cells = [];
  let p = 0;
  for (let i = 0; i < CELL_COUNT; i++) {
    if (i === FREE_INDEX) {
      cells.push({ text: FREE_LABEL, marked: true, free: true });
    } else {
      cells.push({ text: picks[p++], marked: false, free: false });
    }
  }
  return { cells, won: false };
}

function render() {
  boardEl.innerHTML = "";
  state.cells.forEach((cell, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cell";
    btn.setAttribute("role", "gridcell");
    btn.textContent = cell.text;
    if (cell.free) btn.classList.add("free");
    if (cell.marked) btn.classList.add("marked");
    btn.setAttribute("aria-pressed", String(cell.marked));
    if (!cell.free) {
      btn.addEventListener("click", () => toggleCell(index));
    }
    boardEl.appendChild(btn);
  });
  highlightWins();
}

function toggleCell(index) {
  const cell = state.cells[index];
  if (cell.free) return;
  cell.marked = !cell.marked;
  saveState();
  render();
  checkWin();
}

function getWinningLines() {
  return WIN_LINES.filter((line) => line.every((i) => state.cells[i].marked));
}

function isFullCard() {
  return state.cells.every((c) => c.marked);
}

function highlightWins() {
  const winning = new Set();
  getWinningLines().forEach((line) => line.forEach((i) => winning.add(i)));
  const cellEls = boardEl.querySelectorAll(".cell");
  winning.forEach((i) => cellEls[i] && cellEls[i].classList.add("win"));
}

function checkWin() {
  const lines = getWinningLines();
  if (lines.length === 0) {
    state.won = false;
    saveState();
    return;
  }
  // Only celebrate on a *new* win, not on every subsequent mark.
  if (!state.won) {
    state.won = true;
    saveState();
    celebrate(
      isFullCard()
        ? "Full card! You absolute legend."
        : "Five in a row — you called it.",
    );
  } else if (isFullCard()) {
    celebrate("Full card! You absolute legend.");
  }
}

function celebrate(message) {
  celebrationTextEl.textContent = message;
  celebrationEl.hidden = false;
}

function onNewCard() {
  const confirmed = confirm(
    "Start a fresh card? Your current marks will be cleared.",
  );
  if (!confirmed) return;
  state = newCardState();
  celebrationEl.hidden = true;
  saveState();
  render();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Storage unavailable (private mode, etc.) — game still works in-memory.
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !Array.isArray(parsed.cells) ||
      parsed.cells.length !== CELL_COUNT
    ) {
      return null;
    }
    return parsed;
  } catch (e) {
    return null;
  }
}
