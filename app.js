(() => {
  "use strict";

  const LETTERS = ["A", "B", "C", "D"];
  const PREFS_KEY = "lichsu_quiz_ui_prefs_v5";
  const LAST_MODE_KEY = "lichsu_quiz_last_mode_v2";
  const SESSION_KEY_PREFIX = "lichsu_quiz_session_v2_";
  const UPDATE_NOTICE_KEY = "lichsu_update_notice_v2_seen";

  const RING_CIRCUMFERENCE = 2 * Math.PI * 50; // r = 50 => ~314.16
  const MIN_DURATION_MIN = 5;
  const MAX_DURATION_MIN = 60;
  const DEFAULT_DURATION_MIN = 45;
  const EXAM_DURATION_MIN = 30;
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
  let currentMode = "mcq"; // "mcq" | "tf" | "exam30"
  let deck = [];
  let currentIdx = 0;
  let answers = {}; // mcq: number (0..3), tf: { [stmtIdx]: boolean }
  let flags = new Set();
  let isGraded = false;
  let wasAutoSubmitted = false;
  let isShuffled = false;
  let examMeta = { mcqCount: 20, tfCount: 4 }; // active exam30 composition
  let setupExamMcq = 20;
  let setupExamTf = "random"; // "random" | 3 | 4 | 5

  let totalLimitSeconds = prefs.durationMinutes * 60;
  let remainingSeconds = totalLimitSeconds;
  let usedSeconds = 0;
  let deadlineMs = 0;
  let warned5Min = false;
  let warned1Min = false;
  let timerId = null;
  let lastAutoSaveAt = 0;
  let revealTimeouts = [];
  let autoNextTimeout = null;
  let toastTimeout = null;
  let pickerFilter = "all";
  let activeSheet = null;
  let timerPausedForModal = false;
  let queuedResumeSession = null;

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

  // Mode tabs
  const elTabMcq = document.getElementById("tab-mcq");
  const elTabTf = document.getElementById("tab-tf");
  const elTabExam = document.getElementById("tab-exam");
  const elTabExamLabel = document.getElementById("tab-exam-label");

  // Main stage
  const elQuizMain = document.getElementById("quiz-main");
  const elQuestionStage = document.getElementById("question-stage");
  const elExamPartTag = document.getElementById("exam-part-tag");
  const elQuestionText = document.getElementById("question-text");
  const elTfPassageCard = document.getElementById("tf-passage-card");
  const elInstructionStrip = document.getElementById("instruction-strip");
  const elInstructionBadge = document.getElementById("instruction-badge");
  const elInstructionCopy = document.getElementById("instruction-copy");
  const elOptionsList = document.getElementById("options-list");
  const elTfList = document.getElementById("tf-list");

  // Bottom bar
  const elBtnPrev = document.getElementById("btn-prev");
  const elBtnGrade = document.getElementById("btn-grade");
  const elBtnGradeText = document.getElementById("btn-grade-text");
  const elBtnRetry = document.getElementById("btn-retry");
  const elBtnNext = document.getElementById("btn-next");

  const elToast = document.getElementById("toast");
  const elBackdrop = document.getElementById("modal-backdrop");

  // Picker sheet
  const elSheetPicker = document.getElementById("sheet-picker");
  const elPickerSubtitle = document.getElementById("picker-subtitle");
  const elPickerFilters = document.getElementById("picker-filters");
  const elFilterChipWrong = document.getElementById("filter-chip-wrong");
  const elPickerGrid = document.getElementById("picker-grid");

  // Settings sheet
  const elSheetSettings = document.getElementById("sheet-settings");
  const elSettingsSubtitle = document.getElementById("settings-subtitle");
  const elDurationBadge = document.getElementById("duration-badge");
  const elDurationPresets = document.getElementById("duration-presets");
  const elBtnDurMinus = document.getElementById("btn-dur-minus");
  const elBtnDurPlus = document.getElementById("btn-dur-plus");
  const elChkInstantMode = document.getElementById("chk-instant-mode");
  const elChkShuffleOptions = document.getElementById("chk-shuffle-options");
  const elChkAutoNext = document.getElementById("chk-auto-next");
  const elBtnSettingsShuffle = document.getElementById("btn-settings-shuffle");

  // Retry sheet
  const elSheetRetry = document.getElementById("sheet-retry");
  const elRetrySubtitle = document.getElementById("retry-subtitle");
  const elBtnRetryWrongOnly = document.getElementById("btn-retry-wrong-only");
  const elRetryWrongCount = document.getElementById("retry-wrong-count");
  const elBtnRetryShuffle = document.getElementById("btn-retry-shuffle");
  const elBtnRetryOrdered = document.getElementById("btn-retry-ordered");

  // Confirm grade sheet
  const elSheetConfirmGrade = document.getElementById("sheet-confirm-grade");
  const elConfirmGradeDesc = document.getElementById("confirm-grade-desc");
  const elBtnConfirmGradeNow = document.getElementById("btn-confirm-grade-now");

  // Result sheet
  const elSheetResult = document.getElementById("sheet-result");
  const elResultMessage = document.getElementById("result-message");
  const elScoreRingArc = document.getElementById("score-ring-arc");
  const elResultScoreNum = document.getElementById("result-score-num");
  const elResCorrect = document.getElementById("res-correct");
  const elResCorrectLabel = document.getElementById("res-correct-label");
  const elResWrong = document.getElementById("res-wrong");
  const elResWrongLabel = document.getElementById("res-wrong-label");
  const elResSkip = document.getElementById("res-skip");
  const elResTime = document.getElementById("res-time");
  const elResultBreakdown = document.getElementById("result-breakdown");
  const elBtnResultReview = document.getElementById("btn-result-review");
  const elBtnResultRetryWrong = document.getElementById("btn-result-retry-wrong");
  const elResultWrongCount = document.getElementById("result-wrong-count");
  const elBtnResultShuffle = document.getElementById("btn-result-shuffle");

  // Resume sheet
  const elSheetResume = document.getElementById("sheet-resume");
  const elResumeSubtitle = document.getElementById("resume-subtitle");
  const elResumeDoneText = document.getElementById("resume-done-text");
  const elResumePctBadge = document.getElementById("resume-pct-badge");
  const elResumeBarFill = document.getElementById("resume-bar-fill");
  const elResumeMeta = document.getElementById("resume-meta");
  const elBtnResumeContinue = document.getElementById("btn-resume-continue");
  const elBtnResumeRestart = document.getElementById("btn-resume-restart");

  // Exam 30p setup sheet
  const elSheetExamSetup = document.getElementById("sheet-exam-setup");
  const elExamMcqVal = document.getElementById("exam-mcq-val");
  const elExamMcqOpts = document.getElementById("exam-mcq-opts");
  const elExamTfVal = document.getElementById("exam-tf-val");
  const elExamTfOpts = document.getElementById("exam-tf-opts");
  const elBtnStartRealExam = document.getElementById("btn-start-real-exam");

  // One-time update notice sheet
  const elSheetUpdateNotice = document.getElementById("sheet-update-notice");
  const elBtnUpdateNoticeOk = document.getElementById("btn-update-notice-ok");
  const elBtnUpdateNoticeClose = document.getElementById("btn-update-notice-close");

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
     Utilities & Deck Builders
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
    const safe = Math.max(0, Math.floor(sec));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function clearPendingReveals() {
    revealTimeouts.forEach((id) => clearTimeout(id));
    revealTimeouts = [];
  }

  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.add("is-visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      elToast.classList.remove("is-visible");
    }, 2400);
  }

  function buildMcqItems(source, shouldShuffleQuestions, shouldShuffleOptions) {
    const list = shouldShuffleQuestions ? shuffle(source) : source.slice();
    return list.map((q) => {
      const opts = q.options.map((text, idx) => ({
        text,
        isCorrect: idx === q.answer
      }));
      const finalOpts = shouldShuffleOptions ? shuffle(opts) : opts;
      return {
        type: "mcq",
        id: q.id,
        question: q.question,
        options: finalOpts.map((o) => o.text),
        answer: finalOpts.findIndex((o) => o.isCorrect)
      };
    });
  }

  function buildTfItems(source, shouldShuffleQuestions) {
    const list = shouldShuffleQuestions ? shuffle(source) : source.slice();
    return list.map((q) => ({
      type: "tf",
      id: q.id,
      num: q.num,
      lead: q.lead,
      passageHtml: q.passageHtml,
      source: q.source || "",
      statements: q.statements.map((st) => ({
        key: st.key,
        text: st.text,
        answer: !!st.answer,
        explain: st.explain || ""
      }))
    }));
  }

  function buildExam30Deck(mcqCount, tfChoice) {
    const safeMcq = Math.min(QUESTIONS_DATA.length, Math.max(1, mcqCount));
    const tfCount =
      tfChoice === "random"
        ? 3 + Math.floor(Math.random() * 3) // random 3, 4, or 5
        : Math.min(TF_QUESTIONS_DATA.length, Math.max(1, Number(tfChoice) || 4));

    const pickedMcq = shuffle(QUESTIONS_DATA).slice(0, safeMcq);
    const pickedTf = shuffle(TF_QUESTIONS_DATA).slice(0, tfCount);

    examMeta = { mcqCount: pickedMcq.length, tfCount: pickedTf.length };
    return [
      ...buildMcqItems(pickedMcq, false, true),
      ...buildTfItems(pickedTf, false)
    ];
  }

  function isEffectiveInstantMode() {
    if (currentMode === "exam30") return false;
    return !!prefs.instantMode;
  }

  // Official Bộ GD&ĐT THPT 2025 True/False per-question points
  function calcTfQuestionPoints(rightCount) {
    if (rightCount <= 0) return 0;
    if (rightCount === 1) return 0.1;
    if (rightCount === 2) return 0.25;
    if (rightCount === 3) return 0.5;
    return 1.0;
  }

  function getTfSubState(idx) {
    const item = deck[idx];
    const map = answers[idx] && typeof answers[idx] === "object" ? answers[idx] : {};
    const totalStmts = item && item.statements ? item.statements.length : 4;
    let pickedCount = 0;
    let rightCount = 0;
    let wrongCount = 0;

    for (let i = 0; i < totalStmts; i++) {
      if (typeof map[i] !== "boolean") continue;
      pickedCount++;
      if (map[i] === item.statements[i].answer) rightCount++;
      else wrongCount++;
    }

    return {
      map,
      totalStmts,
      pickedCount,
      rightCount,
      wrongCount,
      complete: pickedCount === totalStmts,
      partial: pickedCount > 0 && pickedCount < totalStmts,
      points: calcTfQuestionPoints(rightCount)
    };
  }

  function isQuestionAnsweredComplete(idx) {
    const item = deck[idx];
    if (!item) return false;
    if (item.type === "tf") {
      return getTfSubState(idx).complete;
    }
    return typeof answers[idx] === "number";
  }

  function isQuestionEvaluated(idx) {
    if (isGraded) return true;
    const item = deck[idx];
    if (!item) return false;
    if (!isEffectiveInstantMode()) return false;
    if (item.type === "tf") {
      return getTfSubState(idx).pickedCount > 0;
    }
    return typeof answers[idx] === "number";
  }

  function computeStats() {
    const total = deck.length;
    let doneQuestions = 0;
    let partialQuestions = 0;

    let mcqTotal = 0;
    let mcqDone = 0;
    let mcqCorrect = 0;
    let mcqWrong = 0;

    let tfTotal = 0;
    let tfDone = 0;
    let tfPerfect = 0;
    let tfStmtsTotal = 0;
    let tfStmtsRight = 0;
    let tfStmtsWrong = 0;
    let tfStmtsSkip = 0;
    let tfPoints = 0;

    for (let i = 0; i < total; i++) {
      const item = deck[i];
      if (item.type === "mcq") {
        mcqTotal++;
        const picked = answers[i];
        if (typeof picked === "number") {
          mcqDone++;
          doneQuestions++;
          if (picked === item.answer) mcqCorrect++;
          else mcqWrong++;
        }
      } else if (item.type === "tf") {
        tfTotal++;
        const sub = getTfSubState(i);
        tfStmtsTotal += sub.totalStmts;
        tfStmtsRight += sub.rightCount;
        tfStmtsWrong += sub.wrongCount;
        tfStmtsSkip += sub.totalStmts - sub.pickedCount;
        tfPoints += sub.points;
        if (sub.complete) {
          tfDone++;
          doneQuestions++;
        } else if (sub.partial) {
          partialQuestions++;
        }
        if (sub.rightCount === sub.totalStmts) {
          tfPerfect++;
        }
      }
    }

    // Weighted official score normalized to 10.0
    const maxRaw = mcqTotal * 0.25 + tfTotal * 1.0;
    const earnedRaw = mcqCorrect * 0.25 + tfPoints;
    const scoreOutOf10 = maxRaw > 0 ? (earnedRaw / maxRaw) * 10 : 0;

    return {
      total,
      doneQuestions,
      partialQuestions,
      unansweredQuestions: total - doneQuestions,
      mcqTotal,
      mcqDone,
      mcqCorrect,
      mcqWrong,
      mcqSkip: mcqTotal - mcqDone,
      tfTotal,
      tfDone,
      tfPerfect,
      tfStmtsTotal,
      tfStmtsRight,
      tfStmtsWrong,
      tfStmtsSkip,
      tfPoints,
      maxTfPoints: tfTotal * 1.0,
      scoreOutOf10
    };
  }

  /* =========================================================
     Auto-Save & Resume (Per-Mode Persistence)
     ========================================================= */
  function getSessionKey(mode) {
    return `${SESSION_KEY_PREFIX}${mode}`;
  }

  function hasMeaningfulProgress() {
    if (isGraded || flags.size > 0) return true;
    for (let i = 0; i < deck.length; i++) {
      const item = deck[i];
      if (item.type === "mcq" && typeof answers[i] === "number") return true;
      if (item.type === "tf" && getTfSubState(i).pickedCount > 0) return true;
    }
    return false;
  }

  function saveSession(force = false) {
    if (!deck.length) return;
    if (!hasMeaningfulProgress()) {
      clearSavedSession(currentMode);
      return;
    }
    const now = Date.now();
    if (!force && now - lastAutoSaveAt < 1000) return;
    lastAutoSaveAt = now;

    try {
      const payload = {
        version: 2,
        mode: currentMode,
        savedAt: now,
        deck,
        examMeta,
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
      localStorage.setItem(getSessionKey(currentMode), JSON.stringify(payload));
      localStorage.setItem(LAST_MODE_KEY, currentMode);
    } catch (_) {}
  }

  function clearSavedSession(mode = currentMode) {
    try {
      localStorage.removeItem(getSessionKey(mode));
    } catch (_) {}
  }

  function loadSavedSession(mode) {
    try {
      const raw = localStorage.getItem(getSessionKey(mode));
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.version !== 2 || !Array.isArray(data.deck) || data.deck.length === 0) {
        return null;
      }

      const validDeck = data.deck.every((item) => {
        if (!item) return false;
        if (item.type === "mcq") {
          return (
            typeof item.question === "string" &&
            Array.isArray(item.options) &&
            item.options.length >= 2 &&
            Number.isInteger(item.answer) &&
            item.answer >= 0 &&
            item.answer < item.options.length
          );
        }
        if (item.type === "tf") {
          return (
            typeof item.lead === "string" &&
            Array.isArray(item.statements) &&
            item.statements.length === 4
          );
        }
        return false;
      });
      if (!validDeck) return null;

      const cleanAnswers = {};
      let anyAnswer = false;
      if (data.answers && typeof data.answers === "object") {
        Object.keys(data.answers).forEach((k) => {
          const idx = Number(k);
          if (!Number.isInteger(idx) || idx < 0 || idx >= data.deck.length) return;
          const item = data.deck[idx];
          const val = data.answers[k];
          if (item.type === "mcq" && Number.isInteger(val) && val >= 0 && val < item.options.length) {
            cleanAnswers[idx] = val;
            anyAnswer = true;
          } else if (item.type === "tf" && val && typeof val === "object") {
            const subMap = {};
            for (let s = 0; s < item.statements.length; s++) {
              if (typeof val[s] === "boolean") {
                subMap[s] = val[s];
                anyAnswer = true;
              }
            }
            if (Object.keys(subMap).length > 0) cleanAnswers[idx] = subMap;
          }
        });
      }

      const cleanFlags = Array.isArray(data.flags)
        ? data.flags.filter((f) => Number.isInteger(f) && f >= 0 && f < data.deck.length)
        : [];

      if (!anyAnswer && cleanFlags.length === 0 && !data.isGraded) return null;

      return {
        mode: data.mode || mode,
        savedAt: Number(data.savedAt) || Date.now(),
        deck: data.deck,
        examMeta: data.examMeta || { mcqCount: 20, tfCount: 4 },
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

  function getModeLabel(mode) {
    if (mode === "tf") return "Phần Đúng / Sai";
    if (mode === "exam30") return "Đề kiểm tra thật 30p";
    return "Phần Trắc nghiệm";
  }

  /* =========================================================
     Countdown Timer (45p default practice, 30p real exam)
     ========================================================= */
  function syncCountdown() {
    if (isGraded || timerPausedForModal) return;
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
    const defaultSec =
      currentMode === "exam30"
        ? EXAM_DURATION_MIN * 60
        : clampDuration(prefs.durationMinutes) * 60;

    totalLimitSeconds = customTotalSec !== null ? customTotalSec : defaultSec;
    remainingSeconds = customRemainingSec !== null ? customRemainingSec : totalLimitSeconds;
    usedSeconds = customUsedSec;
    warned5Min = remainingSeconds <= 300;
    warned1Min = remainingSeconds <= 60;
    deadlineMs = Date.now() + remainingSeconds * 1000;
    updateStatusPill();
    if (!isGraded && !timerPausedForModal) {
      timerId = setInterval(syncCountdown, 250);
    }
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function pauseTimerForModal() {
    if (!isGraded && !timerPausedForModal) {
      syncCountdown();
      timerPausedForModal = true;
      stopTimer();
    }
  }

  function resumeTimerFromModal() {
    if (!timerPausedForModal) return;
    timerPausedForModal = false;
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

  function setDurationMinutes(nextMinutes) {
    const mins = clampDuration(nextMinutes);
    if (mins === prefs.durationMinutes) return;

    prefs.durationMinutes = mins;
    savePrefs();
    updateDurationControlsUI();

    if (currentMode === "exam30") {
      showToast(`Đã lưu ${mins} phút cho chế độ luyện tập`);
      return;
    }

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
     Header, Tabs & Bottom Bar Chrome
     ========================================================= */
  function updateModeTabsUI() {
    elTabMcq.classList.toggle("active", currentMode === "mcq");
    elTabMcq.setAttribute("aria-selected", String(currentMode === "mcq"));

    elTabTf.classList.toggle("active", currentMode === "tf");
    elTabTf.setAttribute("aria-selected", String(currentMode === "tf"));

    elTabExam.classList.toggle("active", currentMode === "exam30");
    elTabExam.setAttribute("aria-selected", String(currentMode === "exam30"));

    elTabExamLabel.textContent = currentMode === "exam30" ? "Đề thi 30p" : "Thi thử 30p";

    elSettingsSubtitle.textContent =
      currentMode === "exam30"
        ? `Đề thi thật 30p (${examMeta.mcqCount} TN + ${examMeta.tfCount} Đ/S)`
        : currentMode === "tf"
        ? "Phần Đúng / Sai (12 câu — 48 ý)"
        : "Phần Trắc nghiệm Lịch Sử (40 câu)";
  }

  function updateChrome() {
    const total = deck.length;
    const { doneQuestions } = computeStats();
    const pct = total > 0 ? Math.round((doneQuestions / total) * 100) : 0;

    elHeaderQLabel.textContent = `Câu ${currentIdx + 1}/${total}`;
    elHeaderDoneLabel.textContent = `Đã làm ${doneQuestions}/${total}`;
    elProgressFill.style.width = `${pct}%`;
    elProgressBar.setAttribute("aria-valuenow", String(pct));

    const flagged = flags.has(currentIdx);
    elBtnFlag.classList.toggle("is-flagged", flagged);
    elBtnFlag.setAttribute("aria-pressed", String(flagged));

    elBtnPrev.disabled = currentIdx <= 0;
    elBtnNext.disabled = currentIdx >= total - 1;

    elBtnGradeText.textContent = isGraded ? "Xem điểm" : "Chấm điểm";
    updateModeTabsUI();
    updateStatusPill();
  }

  /* =========================================================
     Render Question (MCQ & True/False)
     ========================================================= */
  function updateInstructionStrip(idx) {
    const item = deck[idx];
    if (!item) return;

    elInstructionStrip.classList.remove("is-correct-banner", "is-wrong-banner", "is-tf-strip");

    if (item.type === "mcq") {
      const picked = answers[idx];
      const evaluated = isQuestionEvaluated(idx);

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
      } else if (typeof picked === "number") {
        elInstructionStrip.classList.add("is-wrong-banner");
        elInstructionBadge.textContent = "Chưa đúng";
        elInstructionCopy.innerHTML = `Bạn chọn <strong class="highlight-err">${LETTERS[picked]}</strong>, đáp án đúng là <strong class="highlight-ok">${LETTERS[item.answer]}</strong>.`;
      } else {
        elInstructionStrip.classList.add("is-wrong-banner");
        elInstructionBadge.textContent = "Bỏ trống";
        elInstructionCopy.innerHTML = `Bạn chưa chọn câu này. Đáp án đúng là <strong class="highlight-ok">${LETTERS[item.answer]}</strong>.`;
      }
      return;
    }

    // True / False instruction strip
    const sub = getTfSubState(idx);
    const instant = isEffectiveInstantMode();

    if (!isGraded && (!instant || sub.pickedCount === 0)) {
      elInstructionStrip.classList.add("is-tf-strip");
      elInstructionBadge.textContent = "Đúng / Sai";
      elInstructionCopy.innerHTML =
        'Với mỗi ý, chọn <strong class="highlight-red">Đúng</strong> hoặc <strong class="highlight-red">Sai</strong>.';
      return;
    }

    const ptsStr = sub.points.toFixed(2).replace(/\.?0+$/, "").replace(".", ",");
    if (isGraded || sub.complete) {
      if (sub.rightCount === sub.totalStmts) {
        elInstructionStrip.classList.add("is-correct-banner");
        elInstructionBadge.textContent = "Đúng 4/4 ý";
        elInstructionCopy.innerHTML = `<strong class="highlight-ok">Trọn điểm (+1đ)!</strong> Chính xác cả 4 ý.`;
      } else if (sub.rightCount > 0) {
        elInstructionStrip.classList.add(sub.rightCount >= 3 ? "is-correct-banner" : "is-wrong-banner");
        elInstructionBadge.textContent = `Đúng ${sub.rightCount}/4 ý`;
        elInstructionCopy.innerHTML = `Đạt <strong class="highlight-ok">+${ptsStr}đ</strong> (thang điểm chuẩn THPT).`;
      } else {
        elInstructionStrip.classList.add("is-wrong-banner");
        elInstructionBadge.textContent = "Đúng 0/4 ý";
        elInstructionCopy.innerHTML = `Chưa đúng ý nào — xem đáp án màu xanh bên dưới.`;
      }
    } else {
      elInstructionStrip.classList.add("is-tf-strip");
      elInstructionBadge.textContent = `Đã chọn ${sub.pickedCount}/4 ý`;
      elInstructionCopy.innerHTML = `Hiện đúng <strong class="highlight-ok">${sub.rightCount}/${sub.pickedCount}</strong> ý.`;
    }
  }

  function applyMcqOptionVisualState(buttons, idx, animateFeedback) {
    const item = deck[idx];
    const picked = answers[idx];
    const evaluated = isQuestionEvaluated(idx);

    buttons.forEach((btn, optIdx) => {
      const statusEl = btn.querySelector(".option-status");
      btn.classList.remove("is-selected", "is-correct", "is-wrong", "is-muted", "animate-feedback");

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

  function renderTfStatementCardState(cardEl, stmt, pickedVal, evaluated, animateKind = "") {
    const btnTrue = cardEl.querySelector('[data-tf-val="true"]');
    const btnFalse = cardEl.querySelector('[data-tf-val="false"]');

    cardEl.classList.remove("is-selected", "is-correct", "is-wrong", "animate-correct", "animate-wrong");
    [btnTrue, btnFalse].forEach((b) => {
      b.classList.remove("is-selected", "is-correct", "is-wrong", "is-muted");
    });

    if (!evaluated) {
      btnTrue.disabled = false;
      btnFalse.disabled = false;
      if (pickedVal === true) {
        cardEl.classList.add("is-selected");
        btnTrue.classList.add("is-selected");
      } else if (pickedVal === false) {
        cardEl.classList.add("is-selected");
        btnFalse.classList.add("is-selected");
      }
      return;
    }

    btnTrue.disabled = true;
    btnFalse.disabled = true;

    const correctBtn = stmt.answer ? btnTrue : btnFalse;
    const wrongBtn = stmt.answer ? btnFalse : btnTrue;
    const isRight = pickedVal === stmt.answer;

    if (isRight) {
      cardEl.classList.add("is-correct");
      if (animateKind === "correct") cardEl.classList.add("animate-correct");
      correctBtn.classList.add("is-correct");
      wrongBtn.classList.add("is-muted");
    } else {
      cardEl.classList.add("is-wrong");
      if (animateKind === "wrong") cardEl.classList.add("animate-wrong");
      if (typeof pickedVal === "boolean") {
        wrongBtn.classList.add("is-wrong");
      }
      if (animateKind !== "wrong-pending") {
        correctBtn.classList.add("is-correct");
      }
    }
  }

  function renderQuestion(direction = "fade") {
    const item = deck[currentIdx];
    if (!item) return;

    clearPendingReveals();

    // Directional transition
    elQuestionStage.classList.remove("anim-next", "anim-prev", "anim-fade");
    void elQuestionStage.offsetWidth;
    if (direction === "next") elQuestionStage.classList.add("anim-next");
    else if (direction === "prev") elQuestionStage.classList.add("anim-prev");
    else if (direction === "fade") elQuestionStage.classList.add("anim-fade");

    // Exam part eyebrow tag (only in exam30)
    if (currentMode === "exam30") {
      elExamPartTag.classList.remove("hidden");
      if (item.type === "mcq") {
        elExamPartTag.textContent = `Phần I • Trắc nghiệm (1–${examMeta.mcqCount})`;
      } else {
        elExamPartTag.textContent = `Phần II • Đúng / Sai (${examMeta.mcqCount + 1}–${deck.length})`;
      }
    } else {
      elExamPartTag.classList.add("hidden");
    }

    if (item.type === "mcq") {
      elQuestionText.classList.remove("is-tf-lead");
      elQuestionText.innerHTML = item.question;
      elTfPassageCard.classList.add("hidden");
      elTfPassageCard.innerHTML = "";
      elTfList.classList.add("hidden");
      elTfList.innerHTML = "";
      elOptionsList.classList.remove("hidden");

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
        btn.addEventListener("click", () => handleSelectMcq(optIdx));
        frag.appendChild(btn);
      });

      elOptionsList.appendChild(frag);
      applyMcqOptionVisualState(elOptionsList.querySelectorAll(".option-card"), currentIdx, false);
    } else {
      // True / False layout
      elQuestionText.classList.add("is-tf-lead");
      elQuestionText.textContent = item.lead;

      elTfPassageCard.classList.remove("hidden");
      elTfPassageCard.innerHTML =
        item.passageHtml + (item.source ? `<div class="tf-source">${item.source}</div>` : "");

      elOptionsList.classList.add("hidden");
      elOptionsList.innerHTML = "";
      elTfList.classList.remove("hidden");

      updateInstructionStrip(currentIdx);

      const sub = getTfSubState(currentIdx);
      const instant = isEffectiveInstantMode();

      elTfList.innerHTML = "";
      const frag = document.createDocumentFragment();

      item.statements.forEach((stmt, stmtIdx) => {
        const card = document.createElement("div");
        card.className = "tf-card";
        card.dataset.stmtIdx = String(stmtIdx);

        card.innerHTML = `
          <div class="tf-stmt-body">
            <span class="tf-key-inline">${stmt.key})</span>${stmt.text}
          </div>
          <div class="tf-toggle-pill" role="group" aria-label="Chọn Đúng hoặc Sai cho ý ${stmt.key}">
            <button type="button" class="tf-choice-btn" data-tf-val="true">Đúng</button>
            <button type="button" class="tf-choice-btn" data-tf-val="false">Sai</button>
          </div>
        `;

        const btnTrue = card.querySelector('[data-tf-val="true"]');
        const btnFalse = card.querySelector('[data-tf-val="false"]');
        btnTrue.addEventListener("click", () => handleSelectTf(stmtIdx, true, card));
        btnFalse.addEventListener("click", () => handleSelectTf(stmtIdx, false, card));

        const pickedVal = sub.map[stmtIdx];
        const stmtEvaluated = isGraded || (instant && typeof pickedVal === "boolean");
        renderTfStatementCardState(card, stmt, pickedVal, stmtEvaluated, "");

        frag.appendChild(card);
      });

      elTfList.appendChild(frag);
    }

    updateChrome();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* =========================================================
     Answer Selection Handlers (MCQ + True/False)
     ========================================================= */
  function handleSelectMcq(optIdx) {
    if (isQuestionEvaluated(currentIdx)) return;

    clearTimeout(autoNextTimeout);
    clearPendingReveals();
    answers[currentIdx] = optIdx;

    const item = deck[currentIdx];
    const buttons = elOptionsList.querySelectorAll(".option-card");
    const instant = isEffectiveInstantMode();

    if (instant && optIdx !== item.answer) {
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

      const targetIdx = currentIdx;
      const tid = setTimeout(() => {
        if (currentIdx !== targetIdx) return;
        elOptionsList.querySelectorAll(".option-card").forEach((btn, idx) => {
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
      revealTimeouts.push(tid);
    } else {
      applyMcqOptionVisualState(buttons, currentIdx, instant);
      updateInstructionStrip(currentIdx);
      updateChrome();
    }

    saveSession(true);

    if (prefs.autoNext && currentIdx < deck.length - 1) {
      const delay = instant ? (optIdx !== item.answer ? 1100 : 760) : 360;
      autoNextTimeout = setTimeout(() => {
        if (!activeSheet && currentIdx < deck.length - 1) {
          goToQuestion(currentIdx + 1, "next");
        }
      }, delay);
    }
  }

  function handleSelectTf(stmtIdx, chosenBool, cardEl) {
    const item = deck[currentIdx];
    if (!item || item.type !== "tf" || isGraded) return;

    const instant = isEffectiveInstantMode();
    if (!answers[currentIdx] || typeof answers[currentIdx] !== "object") {
      answers[currentIdx] = {};
    }
    if (instant && typeof answers[currentIdx][stmtIdx] === "boolean") {
      return;
    }

    answers[currentIdx][stmtIdx] = chosenBool;
    const stmt = item.statements[stmtIdx];

    if (!instant) {
      renderTfStatementCardState(cardEl, stmt, chosenBool, false, "");
      updateInstructionStrip(currentIdx);
      updateChrome();
      saveSession(true);
      return;
    }

    if (chosenBool === stmt.answer) {
      renderTfStatementCardState(cardEl, stmt, chosenBool, true, "correct");
      updateInstructionStrip(currentIdx);
      updateChrome();
    } else {
      // Step 1: red shake immediately
      renderTfStatementCardState(cardEl, stmt, chosenBool, true, "wrong-pending");
      cardEl.classList.add("animate-wrong");
      updateInstructionStrip(currentIdx);
      updateChrome();

      // Step 2: 280ms later reveal correct green button
      const targetIdx = currentIdx;
      const tid = setTimeout(() => {
        if (currentIdx !== targetIdx) return;
        renderTfStatementCardState(cardEl, stmt, chosenBool, true, "");
      }, WRONG_REVEAL_DELAY_MS);
      revealTimeouts.push(tid);
    }

    saveSession(true);
  }

  function goToQuestion(idx, direction = "fade") {
    if (idx < 0 || idx >= deck.length) return;
    clearTimeout(autoNextTimeout);
    clearPendingReveals();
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

  function markUpdateNoticeSeen() {
    try {
      localStorage.setItem(UPDATE_NOTICE_KEY, "1");
    } catch (_) {}
  }

  function closeModal() {
    if (!activeSheet) return;
    const closingSheet = activeSheet;
    activeSheet.classList.add("hidden");
    activeSheet = null;
    elBackdrop.classList.add("hidden");
    document.body.style.overflow = "";
    elBtnPicker.setAttribute("aria-expanded", "false");
    elBtnInfo.classList.remove("is-active");

    if (closingSheet === elSheetUpdateNotice) {
      markUpdateNoticeSeen();
      if (queuedResumeSession) {
        const saved = queuedResumeSession;
        queuedResumeSession = null;
        openResumeSheet(saved);
        return;
      }
      resumeTimerFromModal();
      return;
    }

    if (closingSheet === elSheetResume) {
      resumeTimerFromModal();
    }
  }

  /* =========================================================
     Question Picker Sheet
     ========================================================= */
  function renderPicker() {
    const st = computeStats();
    const showGraded = isGraded || (isEffectiveInstantMode() && (st.doneQuestions > 0 || st.partialQuestions > 0));

    elPickerSubtitle.textContent = isGraded
      ? `Điểm: ${st.scoreOutOf10.toFixed(1)}/10 • Hoàn thành ${st.doneQuestions}/${st.total} câu`
      : `Đã làm ${st.doneQuestions}/${st.total} câu • Đánh dấu ${flags.size} câu`;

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
    let addedMcqHeader = false;
    let addedTfHeader = false;

    deck.forEach((item, idx) => {
      const complete = isQuestionAnsweredComplete(idx);
      const evaluated = isQuestionEvaluated(idx);
      let isRight = false;
      let isWrong = false;
      let isPartial = false;

      if (item.type === "mcq") {
        const picked = answers[idx];
        isRight = evaluated && picked === item.answer;
        isWrong = evaluated && picked !== item.answer;
      } else {
        const sub = getTfSubState(idx);
        isPartial = sub.partial;
        isRight = evaluated && sub.rightCount === sub.totalStmts;
        isWrong = evaluated && sub.rightCount < sub.totalStmts && (isGraded || sub.pickedCount > 0);
      }

      if (pickerFilter === "unanswered" && complete) return;
      if (pickerFilter === "flagged" && !flags.has(idx)) return;
      if (pickerFilter === "wrong" && !isWrong) return;

      if (currentMode === "exam30") {
        if (item.type === "mcq" && !addedMcqHeader) {
          addedMcqHeader = true;
          const lbl = document.createElement("div");
          lbl.className = "picker-group-label";
          lbl.textContent = `Phần I • Trắc nghiệm (${examMeta.mcqCount} câu)`;
          frag.appendChild(lbl);
        } else if (item.type === "tf" && !addedTfHeader) {
          addedTfHeader = true;
          const lbl = document.createElement("div");
          lbl.className = "picker-group-label";
          lbl.textContent = `Phần II • Đúng / Sai (${examMeta.tfCount} câu)`;
          frag.appendChild(lbl);
        }
      }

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
        else if (isWrong && (complete || isGraded || (item.type === "tf" && getTfSubState(idx).wrongCount > 0))) {
          tile.classList.add("is-wrong");
        } else if (isPartial) {
          tile.classList.add("is-partial");
        }
      } else if (complete) {
        tile.classList.add("is-answered");
      } else if (isPartial) {
        tile.classList.add("is-partial");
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
          : "Không có câu hỏi nào bị sai.";
      frag.appendChild(empty);
    }

    elPickerGrid.appendChild(frag);
  }

  /* =========================================================
     Grading, Wrong-Only Subset & Result Sheet
     ========================================================= */
  function getWrongDeckSubset() {
    const wrongItems = [];
    deck.forEach((item, idx) => {
      if (item.type === "mcq") {
        const picked = answers[idx];
        const wrong = isGraded ? picked !== item.answer : typeof picked === "number" && picked !== item.answer;
        if (wrong) {
          const orig = QUESTIONS_DATA.find((q) => q.id === item.id);
          if (orig) wrongItems.push({ kind: "mcq", data: orig });
        }
      } else {
        const sub = getTfSubState(idx);
        const wrong = isGraded
          ? sub.rightCount < sub.totalStmts
          : sub.pickedCount > 0 && sub.wrongCount > 0;
        if (wrong) {
          const orig = TF_QUESTIONS_DATA.find((q) => q.id === item.id);
          if (orig) wrongItems.push({ kind: "tf", data: orig });
        }
      }
    });
    return wrongItems;
  }

  function startRetryWrongSession() {
    const wrongItems = getWrongDeckSubset();
    if (wrongItems.length === 0) return;

    const mcqSrc = wrongItems.filter((x) => x.kind === "mcq").map((x) => x.data);
    const tfSrc = wrongItems.filter((x) => x.kind === "tf").map((x) => x.data);

    clearTimeout(autoNextTimeout);
    clearPendingReveals();
    clearSavedSession(currentMode);
    timerPausedForModal = false;

    if (currentMode === "exam30") {
      // Switch to practice review of those wrong items
      currentMode = mcqSrc.length > 0 && tfSrc.length === 0 ? "mcq" : tfSrc.length > 0 && mcqSrc.length === 0 ? "tf" : "mcq";
    }

    deck = [
      ...buildMcqItems(mcqSrc, true, prefs.shuffleOptions),
      ...buildTfItems(tfSrc, true)
    ];
    isShuffled = true;
    currentIdx = 0;
    answers = {};
    flags = new Set();
    isGraded = false;
    wasAutoSubmitted = false;
    pickerFilter = "all";

    startCountdown();
    renderQuestion("fade");
    showToast(`Ôn lại ${deck.length} câu chưa đúng`);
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
    const st = computeStats();
    const score = st.scoreOutOf10;
    const ratio = score / 10;

    let msg = "Cố gắng ôn thêm nhé!";
    if (wasAutoSubmitted) {
      msg = "Hết giờ làm bài — hệ thống đã tự động nộp bài.";
    } else if (score >= 9) {
      msg = "Xuất sắc! Bạn nắm kiến thức cực vững.";
    } else if (score >= 8) {
      msg = "Rất tốt! Kết quả rất ấn tượng.";
    } else if (score >= 6.5) {
      msg = "Khá tốt! Xem lại các câu sai nhé.";
    } else if (score >= 5) {
      msg = "Đạt yêu cầu — hãy ôn lại các ý chưa đúng.";
    }

    elResultMessage.textContent = msg;
    elResTime.textContent = formatTime(usedSeconds);

    if (st.tfTotal > 0 && st.mcqTotal > 0) {
      // Mixed Real Exam 30p
      elResCorrectLabel.textContent = "TN đúng";
      elResWrongLabel.textContent = "Ý Đ/S đúng";
      elResCorrect.textContent = `${st.mcqCorrect}/${st.mcqTotal}`;
      elResWrong.textContent = `${st.tfStmtsRight}/${st.tfStmtsTotal}`;
      elResSkip.textContent = String(st.unansweredQuestions);
      elResultBreakdown.classList.remove("hidden");
      const tfPtsStr = st.tfPoints.toFixed(2).replace(/\.?0+$/, "").replace(".", ",");
      const maxTfStr = st.maxTfPoints.toFixed(0);
      elResultBreakdown.textContent = `Phần I (Trắc nghiệm): ${st.mcqCorrect}/${st.mcqTotal} câu · Phần II (Đúng/Sai): ${st.tfStmtsRight}/${st.tfStmtsTotal} ý (${tfPtsStr}/${maxTfStr}đ chuẩn THPT)`;
    } else if (st.tfTotal > 0) {
      // True/False Only
      elResCorrectLabel.textContent = "Ý đúng";
      elResWrongLabel.textContent = "Ý sai";
      elResCorrect.textContent = String(st.tfStmtsRight);
      elResWrong.textContent = String(st.tfStmtsWrong);
      elResSkip.textContent = String(st.tfStmtsSkip);
      elResultBreakdown.classList.remove("hidden");
      elResultBreakdown.textContent = `Trọn 4/4 ý: ${st.tfPerfect}/${st.tfTotal} câu · Quy đổi theo thang điểm Đúng/Sai THPT (0,1 / 0,25 / 0,5 / 1,0)`;
    } else {
      // MCQ Only
      elResCorrectLabel.textContent = "Đúng";
      elResWrongLabel.textContent = "Sai";
      elResCorrect.textContent = String(st.mcqCorrect);
      elResWrong.textContent = String(st.mcqWrong);
      elResSkip.textContent = String(st.mcqSkip);
      elResultBreakdown.classList.add("hidden");
    }

    const wrongSubset = getWrongDeckSubset();
    elResultWrongCount.textContent = String(wrongSubset.length);
    elBtnResultRetryWrong.classList.toggle("hidden", wrongSubset.length === 0);
    elBtnResultShuffle.textContent =
      currentMode === "exam30" ? "Tạo đề thi 30p mới" : "Xáo đề & làm mới";

    openModal(elSheetResult);
    animateResultRingAndScore(score, ratio);
  }

  function gradeExam(options = {}) {
    if (isGraded) return;
    clearPendingReveals();
    clearTimeout(autoNextTimeout);
    wasAutoSubmitted = !!options.autoSubmitted;
    if (wasAutoSubmitted) {
      remainingSeconds = 0;
      usedSeconds = totalLimitSeconds;
    } else {
      usedSeconds = Math.min(totalLimitSeconds, Math.max(0, totalLimitSeconds - remainingSeconds));
    }
    isGraded = true;
    timerPausedForModal = false;
    stopTimer();
    closeModal();
    closeAaPopover();

    renderQuestion("none");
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
    const st = computeStats();
    if (st.unansweredQuestions > 0) {
      elConfirmGradeDesc.textContent = `Bạn đã hoàn thành ${st.doneQuestions}/${st.total} câu (còn ${st.unansweredQuestions} câu chưa làm đủ). Bạn có muốn chấm điểm ngay không?`;
      openModal(elSheetConfirmGrade);
    } else {
      gradeExam();
    }
  }

  /* =========================================================
     Session Lifecycle & Mode Switching
     ========================================================= */
  function startFreshMode(mode, shouldShuffleQuestions = false, toastMessage = "") {
    clearTimeout(autoNextTimeout);
    clearPendingReveals();
    currentMode = mode;
    clearSavedSession(mode);
    timerPausedForModal = false;
    isShuffled = shouldShuffleQuestions;

    if (mode === "tf") {
      deck = buildTfItems(TF_QUESTIONS_DATA, shouldShuffleQuestions);
    } else if (mode === "exam30") {
      deck = buildExam30Deck(setupExamMcq, setupExamTf);
      isShuffled = true;
    } else {
      deck = buildMcqItems(QUESTIONS_DATA, shouldShuffleQuestions, prefs.shuffleOptions);
    }

    currentIdx = 0;
    answers = {};
    flags = new Set();
    isGraded = false;
    wasAutoSubmitted = false;
    pickerFilter = "all";

    try {
      localStorage.setItem(LAST_MODE_KEY, mode);
    } catch (_) {}

    startCountdown();
    renderQuestion("fade");

    if (toastMessage) {
      showToast(toastMessage);
    }
  }

  function applySavedSessionState(saved, pauseTimer = false) {
    clearTimeout(autoNextTimeout);
    clearPendingReveals();
    currentMode = saved.mode || "mcq";
    deck = saved.deck;
    examMeta = saved.examMeta || { mcqCount: 20, tfCount: 4 };
    isShuffled = saved.isShuffled;
    currentIdx = saved.currentIdx;
    answers = saved.answers;
    flags = new Set(saved.flags);
    isGraded = saved.isGraded;
    wasAutoSubmitted = saved.wasAutoSubmitted;
    pickerFilter = "all";

    timerPausedForModal = pauseTimer && !isGraded;
    startCountdown(saved.totalLimitSeconds, saved.remainingSeconds, saved.usedSeconds);
    renderQuestion("fade");
  }

  function switchToMode(targetMode) {
    if (targetMode === "exam30") {
      openExamSetupSheet();
      return;
    }
    if (targetMode === currentMode) return;

    // Save current session before switching
    saveSession(true);

    const saved = loadSavedSession(targetMode);
    if (saved) {
      applySavedSessionState(saved, false);
      try {
        localStorage.setItem(LAST_MODE_KEY, targetMode);
      } catch (_) {}
      showToast(`Đã mở lại tiến độ ${getModeLabel(targetMode)}`);
    } else {
      startFreshMode(
        targetMode,
        false,
        targetMode === "tf" ? "Chuyển sang phần Đúng / Sai (12 câu)" : "Chuyển sang Trắc nghiệm (40 câu)"
      );
    }
  }

  function openResumeSheet(saved) {
    const st = computeStats();
    const pct = st.total > 0 ? Math.round((st.doneQuestions / st.total) * 100) : 0;

    elResumeSubtitle.textContent = `${getModeLabel(currentMode)} · ${formatSavedAtLabel(saved.savedAt)}`;
    elResumeDoneText.textContent = `Đã làm ${st.doneQuestions}/${st.total} câu`;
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
      addChip(`Đã nộp • ${st.scoreOutOf10.toFixed(1)}đ`, "is-ok");
    } else {
      addChip(`Còn ${formatTime(remainingSeconds)}`);
    }

    if (isGraded || (isEffectiveInstantMode() && (st.doneQuestions > 0 || st.partialQuestions > 0))) {
      if (st.mcqTotal > 0 && st.tfTotal === 0) {
        addChip(`Đúng ${st.mcqCorrect}`, "is-ok");
        if (st.mcqWrong > 0) addChip(`Sai ${st.mcqWrong}`, "is-err");
      } else if (st.tfTotal > 0 && st.mcqTotal === 0) {
        addChip(`Đúng ${st.tfStmtsRight} ý`, "is-ok");
        if (st.tfStmtsWrong > 0) addChip(`Sai ${st.tfStmtsWrong} ý`, "is-err");
      }
    }
    if (flags.size > 0) {
      addChip(`Đánh dấu ${flags.size}`);
    }

    elBtnResumeContinue.textContent = isGraded ? "Xem lại bài đã nộp" : "Tiếp tục làm bài";
    openModal(elSheetResume);
  }

  function updateExamSetupUI() {
    elExamMcqVal.textContent = `${setupExamMcq} câu`;
    elExamMcqOpts.querySelectorAll("[data-exam-mcq]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.examMcq) === setupExamMcq);
    });

    elExamTfVal.textContent = setupExamTf === "random" ? "3–5 câu" : `${setupExamTf} câu`;
    elExamTfOpts.querySelectorAll("[data-exam-tf]").forEach((btn) => {
      btn.classList.toggle("active", String(btn.dataset.examTf) === String(setupExamTf));
    });
  }

  function openExamSetupSheet() {
    updateExamSetupUI();
    openModal(elSheetExamSetup);
  }

  function openRetrySheet() {
    const wrongSubset = getWrongDeckSubset();
    elRetryWrongCount.textContent = String(wrongSubset.length);
    elBtnRetryWrongOnly.classList.toggle("hidden", wrongSubset.length === 0);

    if (currentMode === "exam30") {
      elRetrySubtitle.textContent = "Tạo đề kiểm tra 30 phút mới hoặc làm lại câu sai";
      elBtnRetryShuffle.textContent = "Tạo đề kiểm tra 30p mới";
      elBtnRetryOrdered.textContent = "Làm lại đề thi hiện tại từ đầu";
    } else {
      elRetrySubtitle.textContent = `Chọn cách làm lại ${getModeLabel(currentMode)}`;
      elBtnRetryShuffle.textContent = "Xáo trộn câu hỏi & làm lại";
      elBtnRetryOrdered.textContent = "Làm lại từ câu 1 (giữ thứ tự)";
    }
    openModal(elSheetRetry);
  }

  function maybeShowOneTimeUpdateNotice(savedSession) {
    let alreadySeen = false;
    try {
      alreadySeen = localStorage.getItem(UPDATE_NOTICE_KEY) === "1";
    } catch (_) {}

    if (!alreadySeen) {
      // Mark immediately so even closing the app ensures strictly 1-time display
      markUpdateNoticeSeen();
      queuedResumeSession = savedSession || null;
      pauseTimerForModal();
      openModal(elSheetUpdateNotice);
      return true;
    }
    return false;
  }

  /* =========================================================
     Event Listeners
     ========================================================= */
  elTabMcq.addEventListener("click", () => switchToMode("mcq"));
  elTabTf.addEventListener("click", () => switchToMode("tf"));
  elTabExam.addEventListener("click", () => switchToMode("exam30"));

  elBtnPicker.addEventListener("click", () => {
    renderPicker();
    openModal(elSheetPicker);
  });

  elBtnStatusPill.addEventListener("click", () => {
    if (isGraded) {
      openResultSheet();
    } else if (currentMode === "exam30") {
      showToast(`Đề thi thật 30 phút • Còn ${formatTime(remainingSeconds)}`);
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

  // Exam setup selectors
  elExamMcqOpts.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-exam-mcq]");
    if (!btn) return;
    setupExamMcq = Number(btn.dataset.examMcq);
    updateExamSetupUI();
  });

  elExamTfOpts.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-exam-tf]");
    if (!btn) return;
    const raw = btn.dataset.examTf;
    setupExamTf = raw === "random" ? "random" : Number(raw);
    updateExamSetupUI();
  });

  elBtnStartRealExam.addEventListener("click", () => {
    saveSession(true);
    closeModal();
    startFreshMode("exam30", true);
    showToast(`Bắt đầu đề 30p: ${examMeta.mcqCount} Trắc nghiệm + ${examMeta.tfCount} Đúng/Sai`);
  });

  // One-time update notice dismiss
  elBtnUpdateNoticeOk.addEventListener("click", closeModal);
  elBtnUpdateNoticeClose.addEventListener("click", closeModal);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      saveSession(true);
    } else if (!isGraded && !timerPausedForModal) {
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
    if (currentMode === "exam30") {
      showToast("Đề thi thật 30p luôn ẩn đáp án cho đến khi nộp bài");
      return;
    }
    renderQuestion("none");
    showToast(
      prefs.instantMode
        ? "Đã bật: Chấm ngay khi chọn đáp án"
        : "Đã bật: Chế độ thi (chấm khi bấm Chấm điểm)"
    );
  });

  elChkShuffleOptions.addEventListener("change", () => {
    prefs.shuffleOptions = elChkShuffleOptions.checked;
    savePrefs();
    const st = computeStats();
    if (currentMode === "mcq" && st.doneQuestions === 0 && !isGraded) {
      deck = buildMcqItems(QUESTIONS_DATA, isShuffled, prefs.shuffleOptions);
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
    if (currentMode === "exam30") {
      startFreshMode("exam30", true);
      showToast(`Đã tạo đề 30p mới (${examMeta.mcqCount} TN + ${examMeta.tfCount} Đ/S)`);
    } else {
      startFreshMode(currentMode, true, `Đã xáo trộn ${deck.length} câu hỏi`);
    }
  });

  // Retry sheet actions
  elBtnRetryWrongOnly.addEventListener("click", () => {
    closeModal();
    startRetryWrongSession();
  });

  elBtnRetryShuffle.addEventListener("click", () => {
    closeModal();
    if (currentMode === "exam30") {
      startFreshMode("exam30", true);
      showToast(`Đã tạo đề 30p mới (${examMeta.mcqCount} TN + ${examMeta.tfCount} Đ/S)`);
    } else {
      startFreshMode(currentMode, true, `Đã xáo trộn ${deck.length} câu hỏi`);
    }
  });

  elBtnRetryOrdered.addEventListener("click", () => {
    closeModal();
    if (currentMode === "exam30") {
      // Restart same exam deck from Q1
      clearTimeout(autoNextTimeout);
      clearPendingReveals();
      clearSavedSession("exam30");
      currentIdx = 0;
      answers = {};
      flags = new Set();
      isGraded = false;
      wasAutoSubmitted = false;
      startCountdown();
      renderQuestion("fade");
      showToast("Đã đặt lại đề kiểm tra 30p từ câu 1");
    } else {
      startFreshMode(currentMode, false, "Đã đặt lại từ câu 1");
    }
  });

  // Confirm grade & Result sheet actions
  elBtnConfirmGradeNow.addEventListener("click", () => gradeExam());

  elBtnResultReview.addEventListener("click", () => {
    closeModal();
  });

  elBtnResultRetryWrong.addEventListener("click", () => {
    closeModal();
    startRetryWrongSession();
  });

  elBtnResultShuffle.addEventListener("click", () => {
    closeModal();
    if (currentMode === "exam30") {
      startFreshMode("exam30", true);
      showToast(`Đã tạo đề 30p mới (${examMeta.mcqCount} TN + ${examMeta.tfCount} Đ/S)`);
    } else {
      startFreshMode(currentMode, true, `Đã xáo trộn ${deck.length} câu hỏi`);
    }
  });

  // Resume sheet actions
  elBtnResumeContinue.addEventListener("click", () => {
    closeModal();
    showToast(isGraded ? "Đang xem lại bài đã nộp" : "Đã khôi phục bài làm trước");
  });

  elBtnResumeRestart.addEventListener("click", () => {
    timerPausedForModal = false;
    closeModal();
    if (currentMode === "exam30") {
      startFreshMode("exam30", true);
      showToast(`Đã tạo đề 30p mới (${examMeta.mcqCount} TN + ${examMeta.tfCount} Đ/S)`);
    } else {
      startFreshMode(currentMode, false, "Đã xóa bài cũ — bắt đầu làm lại");
    }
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
    const item = deck[currentIdx];
    if (e.key === "ArrowLeft") {
      if (currentIdx > 0) goToQuestion(currentIdx - 1, "prev");
    } else if (e.key === "ArrowRight") {
      if (currentIdx < deck.length - 1) goToQuestion(currentIdx + 1, "next");
    } else if (key === "f") {
      elBtnFlag.click();
    } else if (item && item.type === "mcq") {
      if (key === "a" || key === "1") handleSelectMcq(0);
      else if (key === "b" || key === "2") handleSelectMcq(1);
      else if (key === "c" || key === "3") handleSelectMcq(2);
      else if (key === "d" || key === "4") handleSelectMcq(3);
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
      if (Math.abs(dx) > 64 && Math.abs(dy) < 46) {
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

  let initialMode = "mcq";
  try {
    const last = localStorage.getItem(LAST_MODE_KEY);
    if (last === "mcq" || last === "tf" || last === "exam30") {
      initialMode = last;
    }
  } catch (_) {}

  const savedSession = loadSavedSession(initialMode);
  if (savedSession) {
    applySavedSessionState(savedSession, true);
    const showedNotice = maybeShowOneTimeUpdateNotice(savedSession);
    if (!showedNotice) {
      openResumeSheet(savedSession);
    }
  } else {
    startFreshMode("mcq", false);
    maybeShowOneTimeUpdateNotice(null);
  }
})();
