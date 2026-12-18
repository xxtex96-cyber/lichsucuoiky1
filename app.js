(() => {
  "use strict";

  const LETTERS = ["A", "B", "C", "D"];
  const THEME_KEY = "lichsu_theme_minimal_v1";

  let currentSource = QUESTIONS_DATA;
  let deck = [];
  let answers = {}; // { [deckIdx]: selectedOptionIdx }
  let isShuffled = false;

  const elQuizList = document.getElementById("quiz-list");
  const elCountDone = document.getElementById("count-done");
  const elCountTotal = document.getElementById("count-total");
  const elCountCorrect = document.getElementById("count-correct");
  const elCountWrong = document.getElementById("count-wrong");
  const elProgressFill = document.getElementById("progress-fill");
  const elSummaryText = document.getElementById("summary-text");
  const elChkShuffleOptions = document.getElementById("chk-shuffle-options");
  const elBtnShuffle = document.getElementById("btn-shuffle");
  const elBtnShuffleBottom = document.getElementById("btn-shuffle-bottom");
  const elBtnReset = document.getElementById("btn-reset");
  const elBtnRetryWrongTop = document.getElementById("btn-retry-wrong-top");
  const elBtnRetryWrong = document.getElementById("btn-retry-wrong");
  const elWrongCountTop = document.getElementById("wrong-count-top");
  const elWrongCountBottom = document.getElementById("wrong-count-bottom");
  const elBtnTheme = document.getElementById("btn-theme");
  const elIconSun = document.getElementById("icon-sun");
  const elIconMoon = document.getElementById("icon-moon");

  // Theme (defaults to soothing dark mode)
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {}
    const isDark = theme === "dark";
    elIconSun.classList.toggle("hidden", !isDark);
    elIconMoon.classList.toggle("hidden", isDark);
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (_) {}
    applyTheme(saved === "light" ? "light" : "dark");
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildDeck(source, shuffleQuestions, shuffleOptions) {
    const list = shuffleQuestions ? shuffle(source) : source.slice();
    return list.map((q) => {
      const opts = q.options.map((text, idx) => ({
        text,
        isCorrect: idx === q.answer
      }));
      const finalOpts = shuffleOptions ? shuffle(opts) : opts;
      return {
        id: q.id,
        question: q.question,
        options: finalOpts.map((o) => o.text),
        answer: finalOpts.findIndex((o) => o.isCorrect)
      };
    });
  }

  function updateStats() {
    let correct = 0;
    let wrong = 0;
    const total = deck.length;

    for (let i = 0; i < total; i++) {
      const picked = answers[i];
      if (picked === undefined) continue;
      if (picked === deck[i].answer) correct++;
      else wrong++;
    }

    const done = correct + wrong;
    const pctDone = total > 0 ? (done / total) * 100 : 0;

    elCountDone.textContent = done;
    elCountTotal.textContent = total;
    elCountCorrect.textContent = correct;
    elCountWrong.textContent = wrong;
    elProgressFill.style.width = `${pctDone}%`;

    elWrongCountTop.textContent = wrong;
    elWrongCountBottom.textContent = wrong;
    elBtnRetryWrongTop.classList.toggle("hidden", wrong === 0);
    elBtnRetryWrong.classList.toggle("hidden", wrong === 0);

    if (done === total && total > 0) {
      const pct = Math.round((correct / total) * 100);
      elSummaryText.textContent = `Hoàn thành: Đúng ${correct}/${total} câu (${pct}%)`;
    } else {
      elSummaryText.textContent = `Đã làm ${done} / ${total} câu — Đúng ${correct}, Sai ${wrong}`;
    }
  }

  function handleSelect(qIdx, optIdx, cardEl) {
    if (answers[qIdx] !== undefined) return;
    answers[qIdx] = optIdx;

    const item = deck[qIdx];
    const buttons = cardEl.querySelectorAll(".opt-btn");

    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      const mark = btn.querySelector(".opt-mark");
      if (idx === item.answer) {
        btn.classList.add("is-correct");
        if (mark) mark.textContent = "✓";
      } else if (idx === optIdx) {
        btn.classList.add("is-wrong");
        if (mark) mark.textContent = "✕";
      } else {
        btn.classList.add("is-muted");
      }
    });

    updateStats();
  }

  function renderQuiz() {
    elQuizList.innerHTML = "";
    const frag = document.createDocumentFragment();

    deck.forEach((item, qIdx) => {
      const card = document.createElement("section");
      card.className = "q-card";
      if (qIdx < 8) {
        card.style.animationDelay = `${qIdx * 30}ms`;
      }

      const title = document.createElement("p");
      title.className = "q-title";
      title.innerHTML = `<span class="q-num">Câu ${qIdx + 1}.</span> ${item.question}`;
      card.appendChild(title);

      const optsWrap = document.createElement("div");
      optsWrap.className = "q-options";

      item.options.forEach((optText, optIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "opt-btn";
        btn.innerHTML = `<span class="opt-key">${LETTERS[optIdx]}</span><span class="opt-text">${optText}</span><span class="opt-mark" aria-hidden="true"></span>`;
        btn.addEventListener("click", () => handleSelect(qIdx, optIdx, card));
        optsWrap.appendChild(btn);
      });

      card.appendChild(optsWrap);
      frag.appendChild(card);
    });

    elQuizList.appendChild(frag);
    updateStats();
  }

  function startSession(source, shouldShuffleQuestions) {
    currentSource = source;
    isShuffled = shouldShuffleQuestions;
    answers = {};
    deck = buildDeck(currentSource, isShuffled, elChkShuffleOptions.checked);
    renderQuiz();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function retryWrongOnly() {
    const wrongIds = new Set();
    deck.forEach((item, idx) => {
      const picked = answers[idx];
      if (picked !== undefined && picked !== item.answer) {
        wrongIds.add(item.id);
      }
    });
    const subset = QUESTIONS_DATA.filter((q) => wrongIds.has(q.id));
    if (subset.length > 0) {
      startSession(subset, true);
    }
  }

  elBtnTheme.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  elBtnShuffle.addEventListener("click", () => startSession(QUESTIONS_DATA, true));
  elBtnShuffleBottom.addEventListener("click", () => startSession(QUESTIONS_DATA, true));
  elBtnReset.addEventListener("click", () => startSession(QUESTIONS_DATA, false));
  elBtnRetryWrongTop.addEventListener("click", retryWrongOnly);
  elBtnRetryWrong.addEventListener("click", retryWrongOnly);
  elChkShuffleOptions.addEventListener("change", () => {
    startSession(currentSource, isShuffled);
  });

  initTheme();
  startSession(QUESTIONS_DATA, false);
})();
