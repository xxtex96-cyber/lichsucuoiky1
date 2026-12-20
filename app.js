(() => {
  "use strict";

  const LETTERS = ["A", "B", "C", "D"];
  const PREFS_KEY = "lichsu_quiz_ui_prefs_v4";
  const SESSION_KEY = "lichsu_quiz_session_v1";
  const RING_CIRCUMFERENCE = 2 * Math.PI * 50; // r = 50 => ~314.16
  const MIN_DURATION_MIN = 5;
  const MAX_DURATION_MIN = 60;
  const DEFAULT_DURATION_MIN = 45;
  const WRONG_REVEAL_DELAY_MS = 280;

  const SVG_CHECK = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path class="check-path" d="M5 12.5l4.5 4.5L19 7.5"></path>
    </svg>
  `;

  const SVG_CROSS = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M7 7l10 10M17 7L7 17"></path>
    </svg>
  `;

  const DEFAULT_PREFS = {
    font: "serif",
    size: "md",
    durationMinutes: DEFAULT_DURATION_MIN,
    instantMode: true,
    shuffleOptions: true,
    autoNext: false
  };

  let prefs = loadPrefs();
  let currentSource = QUESTIONS_DATA;
  let deck = [];
  let currentIdx = 0;
  let answers = {}; // { [deckIdx]: optionIdx }
  let flags = new Set();
  let isGraded = false;
  let wasAutoSubmitted = false;
  let isShuffled = false;
  let totalLimitSeconds = prefs.durationMinutes * 60;
  let remainingSeconds = totalLimitSeconds;
  let usedSeconds = 0;
  let deadlineMs = 0;
  let warned5Min = false;
  let warned1Min = false;
  let timerId = null;
  let lastAutoSaveAt = 0;
  let revealCorrectTimeout = null;
  let autoNextTimeout = null;
  let toastTimeout = null;
  let pickerFilter = "all";
  let activeSheet = null;
  let pendingResumePaused = false;

  // DOM refs
  const elHeaderQLabel = document.getElementById("header-q-label");
  const elHeaderDoneLabel = document.getElementById("header-done-label");
  const elProgressBar = document.getElementById("header-progress-bar");
  const elProgressFill = document.getElementById("progress-fill");
  const elBtnPicker = document.getElementById("btn-question-picker");
  const elBtnStatusPill = document.getElementById("btn-status-pill");
  const elStatusPillText = document.getElementById("status-pill-text");
  const elBtnInfo = document.getElementById("btn-info");
  const elBtnFlag = document.getElementById("btn-flag");
  const elBtnTypography = document.getElementById("btn-typography");
  const elAaPopover = document.getElementById("aa-popover");

  const elQuizMain = document.getElementById("quiz-main");
  const elQuestionStage = document.getElementById("question-stage");
  const elQuestionText = document.getElementById("question-text");
  const elInstructionStrip = document.getElementById("instruction-strip");
  const elInstructionBadge = document.getElementById("instruction-badge");
  const elInstructionCopy = document.getElementById("instruction-copy");
  const elOptionsList = document.getElementById("options-list");

  const elBtnPrev = document.getElementById("btn-prev");
  const elBtnGrade = document.getElementById("btn-grade");
  const elBtnGradeText = document.getElementById("btn-grade-text");
  const elBtnRetry = document.getElementById("btn-retry");
  const elBtnNext = document.getElementById("btn-next");

  const elToast = document.getElementById("toast");
  const elBackdrop = document.getElementById("modal-backdrop");

  // Sheets
  const elSheetPicker = document.getElementById("sheet-picker");
  const elPickerSubtitle = document.getElementById("picker-subtitle");
  const elPickerFilters = document.getElementById("picker-filters");
  const elFilterChipWrong = document.getElementById("filter-chip-wrong");
  const elPickerGrid = document.getElementById("picker-grid");

  const elSheetSettings = document.getElementById("sheet-settings");
  const elDurationBadge = document.getElementById("duration-badge");
  const elDurationPresets = document.getElementById("duration-presets");
  const elBtnDurMinus = document.getElementById("btn-dur-minus");
  const elBtnDurPlus = document.getElementById("btn-dur-plus");
  const elChkInstantMode = document.getElementById("chk-instant-mode");
  const elChkShuffleOptions = document.getElementById("chk-shuffle-options");
  const elChkAutoNext = document.getElementById("chk-auto-next");
  const elBtnSettingsShuffle = document.getElementById("btn-settings-shuffle");

  const elSheetRetry = document.getElementById("sheet-retry");
  const elBtnRetryWrongOnly = document.getElementById("btn-retry-wrong-only");
  const elRetryWrongCount = document.getElementById("retry-wrong-count");
  const elBtnRetryShuffle = document.getElementById("btn-retry-shuffle");
  const elBtnRetryOrdered = document.getElementById("btn-retry-ordered");

  const elSheetConfirmGrade = document.getElementById("sheet-confirm-grade");
  const elConfirmGradeDesc = document.getElementById("confirm-grade-desc");
  const elBtnConfirmGradeNow = document.getElementById("btn-confirm-grade-now");

  const elSheetResult = document.getElementById("sheet-result");
  const elResultMessage = document.getElementById("result-message");
  const elScoreRingArc = document.getElementById("score-ring-arc");
  const elResultScoreNum = document.getElementById("result-score-num");
  const elResCorrect = document.getElementById("res-correct");
  const elResWrong = document.getElementById("res-wrong");
  const elResSkip = document.getElementById("res-skip");
  const elResTime = document.getElementById("res-time");
  const elBtnResultReview = document.getElementById("btn-result-review");
  const elBtnResultRetryWrong = document.getElementById("btn-result-retry-wrong");
  const elResultWrongCount = document.getElementById("result-wrong-count");
  const elBtnResultShuffle = document.getElementById("btn-result-shuffle");

  const elSheetResume = document.getElementById("sheet-resume");
  const elResumeSubtitle = document.getElementById("resume-subtitle");
  const elResumeDoneText = document.getElementById("resume-done-text");
  const elResumePctBadge = document.getElementById("resume-pct-badge");
  const elResumeBarFill = document.getElementById("resume-bar-fill");
  const elResumeMeta = document.getElementById("resume-meta");
  const elBtnResumeContinue = document.getElementById("btn-resume-continue");
  const elBtnResumeRestart = document.getElementById("btn-resume-restart");

  /* =========================================================
     Preferences & Visual Settings
     ========================================================= */
  function clampDuration(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return DEFAULT_DURATION_MIN;
    return Math.min(MAX_DURATION_MIN, Math.max(MIN_DURATION_MIN, Math.round(n)));
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = { ...DEFAULT_PREFS, ...JSON.parse(raw) };
        parsed.durationMinutes = clampDuration(parsed.durationMinutes);
        return parsed;
      }
    } catch (_) {}
    return { ...DEFAULT_PREFS };
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  function updateDurationControlsUI() {
    const mins = clampDuration(prefs.durationMinutes);
    elDurationBadge.textContent = `${mins} phút`;
    elDurationPresets.querySelectorAll(".dur-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.duration) === mins);
    });
    elBtnDurMinus.disabled = mins <= MIN_DURATION_MIN;
    elBtnDurPlus.disabled = mins >= MAX_DURATION_MIN;
  }

  function applyVisualPrefs() {
    const root = document.documentElement;
    root.setAttribute("data-font", prefs.font === "sans" ? "sans" : "serif");
    root.setAttribute("data-size", prefs.size);

    elAaPopover.querySelectorAll("[data-size-opt]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sizeOpt === prefs.size);
    });
    elAaPopover.querySelectorAll("[data-font-opt]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.fontOpt === prefs.font);
    });

    elChkInstantMode.checked = !!prefs.instantMode;
    elChkShuffleOptions.checked = !!prefs.shuffleOptions;
    elChkAutoNext.checked = !!prefs.autoNext;
    updateDurationControlsUI();
  }

  /* =========================================================
     Utilities
     ========================================================= */
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.add("is-visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      elToast.classList.remove("is-visible");
    }, 2200);
  }

  function buildDeck(source, shouldShuffleQuestions, shouldShuffleOptions) {
    const list = shouldShuffleQuestions ? shuffle(source) : source.slice();
    return list.map((q) => {
      const opts = q.options.map((text, idx) => ({
        text,
        isCorrect: idx === q.answer
      }));
      const finalOpts = shouldShuffleOptions ? shuffle(opts) : opts;
      return {
        id: q.id,
        question: q.question,
        options: finalOpts.map((o) => o.text),
        answer: finalOpts.findIndex((o) => o.isCorrect)
      };
    });
  }

  function computeStats() {
    const total = deck.length;
    let done = 0;
    let correct = 0;
    let wrong = 0;

    for (let i = 0; i < total; i++) {
      const picked = answers[i];
      if (picked === undefined) continue;
      done++;
      if (picked === deck[i].answer) correct++;
      else wrong++;
    }

    return {
      total,
      done,
      correct,
      wrong,
      unanswered: total - done
    };
  }

  function isQuestionEvaluated(idx) {
    if (isGraded) return true;
    return prefs.instantMode && answers[idx] !== undefined;
  }

  /* =========================================================
     Auto-Save & Resume Session (localStorage)
     ========================================================= */
  function hasMeaningfulProgress() {
    return Object.keys(answers).length > 0 || flags.size > 0 || isGraded;
  }

  function saveSession(force = false) {
    if (!deck.length) return;
    if (!hasMeaningfulProgress()) {
      clearSavedSession();
      return;
    }
    const now = Date.now();
    if (!force && now - lastAutoSaveAt < 1200) return;
    lastAutoSaveAt = now;

    try {
      const payload = {
        version: 1,
        savedAt: now,
        deck,
        sourceIds: currentSource.map((q) => q.id),
        isShuffled,
        currentIdx,
        answers,
        flags: Array.from(flags),
        isGraded,
        wasAutoSubmitted,
        totalLimitSeconds,
        remainingSeconds,
        usedSeconds
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function clearSavedSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function loadSavedSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.version !== 1 || !Array.isArray(data.deck) || data.deck.length === 0) {
        return null;
      }
      const validDeck = data.deck.every(
        (item) =>
          item &&
          typeof item.question === "string" &&
          Array.isArray(item.options) &&
          item.options.length >= 2 &&
          Number.isInteger(item.answer) &&
          item.answer >= 0 &&
          item.answer < item.options.length
      );
      if (!validDeck) return null;

      const cleanAnswers = {};
      if (data.answers && typeof data.answers === "object") {
        Object.keys(data.answers).forEach((k) => {
          const idx = Number(k);
          const picked = Number(data.answers[k]);
          if (
            Number.isInteger(idx) &&
            idx >= 0 &&
            idx < data.deck.length &&
            Number.isInteger(picked) &&
            picked >= 0 &&
            picked < data.deck[idx].options.length
          ) {
            cleanAnswers[idx] = picked;
          }
        });
      }

      const cleanFlags = Array.isArray(data.flags)
        ? data.flags.filter((f) => Number.isInteger(f) && f >= 0 && f < data.deck.length)
        : [];

      const hasProgress =
        Object.keys(cleanAnswers).length > 0 || cleanFlags.length > 0 || !!data.isGraded;
      if (!hasProgress) return null;

      return {
        savedAt: Number(data.savedAt) || Date.now(),
        deck: data.deck,
        sourceIds: Array.isArray(data.sourceIds) ? data.sourceIds : [],
        isShuffled: !!data.isShuffled,
        currentIdx: Math.min(data.deck.length - 1, Math.max(0, Number(data.currentIdx) || 0)),
        answers: cleanAnswers,
        flags: cleanFlags,
        isGraded: !!data.isGraded,
        wasAutoSubmitted: !!data.wasAutoSubmitted,
        totalLimitSeconds: Math.max(60, Number(data.totalLimitSeconds) || prefs.durationMinutes * 60),
        remainingSeconds: Math.max(0, Number(data.remainingSeconds) || 0),
        usedSeconds: Math.max(0, Number(data.usedSeconds) || 0)
      };
    } catch (_) {
      return null;
    }
  }

  function formatSavedAtLabel(ts) {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return "Lưu tự động vừa xong";
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const today = new Date();
    const isSameDay =
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear();
    if (isSameDay) return `Đã lưu tự động lúc ${hh}:${mm}`;
    const dd = String(d.getDate()).padStart(2, "0");
    const mo = String(d.getMonth() + 1).padStart(2, "0");
    return `Đã lưu tự động lúc ${hh}:${mm} ngày ${dd}/${mo}`;
  }

  /* =========================================================
     Countdown Timer (Default 45 min, max 60 min, auto-submit)
     ========================================================= */
  function syncCountdown() {
    if (isGraded || pendingResumePaused) return;
    const nextRemaining = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
    const prevSec = remainingSeconds;
    remainingSeconds = nextRemaining;
    usedSeconds = Math.min(totalLimitSeconds, Math.max(0, totalLimitSeconds - remainingSeconds));
    updateStatusPill();

    if (prevSec !== remainingSeconds && remainingSeconds % 5 === 0) {
      saveSession(false);
    }

    if (remainingSeconds <= 300 && remainingSeconds > 60 && !warned5Min && totalLimitSeconds > 300) {
      warned5Min = true;
      showToast("Còn 5 phút làm bài");
    } else if (remainingSeconds <= 60 && remainingSeconds > 0 && !warned1Min && totalLimitSeconds > 60) {
      warned1Min = true;
      showToast("Còn 1 phút — hết giờ sẽ tự nộp");
    }

    if (remainingSeconds <= 0) {
      gradeExam({ autoSubmitted: true });
    }
  }

  function startCountdown(customTotalSec = null, customRemainingSec = null, customUsedSec = 0) {
    stopTimer();
    totalLimitSeconds = customTotalSec !== null ? customTotalSec : clampDuration(prefs.durationMinutes) * 60;
    remainingSeconds = customRemainingSec !== null ? customRemainingSec : totalLimitSeconds;
    usedSeconds = customUsedSec;
    warned5Min = remainingSeconds <= 300;
    warned1Min = remainingSeconds <= 60;
    deadlineMs = Date.now() + remainingSeconds * 1000;
    updateStatusPill();
    if (!isGraded && !pendingResumePaused) {
      timerId = setInterval(syncCountdown, 250);
    }
  }

  function resumeCountdownFromPause() {
    pendingResumePaused = false;
    if (isGraded) return;
    if (remainingSeconds <= 0) {
      gradeExam({ autoSubmitted: true });
      return;
    }
    deadlineMs = Date.now() + remainingSeconds * 1000;
    stopTimer();
    timerId = setInterval(syncCountdown, 250);
    updateStatusPill();
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function setDurationMinutes(nextMinutes) {
    const mins = clampDuration(nextMinutes);
    if (mins === prefs.durationMinutes) return;

    prefs.durationMinutes = mins;
    savePrefs();
    updateDurationControlsUI();

    if (isGraded) {
      showToast(`Lần làm tới: ${mins} phút`);
      return;
    }

    const newLimitSeconds = mins * 60;
    const elapsedSoFar = Math.max(0, totalLimitSeconds - remainingSeconds);
    totalLimitSeconds = newLimitSeconds;

    if (newLimitSeconds > elapsedSoFar) {
      remainingSeconds = newLimitSeconds - elapsedSoFar;
      usedSeconds = elapsedSoFar;
    } else {
      remainingSeconds = newLimitSeconds;
      usedSeconds = 0;
    }

    warned5Min = remainingSeconds <= 300;
    warned1Min = remainingSeconds <= 60;
    deadlineMs = Date.now() + remainingSeconds * 1000;
    updateStatusPill();
    saveSession(true);
    showToast(`Thời gian làm bài: ${mins} phút`);
  }

  function updateStatusPill() {
    elBtnStatusPill.classList.remove("is-graded", "is-warn", "is-danger");
    if (isGraded) {
      elStatusPillText.textContent = "Đã nộp";
      elBtnStatusPill.classList.add("is-graded");
      return;
    }

    elStatusPillText.textContent = formatTime(remainingSeconds);
    if (remainingSeconds <= 60) {
      elBtnStatusPill.classList.add("is-danger");
    } else if (remainingSeconds <= 300) {
      elBtnStatusPill.classList.add("is-warn");
    }
  }

  /* =========================================================
     Header & Bottom Bar State
     ========================================================= */
  function updateChrome() {
    const total = deck.length;
    const { done } = computeStats();
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    elHeaderQLabel.textContent = `Câu ${currentIdx + 1}/${total}`;
    elHeaderDoneLabel.textContent = `Đã làm ${done}/${total}`;
    elProgressFill.style.width = `${pct}%`;
    elProgressBar.setAttribute("aria-valuenow", String(pct));

    const flagged = flags.has(currentIdx);
    elBtnFlag.classList.toggle("is-flagged", flagged);
    elBtnFlag.setAttribute("aria-pressed", String(flagged));

    elBtnPrev.disabled = currentIdx <= 0;
    elBtnNext.disabled = currentIdx >= total - 1;

    elBtnGradeText.textContent = isGraded ? "Xem điểm" : "Chấm điểm";
    updateStatusPill();
  }

  /* =========================================================
     Render Question & Options
     ========================================================= */
  function updateInstructionStrip(idx) {
    const item = deck[idx];
    const picked = answers[idx];
    const evaluated = isQuestionEvaluated(idx);

    elInstructionStrip.classList.remove("is-correct-banner", "is-wrong-banner");

    if (!evaluated) {
      elInstructionBadge.textContent = "Trắc nghiệm";
      elInstructionCopy.innerHTML =
        'Chạm vào <strong class="highlight-red">một đáp án đúng nhất</strong> trong 4 đáp án.';
      return;
    }

    if (picked === item.answer) {
      elInstructionStrip.classList.add("is-correct-banner");
      elInstructionBadge.textContent = "Chính xác";
      elInstructionCopy.innerHTML = `<strong class="highlight-ok">Tuyệt vời!</strong> Bạn đã chọn đúng đáp án ${LETTERS[item.answer]}.`;
    } else if (picked !== undefined) {
      elInstructionStrip.classList.add("is-wrong-banner");
      elInstructionBadge.textContent = "Chưa đúng";
      elInstructionCopy.innerHTML = `Bạn chọn <strong class="highlight-err">${LETTERS[picked]}</strong>, đáp án đúng là <strong class="highlight-ok">${LETTERS[item.answer]}</strong>.`;
    } else {
      elInstructionStrip.classList.add("is-wrong-banner");
      elInstructionBadge.textContent = "Bỏ trống";
      elInstructionCopy.innerHTML = `Bạn chưa chọn câu này. Đáp án đúng là <strong class="highlight-ok">${LETTERS[item.answer]}</strong>.`;
    }
  }

  function applyOptionVisualState(buttons, idx, animateFeedback) {
    const item = deck[idx];
    const picked = answers[idx];
    const evaluated = isQuestionEvaluated(idx);

    buttons.forEach((btn, optIdx) => {
      const statusEl = btn.querySelector(".option-status");
      btn.classList.remove(
        "is-selected",
        "is-correct",
        "is-wrong",
        "is-muted",
        "animate-feedback"
      );

      if (!evaluated) {
        btn.disabled = false;
        const selected = picked === optIdx;
        btn.setAttribute("aria-checked", String(selected));
        if (selected) {
          btn.classList.add("is-selected");
          statusEl.innerHTML = SVG_CHECK;
        } else {
          statusEl.innerHTML = "";
        }
      } else {
        btn.disabled = true;
        btn.setAttribute("aria-checked", String(picked === optIdx));
        if (optIdx === item.answer) {
          btn.classList.add("is-correct");
          if (animateFeedback) btn.classList.add("animate-feedback");
          statusEl.innerHTML = SVG_CHECK;
        } else if (optIdx === picked) {
          btn.classList.add("is-wrong");
          if (animateFeedback) btn.classList.add("animate-feedback");
          statusEl.innerHTML = SVG_CROSS;
        } else {
          btn.classList.add("is-muted");
          statusEl.innerHTML = "";
        }
      }
    });
  }

  function renderQuestion(direction = "fade") {
    const item = deck[currentIdx];
    if (!item) return;

    // Trigger directional slide animation
    elQuestionStage.classList.remove("anim-next", "anim-prev", "anim-fade");
    void elQuestionStage.offsetWidth;
    if (direction === "next") elQuestionStage.classList.add("anim-next");
    else if (direction === "prev") elQuestionStage.classList.add("anim-prev");
    else if (direction === "fade") elQuestionStage.classList.add("anim-fade");

    elQuestionText.innerHTML = item.question;
    updateInstructionStrip(currentIdx);

    elOptionsList.innerHTML = "";
    const frag = document.createDocumentFragment();

    item.options.forEach((optText, optIdx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-card";
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.innerHTML = `
        <span class="option-badge">${LETTERS[optIdx]}</span>
        <span class="option-text">${optText}</span>
        <span class="option-status" aria-hidden="true"></span>
      `;
      btn.addEventListener("click", () => handleSelectOption(optIdx));
      frag.appendChild(btn);
    });

    elOptionsList.appendChild(frag);
    const buttons = elOptionsList.querySelectorAll(".option-card");
    applyOptionVisualState(buttons, currentIdx, false);
    updateChrome();

    // Scroll main area to top smoothly if needed on small screens
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSelectOption(optIdx) {
    if (isQuestionEvaluated(currentIdx)) return;

    clearTimeout(autoNextTimeout);
    clearTimeout(revealCorrectTimeout);
    answers[currentIdx] = optIdx;

    const item = deck[currentIdx];
    const buttons = elOptionsList.querySelectorAll(".option-card");

    if (prefs.instantMode && optIdx !== item.answer) {
      // Step 1: Immediately show chosen wrong option in red with shake
      buttons.forEach((btn, idx) => {
        const statusEl = btn.querySelector(".option-status");
        btn.disabled = true;
        btn.classList.remove("is-selected", "is-correct", "is-wrong", "is-muted", "animate-feedback");
        btn.setAttribute("aria-checked", String(idx === optIdx));
        if (idx === optIdx) {
          btn.classList.add("is-wrong", "animate-feedback");
          statusEl.innerHTML = SVG_CROSS;
        } else {
          statusEl.innerHTML = "";
        }
      });

      elInstructionStrip.classList.remove("is-correct-banner");
      elInstructionStrip.classList.add("is-wrong-banner");
      elInstructionBadge.textContent = "Chưa đúng";
      elInstructionCopy.innerHTML = `Bạn chọn <strong class="highlight-err">${LETTERS[optIdx]}</strong> — đang hiện đáp án đúng...`;
      updateChrome();

      // Step 2: Briefly afterwards, reveal the true answer in green
      const targetIdx = currentIdx;
      revealCorrectTimeout = setTimeout(() => {
        if (currentIdx !== targetIdx) return;
        const currentButtons = elOptionsList.querySelectorAll(".option-card");
        currentButtons.forEach((btn, idx) => {
          const statusEl = btn.querySelector(".option-status");
          if (idx === item.answer) {
            btn.classList.add("is-correct", "animate-feedback");
            statusEl.innerHTML = SVG_CHECK;
          } else if (idx !== optIdx) {
            btn.classList.add("is-muted");
          }
        });
        updateInstructionStrip(targetIdx);
      }, WRONG_REVEAL_DELAY_MS);
    } else {
      // Correct instant choice OR exam-only mode
      applyOptionVisualState(buttons, currentIdx, prefs.instantMode);
      updateInstructionStrip(currentIdx);
      updateChrome();
    }

    if (prefs.autoNext && currentIdx < deck.length - 1) {
      const delay = prefs.instantMode
        ? optIdx !== item.answer
          ? 1100
          : 780
        : 380;
      autoNextTimeout = setTimeout(() => {
        if (!activeSheet && currentIdx < deck.length - 1) {
          goToQuestion(currentIdx + 1, "next");
        }
      }, delay);
    }
    saveSession(true);
  }

  function goToQuestion(idx, direction = "fade") {
    if (idx < 0 || idx >= deck.length) return;
    clearTimeout(autoNextTimeout);
    clearTimeout(revealCorrectTimeout);
    currentIdx = idx;
    renderQuestion(direction);
    saveSession(true);
  }

  /* =========================================================
     Modals / Sheets & Popover Control
     ========================================================= */
  function closeAaPopover() {
    elAaPopover.classList.add("hidden");
    elBtnTypography.setAttribute("aria-expanded", "false");
    elBtnTypography.classList.remove("is-active");
  }

  function toggleAaPopover() {
    const isHidden = elAaPopover.classList.contains("hidden");
    if (isHidden) {
      closeModal();
      elAaPopover.classList.remove("hidden");
      elBtnTypography.setAttribute("aria-expanded", "true");
      elBtnTypography.classList.add("is-active");
    } else {
      closeAaPopover();
    }
  }

  function openModal(sheetEl) {
    closeAaPopover();
    if (activeSheet && activeSheet !== sheetEl) {
      activeSheet.classList.add("hidden");
    }
    activeSheet = sheetEl;
    elBackdrop.classList.remove("hidden");
    sheetEl.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    if (sheetEl === elSheetPicker) {
      elBtnPicker.setAttribute("aria-expanded", "true");
    } else if (sheetEl === elSheetSettings) {
      elBtnInfo.classList.add("is-active");
    }
  }

  function closeModal() {
    if (!activeSheet) return;
    const wasResumeSheet = activeSheet === elSheetResume;
    activeSheet.classList.add("hidden");
    activeSheet = null;
    elBackdrop.classList.add("hidden");
    document.body.style.overflow = "";
    elBtnPicker.setAttribute("aria-expanded", "false");
    elBtnInfo.classList.remove("is-active");
    if (wasResumeSheet && pendingResumePaused) {
      resumeCountdownFromPause();
    }
  }

  /* =========================================================
     Question Picker Sheet
     ========================================================= */
  function renderPicker() {
    const { total, done, correct, wrong } = computeStats();
    const showGraded = isGraded || (prefs.instantMode && done > 0);

    elPickerSubtitle.textContent = isGraded
      ? `Đúng ${correct}/${total} câu • Sai ${wrong} câu`
      : `Đã làm ${done}/${total} câu • Đánh dấu ${flags.size} câu`;

    elFilterChipWrong.classList.toggle("hidden", !showGraded);
    document.querySelectorAll(".legend-graded").forEach((el) => {
      el.classList.toggle("hidden", !showGraded);
    });

    if (pickerFilter === "wrong" && !showGraded) {
      pickerFilter = "all";
    }

    elPickerFilters.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.filter === pickerFilter);
    });

    elPickerGrid.innerHTML = "";
    const frag = document.createDocumentFragment();
    let count = 0;

    deck.forEach((item, idx) => {
      const picked = answers[idx];
      const evaluated = isQuestionEvaluated(idx);
      const isRight = evaluated && picked === item.answer;
      const isWrongOrMissed = evaluated && picked !== item.answer;

      if (pickerFilter === "unanswered" && picked !== undefined) return;
      if (pickerFilter === "flagged" && !flags.has(idx)) return;
      if (pickerFilter === "wrong" && !isWrongOrMissed) return;

      count++;
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "picker-tile";
      tile.textContent = String(idx + 1);
      tile.setAttribute("aria-label", `Đi tới câu ${idx + 1}`);

      if (idx === currentIdx) tile.classList.add("is-current");
      if (flags.has(idx)) tile.classList.add("is-flagged");

      if (evaluated) {
        if (isRight) tile.classList.add("is-correct");
        else if (picked !== undefined) tile.classList.add("is-wrong");
      } else if (picked !== undefined) {
        tile.classList.add("is-answered");
      }

      tile.addEventListener("click", () => {
        closeModal();
        if (idx !== currentIdx) {
          goToQuestion(idx, "fade");
        }
      });

      frag.appendChild(tile);
    });

    if (count === 0) {
      const empty = document.createElement("div");
      empty.className = "picker-empty";
      empty.textContent =
        pickerFilter === "flagged"
          ? "Chưa có câu hỏi nào được đánh dấu."
          : pickerFilter === "unanswered"
          ? "Bạn đã hoàn thành tất cả câu hỏi!"
          : "Không có câu hỏi sai nào.";
      frag.appendChild(empty);
    }

    elPickerGrid.appendChild(frag);
  }

  /* =========================================================
     Grading & Result Sheet
     ========================================================= */
  function getWrongOrSkippedSource() {
    const wrongIds = new Set();
    deck.forEach((item, idx) => {
      const picked = answers[idx];
      if (isGraded) {
        if (picked !== item.answer) wrongIds.add(item.id);
      } else if (picked !== undefined && picked !== item.answer) {
        wrongIds.add(item.id);
      }
    });
    return QUESTIONS_DATA.filter((q) => wrongIds.has(q.id));
  }

  function animateResultRingAndScore(scoreOutOf10, ratio) {
    elScoreRingArc.style.transition = "none";
    elScoreRingArc.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
    void elScoreRingArc.getBoundingClientRect();

    let ringColor = "var(--teal)";
    if (scoreOutOf10 >= 8) ringColor = "var(--ok-badge)";
    else if (scoreOutOf10 < 5) ringColor = "var(--err-badge)";
    elScoreRingArc.style.stroke = ringColor;

    elScoreRingArc.style.transition =
      "stroke-dashoffset 0.85s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.3s ease";
    const targetOffset = RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, ratio)));
    requestAnimationFrame(() => {
      elScoreRingArc.style.strokeDashoffset = String(targetOffset);
    });

    const duration = 680;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      elResultScoreNum.textContent = (scoreOutOf10 * eased).toFixed(1);
      if (t < 1) requestAnimationFrame(tick);
      else elResultScoreNum.textContent = scoreOutOf10.toFixed(1);
    }
    requestAnimationFrame(tick);
  }

  function openResultSheet() {
    const { total, correct, wrong, unanswered } = computeStats();
    const ratio = total > 0 ? correct / total : 0;
    const score = ratio * 10;

    let msg = "Cố gắng ôn thêm nhé!";
    if (wasAutoSubmitted) {
      msg = "Hết giờ làm bài — hệ thống đã tự động nộp bài.";
    } else if (score >= 9) {
      msg = "Xuất sắc! Bạn nắm kiến thức cực vững.";
    } else if (score >= 8) {
      msg = "Rất tốt! Kết quả rất ấn tượng.";
    } else if (score >= 6.5) {
      msg = "Khá tốt! Xem lại vài câu sai nhé.";
    } else if (score >= 5) {
      msg = "Đạt yêu cầu — hãy ôn lại các câu chưa đúng.";
    }

    elResultMessage.textContent = msg;
    elResCorrect.textContent = String(correct);
    elResWrong.textContent = String(wrong);
    elResSkip.textContent = String(unanswered);
    elResTime.textContent = formatTime(usedSeconds);

    const wrongSubset = getWrongOrSkippedSource();
    elResultWrongCount.textContent = String(wrongSubset.length);
    elBtnResultRetryWrong.classList.toggle("hidden", wrongSubset.length === 0);

    openModal(elSheetResult);
    animateResultRingAndScore(score, ratio);
  }

  function gradeExam(options = {}) {
    if (isGraded) return;
    clearTimeout(revealCorrectTimeout);
    clearTimeout(autoNextTimeout);
    wasAutoSubmitted = !!options.autoSubmitted;
    if (wasAutoSubmitted) {
      remainingSeconds = 0;
      usedSeconds = totalLimitSeconds;
    } else {
      usedSeconds = Math.min(totalLimitSeconds, Math.max(0, totalLimitSeconds - remainingSeconds));
    }
    isGraded = true;
    stopTimer();
    closeModal();
    closeAaPopover();

    const buttons = elOptionsList.querySelectorAll(".option-card");
    applyOptionVisualState(buttons, currentIdx, true);
    updateInstructionStrip(currentIdx);
    updateChrome();
    saveSession(true);
    openResultSheet();
    if (wasAutoSubmitted) {
      showToast("Đã hết giờ — bài đã tự động nộp");
    }
  }

  function handleGradeButtonClick() {
    if (isGraded) {
      openResultSheet();
      return;
    }
    const { total, done, unanswered } = computeStats();
    if (unanswered > 0) {
      elConfirmGradeDesc.textContent = `Bạn đã làm ${done}/${total} câu (còn ${unanswered} câu chưa chọn). Bạn có muốn chấm điểm ngay không?`;
      openModal(elSheetConfirmGrade);
    } else {
      gradeExam();
    }
  }

  /* =========================================================
     Session Lifecycle
     ========================================================= */
  function startSession(source, shouldShuffleQuestions, toastMessage) {
    clearTimeout(autoNextTimeout);
    clearTimeout(revealCorrectTimeout);
    clearSavedSession();
    pendingResumePaused = false;
    currentSource = source;
    isShuffled = shouldShuffleQuestions;
    deck = buildDeck(currentSource, isShuffled, prefs.shuffleOptions);
    currentIdx = 0;
    answers = {};
    flags = new Set();
    isGraded = false;
    wasAutoSubmitted = false;
    pickerFilter = "all";

    startCountdown();
    renderQuestion("fade");

    if (toastMessage) {
      showToast(toastMessage);
    }
  }

  function restoreSavedSession(saved) {
    clearTimeout(autoNextTimeout);
    clearTimeout(revealCorrectTimeout);
    const idSet = new Set(saved.sourceIds);
    const matchedSource = QUESTIONS_DATA.filter((q) => idSet.has(q.id));
    currentSource = matchedSource.length > 0 ? matchedSource : QUESTIONS_DATA;
    isShuffled = saved.isShuffled;
    deck = saved.deck;
    currentIdx = saved.currentIdx;
    answers = saved.answers;
    flags = new Set(saved.flags);
    isGraded = saved.isGraded;
    wasAutoSubmitted = saved.wasAutoSubmitted;
    pickerFilter = "all";

    pendingResumePaused = !isGraded;
    startCountdown(saved.totalLimitSeconds, saved.remainingSeconds, saved.usedSeconds);
    renderQuestion("fade");
    openResumeSheet(saved);
  }

  function openResumeSheet(saved) {
    const { total, done, correct, wrong } = computeStats();
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    elResumeSubtitle.textContent = formatSavedAtLabel(saved.savedAt);
    elResumeDoneText.textContent = `Đã làm ${done}/${total} câu`;
    elResumePctBadge.textContent = `${pct}%`;
    elResumeBarFill.style.width = `${pct}%`;

    elResumeMeta.innerHTML = "";
    const addChip = (text, cls = "") => {
      const span = document.createElement("span");
      span.className = cls ? `resume-chip ${cls}` : "resume-chip";
      span.textContent = text;
      elResumeMeta.appendChild(span);
    };

    addChip(`Đang ở Câu ${currentIdx + 1}`, "is-teal");
    if (isGraded) {
      const score = total > 0 ? ((correct / total) * 10).toFixed(1) : "0.0";
      addChip(`Đã nộp • ${score}đ`, "is-ok");
    } else {
      addChip(`Còn ${formatTime(remainingSeconds)}`);
    }
    if (isGraded || (prefs.instantMode && done > 0)) {
      addChip(`Đúng ${correct}`, "is-ok");
      if (wrong > 0) addChip(`Sai ${wrong}`, "is-err");
    }
    if (flags.size > 0) {
      addChip(`Đánh dấu ${flags.size}`);
    }

    elBtnResumeContinue.textContent = isGraded ? "Xem lại bài đã nộp" : "Tiếp tục làm bài";
    openModal(elSheetResume);
  }

  function openRetrySheet() {
    const wrongSubset = getWrongOrSkippedSource();
    elRetryWrongCount.textContent = String(wrongSubset.length);
    elBtnRetryWrongOnly.classList.toggle("hidden", wrongSubset.length === 0);
    openModal(elSheetRetry);
  }

  /* =========================================================
     Event Listeners
     ========================================================= */
  elBtnPicker.addEventListener("click", () => {
    renderPicker();
    openModal(elSheetPicker);
  });

  elBtnStatusPill.addEventListener("click", () => {
    if (isGraded) {
      openResultSheet();
    } else {
      updateDurationControlsUI();
      openModal(elSheetSettings);
    }
  });

  elBtnInfo.addEventListener("click", () => {
    updateDurationControlsUI();
    openModal(elSheetSettings);
  });

  elDurationPresets.addEventListener("click", (e) => {
    const btn = e.target.closest(".dur-btn");
    if (!btn) return;
    setDurationMinutes(Number(btn.dataset.duration));
  });

  elBtnDurMinus.addEventListener("click", () => {
    setDurationMinutes(prefs.durationMinutes - 5);
  });

  elBtnDurPlus.addEventListener("click", () => {
    setDurationMinutes(prefs.durationMinutes + 5);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      saveSession(true);
    } else if (!isGraded && !pendingResumePaused) {
      syncCountdown();
    }
  });

  window.addEventListener("pagehide", () => saveSession(true));
  window.addEventListener("beforeunload", () => saveSession(true));

  elBtnFlag.addEventListener("click", () => {
    if (flags.has(currentIdx)) {
      flags.delete(currentIdx);
      showToast(`Đã bỏ đánh dấu câu ${currentIdx + 1}`);
    } else {
      flags.add(currentIdx);
      showToast(`Đã đánh dấu câu ${currentIdx + 1}`);
    }
    updateChrome();
    saveSession(true);
  });

  elBtnTypography.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleAaPopover();
  });

  elAaPopover.addEventListener("click", (e) => {
    e.stopPropagation();
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    if (btn.dataset.sizeOpt) prefs.size = btn.dataset.sizeOpt;
    if (btn.dataset.fontOpt) prefs.font = btn.dataset.fontOpt;
    savePrefs();
    applyVisualPrefs();
  });

  document.addEventListener("click", (e) => {
    if (
      !elAaPopover.classList.contains("hidden") &&
      !elAaPopover.contains(e.target) &&
      e.target !== elBtnTypography
    ) {
      closeAaPopover();
    }
  });

  // Bottom bar buttons
  elBtnPrev.addEventListener("click", () => {
    if (currentIdx > 0) goToQuestion(currentIdx - 1, "prev");
  });

  elBtnNext.addEventListener("click", () => {
    if (currentIdx < deck.length - 1) goToQuestion(currentIdx + 1, "next");
  });

  elBtnGrade.addEventListener("click", handleGradeButtonClick);
  elBtnRetry.addEventListener("click", openRetrySheet);

  // Picker filters
  elPickerFilters.addEventListener("click", (e) => {
    const chip = e.target.closest(".filter-chip");
    if (!chip) return;
    pickerFilter = chip.dataset.filter;
    renderPicker();
  });

  // Settings toggles
  elChkInstantMode.addEventListener("change", () => {
    prefs.instantMode = elChkInstantMode.checked;
    savePrefs();
    const buttons = elOptionsList.querySelectorAll(".option-card");
    applyOptionVisualState(buttons, currentIdx, false);
    updateInstructionStrip(currentIdx);
    showToast(
      prefs.instantMode
        ? "Đã bật: Chấm ngay khi chọn đáp án"
        : "Đã bật: Chế độ thi (chấm khi bấm Chấm điểm)"
    );
  });

  elChkShuffleOptions.addEventListener("change", () => {
    prefs.shuffleOptions = elChkShuffleOptions.checked;
    savePrefs();
    const { done } = computeStats();
    if (done === 0 && !isGraded) {
      deck = buildDeck(currentSource, isShuffled, prefs.shuffleOptions);
      renderQuestion("fade");
      showToast(
        prefs.shuffleOptions
          ? "Đã bật xáo trộn đáp án A, B, C, D"
          : "Đã tắt xáo trộn đáp án A, B, C, D"
      );
    } else {
      showToast(
        prefs.shuffleOptions
          ? "Sẽ xáo trộn đáp án A, B, C, D khi làm mới"
          : "Đã tắt xáo trộn đáp án cho lần làm mới"
      );
    }
  });

  elChkAutoNext.addEventListener("change", () => {
    prefs.autoNext = elChkAutoNext.checked;
    savePrefs();
    showToast(
      prefs.autoNext ? "Đã bật tự chuyển câu tiếp theo" : "Đã tắt tự chuyển câu"
    );
  });

  elBtnSettingsShuffle.addEventListener("click", () => {
    closeModal();
    startSession(QUESTIONS_DATA, true, `Đã xáo trộn ${QUESTIONS_DATA.length} câu hỏi`);
  });

  // Retry sheet actions
  elBtnRetryWrongOnly.addEventListener("click", () => {
    const subset = getWrongOrSkippedSource();
    closeModal();
    if (subset.length > 0) {
      startSession(subset, true, `Ôn lại ${subset.length} câu chưa đúng`);
    }
  });

  elBtnRetryShuffle.addEventListener("click", () => {
    closeModal();
    startSession(QUESTIONS_DATA, true, `Đã xáo trộn ${QUESTIONS_DATA.length} câu hỏi`);
  });

  elBtnRetryOrdered.addEventListener("click", () => {
    closeModal();
    startSession(QUESTIONS_DATA, false, "Đã đặt lại từ câu 1");
  });

  // Confirm grade & Result sheet actions
  elBtnConfirmGradeNow.addEventListener("click", () => gradeExam());

  elBtnResultReview.addEventListener("click", () => {
    closeModal();
  });

  elBtnResultRetryWrong.addEventListener("click", () => {
    const subset = getWrongOrSkippedSource();
    closeModal();
    if (subset.length > 0) {
      startSession(subset, true, `Ôn lại ${subset.length} câu chưa đúng`);
    }
  });

  elBtnResultShuffle.addEventListener("click", () => {
    closeModal();
    startSession(QUESTIONS_DATA, true, `Đã xáo trộn ${QUESTIONS_DATA.length} câu hỏi`);
  });

  // Resume sheet actions
  elBtnResumeContinue.addEventListener("click", () => {
    closeModal();
    showToast(isGraded ? "Đang xem lại bài đã nộp" : "Đã khôi phục bài làm trước");
  });

  elBtnResumeRestart.addEventListener("click", () => {
    pendingResumePaused = false;
    closeModal();
    startSession(QUESTIONS_DATA, false, "Đã xóa bài cũ — bắt đầu làm lại");
  });

  // Close buttons & backdrop
  elBackdrop.addEventListener("click", closeModal);
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeAaPopover();
      return;
    }
    if (activeSheet || !elAaPopover.classList.contains("hidden")) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key.toLowerCase();
    if (e.key === "ArrowLeft") {
      if (currentIdx > 0) goToQuestion(currentIdx - 1, "prev");
    } else if (e.key === "ArrowRight") {
      if (currentIdx < deck.length - 1) goToQuestion(currentIdx + 1, "next");
    } else if (key === "a" || key === "1") {
      handleSelectOption(0);
    } else if (key === "b" || key === "2") {
      handleSelectOption(1);
    } else if (key === "c" || key === "3") {
      handleSelectOption(2);
    } else if (key === "d" || key === "4") {
      handleSelectOption(3);
    } else if (key === "f") {
      elBtnFlag.click();
    }
  });

  // Touch swipe navigation on mobile
  let touchStartX = 0;
  let touchStartY = 0;
  let touchTracking = false;

  elQuizMain.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1 || activeSheet) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchTracking = true;
    },
    { passive: true }
  );

  elQuizMain.addEventListener(
    "touchend",
    (e) => {
      if (!touchTracking || e.changedTouches.length !== 1) return;
      touchTracking = false;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 58 && Math.abs(dy) < 48) {
        if (dx < 0 && currentIdx < deck.length - 1) {
          goToQuestion(currentIdx + 1, "next");
        } else if (dx > 0 && currentIdx > 0) {
          goToQuestion(currentIdx - 1, "prev");
        }
      }
    },
    { passive: true }
  );

  // Sync exact visible viewport height (fixes Zalo / Android in-app WebView height drift)
  function syncViewportHeight() {
    const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    if (h > 0) {
      document.documentElement.style.setProperty("--app-h", `${Math.round(h)}px`);
    }
  }

  window.addEventListener("resize", syncViewportHeight, { passive: true });
  window.addEventListener("orientationchange", syncViewportHeight, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewportHeight, { passive: true });
  }

  // Init
  syncViewportHeight();
  applyVisualPrefs();
  const savedSession = loadSavedSession();
  if (savedSession) {
    restoreSavedSession(savedSession);
  } else {
    startSession(QUESTIONS_DATA, false);
  }
})();
